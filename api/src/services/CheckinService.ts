import db from '../db';
import { Checkin, PaginationParams, PaginationResult } from '../../../shared/types';
import dayjs from 'dayjs';

export class CheckinService {
  static createCheckin(data: Partial<Checkin>): Checkin | null {
    const existing = db
      .prepare('SELECT * FROM checkins WHERE member_id = ? AND session_id = ?')
      .get(data.memberId, data.sessionId);
    if (existing) return null;

    const transaction = db.transaction(() => {
      const checkinStmt = db.prepare(`
        INSERT INTO checkins 
        (member_id, session_id, status, checkin_time, remark)
        VALUES 
        (@memberId, @sessionId, @status, @checkinTime, @remark)
      `);

      const result = checkinStmt.run({
        memberId: data.memberId,
        sessionId: data.sessionId,
        status: data.status,
        checkinTime: data.status === 'checked' || data.status === 'makeup' ? dayjs().format('YYYY-MM-DD HH:mm:ss') : null,
        remark: data.remark || null,
      });

      if (data.status !== 'leave') {
        db.prepare('UPDATE sessions SET actual_attendance = actual_attendance + 1 WHERE id = ?').run(data.sessionId);
      }

      if (data.status === 'checked' || data.status === 'absent') {
        const enrollment = db
          .prepare(
            `SELECT e.* FROM enrollments e 
             INNER JOIN sessions s ON e.course_id = s.course_id 
             WHERE s.id = ? AND e.member_id = ? AND e.status = 'active'`
          )
          .get(data.sessionId, data.memberId);

        if (enrollment) {
          db.prepare('UPDATE enrollments SET remaining_sessions = remaining_sessions - 1 WHERE id = ?').run(enrollment.id);
        }

        const memberStmt = db.prepare('SELECT remaining_sessions FROM members WHERE id = ?');
        const member = memberStmt.get(data.memberId) as any;

        if (member && member.remaining_sessions > 0) {
          db.prepare('UPDATE members SET remaining_sessions = remaining_sessions - 1 WHERE id = ?').run(data.memberId);
        }

        if (data.status === 'makeup') {
          db.prepare('UPDATE members SET makeup_sessions = makeup_sessions - 1 WHERE id = ?').run(data.memberId);
        }

        if (data.status === 'absent') {
          db.prepare('UPDATE members SET consecutive_absences = consecutive_absences + 1 WHERE id = ?').run(data.memberId);
        } else {
          db.prepare('UPDATE members SET consecutive_absences = 0 WHERE id = ?').run(data.memberId);
        }
      }

      return result.lastInsertRowid;
    });

    try {
      const checkinId = transaction();
      return this.getCheckinById(checkinId as number);
    } catch (e) {
      console.error('Checkin error:', e);
      return null;
    }
  }

  static updateCheckinStatus(id: number, status: string, remark?: string): Checkin | null {
    const stmt = db.prepare(`
      UPDATE checkins 
      SET status = ?, remark = ?, checkin_time = CASE WHEN ? IN ('checked', 'makeup') THEN CURRENT_TIMESTAMP ELSE checkin_time END
      WHERE id = ?
    `);
    const result = stmt.run(status, remark || null, status, id);
    return result.changes > 0 ? this.getCheckinById(id) : null;
  }

  static getCheckinById(id: number): Checkin | null {
    const query = `
      SELECT 
        c.*,
        m.name as member_name,
        m.phone as member_phone,
        m.avatar as member_avatar,
        s.session_date as session_date,
        s.start_time as session_start_time,
        s.end_time as session_end_time,
        s.venue as session_venue,
        co.name as course_name
      FROM checkins c
      LEFT JOIN members m ON c.member_id = m.id
      LEFT JOIN sessions s ON c.session_id = s.id
      LEFT JOIN courses co ON s.course_id = co.id
      WHERE c.id = ?
    `;
    const row = db.prepare(query).get(id) as any;
    return row ? this.mapCheckin(row) : null;
  }

  static getCheckinHistory(params: PaginationParams & { memberId?: number; sessionId?: number; startDate?: string; endDate?: string } = {}): PaginationResult<Checkin> {
    const { page = 1, pageSize = 20, memberId, sessionId, startDate, endDate } = params;
    const offset = (page - 1) * pageSize;

    let whereClause = 'WHERE 1=1';
    const queryParams: any[] = [];

    if (memberId) {
      whereClause += ' AND c.member_id = ?';
      queryParams.push(memberId);
    }

    if (sessionId) {
      whereClause += ' AND c.session_id = ?';
      queryParams.push(sessionId);
    }

    if (startDate) {
      whereClause += ' AND s.session_date >= ?';
      queryParams.push(startDate);
    }

    if (endDate) {
      whereClause += ' AND s.session_date <= ?';
      queryParams.push(endDate);
    }

    const countQuery = `
      SELECT COUNT(*) as total 
      FROM checkins c
      LEFT JOIN sessions s ON c.session_id = s.id
      ${whereClause}
    `;
    const { total } = db.prepare(countQuery).get(...queryParams) as { total: number };

    const listQuery = `
      SELECT 
        c.*,
        m.name as member_name,
        m.phone as member_phone,
        m.avatar as member_avatar,
        s.session_date as session_date,
        s.start_time as session_start_time,
        s.end_time as session_end_time,
        s.venue as session_venue,
        co.name as course_name
      FROM checkins c
      LEFT JOIN members m ON c.member_id = m.id
      LEFT JOIN sessions s ON c.session_id = s.id
      LEFT JOIN courses co ON s.course_id = co.id
      ${whereClause}
      ORDER BY c.created_at DESC
      LIMIT ? OFFSET ?
    `;
    const rows = db.prepare(listQuery).all(...queryParams, pageSize, offset) as any[];

    return {
      list: rows.map(this.mapCheckin),
      total,
      page,
      pageSize,
    };
  }

  static getSessionCheckins(sessionId: number): Checkin[] {
    const query = `
      SELECT 
        c.*,
        m.name as member_name,
        m.phone as member_phone,
        m.avatar as member_avatar
      FROM checkins c
      LEFT JOIN members m ON c.member_id = m.id
      WHERE c.session_id = ?
      ORDER BY c.created_at DESC
    `;
    const rows = db.prepare(query).all(sessionId) as any[];
    return rows.map(this.mapCheckin);
  }

  static getMemberTodayCheckins(memberId: number): Checkin[] {
    const today = dayjs().format('YYYY-MM-DD');
    const query = `
      SELECT 
        c.*,
        s.session_date as session_date,
        s.start_time as session_start_time,
        s.end_time as session_end_time,
        s.venue as session_venue,
        co.name as course_name
      FROM checkins c
      LEFT JOIN sessions s ON c.session_id = s.id
      LEFT JOIN courses co ON s.course_id = co.id
      WHERE c.member_id = ? AND s.session_date = ?
      ORDER BY s.start_time ASC
    `;
    const rows = db.prepare(query).all(memberId, today) as any[];
    return rows.map(this.mapCheckin);
  }

  private static mapCheckin(row: any): Checkin {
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
      sessionId: row.session_id,
      session: row.session_date
        ? {
            id: row.session_id,
            courseId: 0,
            sessionDate: row.session_date,
            startTime: row.session_start_time,
            endTime: row.session_end_time,
            venue: row.session_venue,
            actualAttendance: 0,
            createdAt: '',
            course: row.course_name
              ? {
                  id: 0,
                  name: row.course_name,
                  type: 'group',
                  venue: row.session_venue,
                  capacity: 0,
                  price: 0,
                  sessionsTotal: 0,
                  isActive: true,
                  createdAt: '',
                }
              : undefined,
          }
        : undefined,
      status: row.status,
      checkinTime: row.checkin_time,
      remark: row.remark,
      createdAt: row.created_at,
    };
  }
}
