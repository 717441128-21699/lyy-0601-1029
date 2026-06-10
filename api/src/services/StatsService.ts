import db from '../db';
import dayjs from 'dayjs';

export class StatsService {
  static getOverview() {
    const today = dayjs().format('YYYY-MM-DD');
    const firstDayOfMonth = dayjs().startOf('month').format('YYYY-MM-DD');

    const todayCheckins = db
      .prepare("SELECT COUNT(*) as count FROM checkins WHERE date(created_at) = ? AND status IN ('checked', 'makeup')")
      .get(today) as { count: number };

    const todayRevenue = db
      .prepare(
        "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE date(created_at) = ? AND type IN ('recharge', 'consume')"
      )
      .get(today) as { total: number };

    const newMembersThisMonth = db
      .prepare('SELECT COUNT(*) as count FROM members WHERE date(created_at) >= ?')
      .get(firstDayOfMonth) as { count: number };

    const totalMembers = db.prepare('SELECT COUNT(*) as count FROM members').get() as { count: number };
    const activeMembers = db
      .prepare(
        "SELECT COUNT(DISTINCT member_id) as count FROM checkins WHERE date(created_at) >= date('now', '-30 days')"
      )
      .get() as { count: number };

    const repeatPurchaseRate = totalMembers.count > 0 ? Math.round((activeMembers.count / totalMembers.count) * 100) : 0;

    const totalCourses = db.prepare('SELECT COUNT(*) as count FROM courses').get() as { count: number };
    const todaySessions = db.prepare('SELECT COUNT(*) as count FROM sessions WHERE session_date = ?').get(today) as {
      count: number;
    };

    return {
      todayCheckins: todayCheckins.count,
      todayRevenue: todayRevenue.total,
      newMembersThisMonth: newMembersThisMonth.count,
      repeatPurchaseRate,
      totalMembers: totalMembers.count,
      activeMembers: activeMembers.count,
      totalCourses: totalCourses.count,
      todaySessions: todaySessions.count,
    };
  }

  static getCoachStats() {
    const query = `
      SELECT 
        co.id,
        co.name,
        co.specialty,
        co.hourly_rate,
        COUNT(DISTINCT c.id) as total_courses,
        COUNT(DISTINCT s.id) as total_sessions,
        COUNT(CASE WHEN ch.status IN ('checked', 'makeup') THEN 1 END) as total_checkins
      FROM coaches co
      LEFT JOIN courses c ON co.id = c.coach_id
      LEFT JOIN sessions s ON c.id = s.course_id
      LEFT JOIN checkins ch ON s.id = ch.session_id
      GROUP BY co.id
      ORDER BY total_sessions DESC
    `;

    const rows = db.prepare(query).all() as any[];

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      specialty: row.specialty,
      hourlyRate: row.hourly_rate,
      totalCourses: row.total_courses,
      totalSessions: row.total_sessions,
      totalCheckins: row.total_checkins,
      totalHours: row.total_sessions * 1.5,
      revenue: row.total_sessions * row.hourly_rate,
    }));
  }

  static getCourseStats() {
    const query = `
      SELECT 
        c.id,
        c.name,
        c.type,
        c.capacity,
        c.price,
        COUNT(DISTINCT e.id) as enrollment_count,
        COUNT(DISTINCT s.id) as total_sessions,
        COUNT(CASE WHEN ch.status IN ('checked', 'makeup') THEN 1 END) as total_attendance
      FROM courses c
      LEFT JOIN enrollments e ON c.id = e.course_id AND e.status = 'active'
      LEFT JOIN sessions s ON c.id = s.course_id
      LEFT JOIN checkins ch ON s.id = ch.session_id
      WHERE c.is_active = 1
      GROUP BY c.id
      ORDER BY enrollment_count DESC
    `;

    const rows = db.prepare(query).all() as any[];

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      type: row.type,
      capacity: row.capacity,
      price: row.price,
      enrollmentCount: row.enrollment_count,
      totalSessions: row.total_sessions,
      totalAttendance: row.total_attendance,
      fillRate: row.capacity > 0 ? Math.round((row.enrollment_count / row.capacity) * 100) : 0,
      attendanceRate:
        row.total_sessions > 0 && row.capacity > 0
          ? Math.round((row.total_attendance / (row.total_sessions * row.capacity)) * 100)
          : 0,
    }));
  }

  static getMemberGrowth(days: number = 30) {
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD');
      const count = db
        .prepare('SELECT COUNT(*) as count FROM members WHERE date(created_at) <= ?')
        .get(date) as { count: number };
      const newCount = db
        .prepare('SELECT COUNT(*) as count FROM members WHERE date(created_at) = ?')
        .get(date) as { count: number };
      data.push({
        date,
        total: count.count,
        new: newCount.count,
      });
    }
    return data;
  }

  static getMemberLevelDistribution() {
    const query = `
      SELECT 
        ml.id,
        ml.name,
        ml.color,
        COUNT(m.id) as count
      FROM membership_levels ml
      LEFT JOIN members m ON ml.id = m.level_id
      GROUP BY ml.id
      ORDER BY count DESC
    `;

    const rows = db.prepare(query).all() as any[];
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      color: row.color,
      count: row.count,
      percentage: 0,
    }));
  }

  static getRevenueStats() {
    const query = `
      SELECT 
        type,
        COALESCE(SUM(amount), 0) as total,
        COUNT(*) as count
      FROM transactions
      GROUP BY type
      ORDER BY total DESC
    `;

    const rows = db.prepare(query).all() as any[];

    const total = rows.reduce((sum, row) => sum + row.total, 0);

    return {
      byType: rows.map((row) => ({
        type: row.type,
        total: row.total,
        count: row.count,
        percentage: total > 0 ? Math.round((row.total / total) * 100) : 0,
      })),
      total,
    };
  }

  static getMonthlyRevenue(months: number = 6) {
    const data = [];
    for (let i = months - 1; i >= 0; i--) {
      const month = dayjs().subtract(i, 'month').format('YYYY-MM');
      const result = db
        .prepare(
          "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE strftime('%Y-%m', created_at) = ?"
        )
        .get(month) as { total: number };
      data.push({
        month,
        revenue: result.total,
      });
    }
    return data;
  }

  static getCheckinPrintData(sessionId?: number, date?: string) {
    const targetDate = date || dayjs().format('YYYY-MM-DD');

    let query = `
      SELECT 
        s.id as session_id,
        s.session_date,
        s.start_time,
        s.end_time,
        s.venue,
        c.name as course_name,
        c.type as course_type,
        co.name as coach_name,
        m.id as member_id,
        m.name as member_name,
        m.phone as member_phone,
        e.remaining_sessions,
        ch.status as checkin_status,
        ch.checkin_time
      FROM sessions s
      LEFT JOIN courses c ON s.course_id = c.id
      LEFT JOIN coaches co ON c.coach_id = co.id
      LEFT JOIN enrollments e ON c.id = e.course_id AND e.status = 'active'
      LEFT JOIN members m ON e.member_id = m.id
      LEFT JOIN checkins ch ON s.id = ch.session_id AND m.id = ch.member_id
      WHERE s.session_date = ?
    `;

    const params: any[] = [targetDate];

    if (sessionId) {
      query += ' AND s.id = ?';
      params.push(sessionId);
    }

    query += ' ORDER BY s.start_time, m.name';

    const rows = db.prepare(query).all(...params) as any[];

    const sessionsMap = new Map();

    rows.forEach((row) => {
      if (!sessionsMap.has(row.session_id)) {
        sessionsMap.set(row.session_id, {
          sessionId: row.session_id,
          sessionDate: row.session_date,
          startTime: row.start_time,
          endTime: row.end_time,
          venue: row.venue,
          courseName: row.course_name,
          courseType: row.course_type,
          coachName: row.coach_name,
          members: [],
        });
      }

      if (row.member_id) {
        sessionsMap.get(row.session_id).members.push({
          memberId: row.member_id,
          name: row.member_name,
          phone: row.member_phone,
          remainingSessions: row.remaining_sessions,
          checkinStatus: row.checkin_status,
          checkinTime: row.checkin_time,
          signature: '',
        });
      }
    });

    return Array.from(sessionsMap.values());
  }
}
