import db from '../db';
import { Course, Session, Enrollment, PaginationParams, PaginationResult } from '../../../shared/types';
import dayjs from 'dayjs';

export class CourseService {
  static getAllCourses(params: PaginationParams & { type?: string } = {}): PaginationResult<Course> {
    const { page = 1, pageSize = 10, keyword = '', type } = params;
    const offset = (page - 1) * pageSize;

    let whereClause = 'WHERE 1=1';
    const queryParams: any[] = [];

    if (keyword) {
      whereClause += ' AND c.name LIKE ?';
      queryParams.push(`%${keyword}%`);
    }

    if (type) {
      whereClause += ' AND c.type = ?';
      queryParams.push(type);
    }

    const countQuery = `SELECT COUNT(*) as total FROM courses c ${whereClause}`;
    const { total } = db.prepare(countQuery).get(...queryParams) as { total: number };

    const listQuery = `
      SELECT 
        c.*,
        co.name as coach_name,
        co.phone as coach_phone,
        co.specialty as coach_specialty,
        co.avatar as coach_avatar,
        co.hourly_rate as coach_hourly_rate
      FROM courses c
      LEFT JOIN coaches co ON c.coach_id = co.id
      ${whereClause}
      ORDER BY c.created_at DESC
      LIMIT ? OFFSET ?
    `;
    const rows = db.prepare(listQuery).all(...queryParams, pageSize, offset) as any[];

    return {
      list: rows.map(this.mapCourse),
      total,
      page,
      pageSize,
    };
  }

  static getCourseById(id: number): Course | null {
    const query = `
      SELECT 
        c.*,
        co.name as coach_name,
        co.phone as coach_phone,
        co.specialty as coach_specialty,
        co.avatar as coach_avatar,
        co.hourly_rate as coach_hourly_rate
      FROM courses c
      LEFT JOIN coaches co ON c.coach_id = co.id
      WHERE c.id = ?
    `;
    const row = db.prepare(query).get(id) as any;
    return row ? this.mapCourse(row) : null;
  }

  static createCourse(data: Partial<Course>): Course {
    const stmt = db.prepare(`
      INSERT INTO courses 
      (name, type, coach_id, venue, capacity, price, sessions_total, is_active)
      VALUES 
      (@name, @type, @coachId, @venue, @capacity, @price, @sessionsTotal, @isActive)
    `);

    const result = stmt.run({
      name: data.name,
      type: data.type,
      coachId: data.coachId || null,
      venue: data.venue || '',
      capacity: data.capacity || 10,
      price: data.price,
      sessionsTotal: data.sessionsTotal || 1,
      isActive: data.isActive !== false ? 1 : 0,
    });

    return this.getCourseById(result.lastInsertRowid as number)!;
  }

  static updateCourse(id: number, data: Partial<Course>): Course | null {
    const fields = Object.keys(data)
      .map((key) => {
        const dbField = key === 'coachId' ? 'coach_id' : key === 'sessionsTotal' ? 'sessions_total' : key === 'isActive' ? 'is_active' : key;
        return `${dbField} = @${key}`;
      })
      .join(', ');

    const stmt = db.prepare(`UPDATE courses SET ${fields} WHERE id = @id`);
    stmt.run({ ...data, id });
    return this.getCourseById(id);
  }

  static deleteCourse(id: number): boolean {
    const transaction = db.transaction(() => {
      db.prepare('DELETE FROM enrollments WHERE course_id = ?').run(id);
      db.prepare('DELETE FROM sessions WHERE course_id = ?').run(id);
      db.prepare('DELETE FROM courses WHERE id = ?').run(id);
    });

    try {
      transaction();
      return true;
    } catch (e) {
      return false;
    }
  }

  static getCoaches() {
    return db.prepare('SELECT * FROM coaches ORDER BY name').all();
  }

  static getSessionsByDate(date: string): Session[] {
    const query = `
      SELECT 
        s.*,
        c.name as course_name,
        c.type as course_type,
        c.capacity as course_capacity,
        co.name as coach_name
      FROM sessions s
      LEFT JOIN courses c ON s.course_id = c.id
      LEFT JOIN coaches co ON c.coach_id = co.id
      WHERE s.session_date = ?
      ORDER BY s.start_time ASC
    `;
    const rows = db.prepare(query).all(date) as any[];
    return rows.map(this.mapSession);
  }

  static getTodaySessions(): Session[] {
    const today = dayjs().format('YYYY-MM-DD');
    return this.getSessionsByDate(today);
  }

  static createSession(data: Partial<Session>): Session {
    const stmt = db.prepare(`
      INSERT INTO sessions 
      (course_id, session_date, start_time, end_time, venue, actual_attendance)
      VALUES 
      (@courseId, @sessionDate, @startTime, @endTime, @venue, 0)
    `);

    const result = stmt.run({
      courseId: data.courseId,
      sessionDate: data.sessionDate,
      startTime: data.startTime,
      endTime: data.endTime,
      venue: data.venue || '',
    });

    return db.prepare('SELECT * FROM sessions WHERE id = ?').get(result.lastInsertRowid) as Session;
  }

  static enrollMember(courseId: number, memberId: number): Enrollment | null {
    const course = this.getCourseById(courseId);
    if (!course) return null;

    const existing = db.prepare('SELECT * FROM enrollments WHERE member_id = ? AND course_id = ? AND status = "active"').get(memberId, courseId);
    if (existing) return null;

    const stmt = db.prepare(`
      INSERT INTO enrollments 
      (member_id, course_id, enroll_date, remaining_sessions, status)
      VALUES 
      (?, ?, ?, ?, 'active')
    `);

    const result = stmt.run(
      memberId,
      courseId,
      dayjs().format('YYYY-MM-DD'),
      course.sessionsTotal
    );

    return db.prepare('SELECT * FROM enrollments WHERE id = ?').get(result.lastInsertRowid) as Enrollment;
  }

  static cancelEnrollment(enrollmentId: number): boolean {
    const result = db.prepare("UPDATE enrollments SET status = 'cancelled' WHERE id = ?").run(enrollmentId);
    return result.changes > 0;
  }

  static getEnrollmentsByCourse(courseId: number): Enrollment[] {
    const query = `
      SELECT 
        e.*,
        m.name as member_name,
        m.phone as member_phone,
        m.avatar as member_avatar
      FROM enrollments e
      LEFT JOIN members m ON e.member_id = m.id
      WHERE e.course_id = ?
      ORDER BY e.created_at DESC
    `;
    const rows = db.prepare(query).all(courseId) as any[];
    return rows.map(this.mapEnrollment);
  }

  static getEnrollmentsByMember(memberId: number): Enrollment[] {
    const query = `
      SELECT 
        e.*,
        c.name as course_name,
        c.type as course_type,
        co.name as coach_name
      FROM enrollments e
      LEFT JOIN courses c ON e.course_id = c.id
      LEFT JOIN coaches co ON c.coach_id = co.id
      WHERE e.member_id = ? AND e.status = 'active'
      ORDER BY e.created_at DESC
    `;
    const rows = db.prepare(query).all(memberId) as any[];
    return rows.map(this.mapEnrollment);
  }

  private static mapCourse(row: any): Course {
    return {
      id: row.id,
      name: row.name,
      type: row.type,
      coachId: row.coach_id,
      coach: row.coach_name
        ? {
            id: row.coach_id,
            name: row.coach_name,
            phone: row.coach_phone,
            specialty: row.coach_specialty,
            avatar: row.coach_avatar,
            hourlyRate: row.coach_hourly_rate,
            createdAt: row.created_at,
          }
        : undefined,
      venue: row.venue,
      capacity: row.capacity,
      price: row.price,
      sessionsTotal: row.sessions_total,
      isActive: row.is_active === 1,
      createdAt: row.created_at,
    };
  }

  private static mapSession(row: any): Session {
    return {
      id: row.id,
      courseId: row.course_id,
      course: row.course_name
        ? {
            id: row.course_id,
            name: row.course_name,
            type: row.course_type,
            venue: row.venue,
            capacity: row.course_capacity,
            price: 0,
            sessionsTotal: 0,
            isActive: true,
            createdAt: row.created_at,
            coach: row.coach_name ? { id: 0, name: row.coach_name, phone: '', specialty: '', hourlyRate: 0, createdAt: '' } : undefined,
          }
        : undefined,
      sessionDate: row.session_date,
      startTime: row.start_time,
      endTime: row.end_time,
      venue: row.venue,
      actualAttendance: row.actual_attendance,
      createdAt: row.created_at,
    };
  }

  private static mapEnrollment(row: any): Enrollment {
    return {
      id: row.id,
      memberId: row.member_id,
      member: row.member_name
        ? {
            id: row.member_id,
            name: row.member_name,
            phone: row.member_phone,
            gender: '',
            balance: 0,
            remainingSessions: 0,
            makeupSessions: 0,
            consecutiveAbsences: 0,
            avatar: row.member_avatar,
            createdAt: '',
            updatedAt: '',
          }
        : undefined,
      courseId: row.course_id,
      course: row.course_name
        ? {
            id: row.course_id,
            name: row.course_name,
            type: row.course_type,
            venue: '',
            capacity: 0,
            price: 0,
            sessionsTotal: 0,
            isActive: true,
            createdAt: '',
            coach: row.coach_name ? { id: 0, name: row.coach_name, phone: '', specialty: '', hourlyRate: 0, createdAt: '' } : undefined,
          }
        : undefined,
      enrollDate: row.enroll_date,
      remainingSessions: row.remaining_sessions,
      status: row.status,
      createdAt: row.created_at,
    };
  }
}
