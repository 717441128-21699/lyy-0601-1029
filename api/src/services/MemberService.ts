import db from '../db';
import { Member, MemberLevel, PaginationParams, PaginationResult, Reminder, ReminderType } from '../../../shared/types';
import dayjs from 'dayjs';

export class MemberService {
  static getAll(params: PaginationParams & { levelId?: number; status?: string } = {}): PaginationResult<Member> {
    const { page = 1, pageSize = 10, keyword = '', levelId } = params;
    const offset = (page - 1) * pageSize;

    let whereClause = 'WHERE 1=1';
    const queryParams: any[] = [];

    if (keyword) {
      whereClause += ' AND (m.name LIKE ? OR m.phone LIKE ?)';
      queryParams.push(`%${keyword}%`, `%${keyword}%`);
    }

    if (levelId) {
      whereClause += ' AND m.level_id = ?';
      queryParams.push(levelId);
    }

    const countQuery = `
      SELECT COUNT(*) as total 
      FROM members m 
      ${whereClause}
    `;
    const { total } = db.prepare(countQuery).get(...queryParams) as { total: number };

    const listQuery = `
      SELECT 
        m.*,
        ml.name as level_name,
        ml.price as level_price,
        ml.duration_days as level_duration_days,
        ml.sessions_included as level_sessions_included,
        ml.discount as level_discount,
        ml.color as level_color
      FROM members m
      LEFT JOIN membership_levels ml ON m.level_id = ml.id
      ${whereClause}
      ORDER BY m.created_at DESC
      LIMIT ? OFFSET ?
    `;
    const rows = db.prepare(listQuery).all(...queryParams, pageSize, offset) as any[];

    return {
      list: rows.map(this.mapMember),
      total,
      page,
      pageSize,
    };
  }

  static getById(id: number): Member | null {
    const query = `
      SELECT 
        m.*,
        ml.name as level_name,
        ml.price as level_price,
        ml.duration_days as level_duration_days,
        ml.sessions_included as level_sessions_included,
        ml.discount as level_discount,
        ml.color as level_color
      FROM members m
      LEFT JOIN membership_levels ml ON m.level_id = ml.id
      WHERE m.id = ?
    `;
    const row = db.prepare(query).get(id) as any;
    return row ? this.mapMember(row) : null;
  }

  static create(data: Partial<Member>): Member {
    const stmt = db.prepare(`
      INSERT INTO members 
      (name, phone, gender, birthday, level_id, expire_date, balance, remaining_sessions, makeup_sessions, consecutive_absences, avatar, remark)
      VALUES 
      (@name, @phone, @gender, @birthday, @levelId, @expireDate, @balance, @remainingSessions, @makeupSessions, @consecutiveAbsences, @avatar, @remark)
    `);

    const result = stmt.run({
      name: data.name,
      phone: data.phone,
      gender: data.gender || '',
      birthday: data.birthday || null,
      levelId: data.levelId || null,
      expireDate: data.expireDate || null,
      balance: data.balance || 0,
      remainingSessions: data.remainingSessions || 0,
      makeupSessions: data.makeupSessions || 0,
      consecutiveAbsences: 0,
      avatar: data.avatar || null,
      remark: data.remark || null,
    });

    db.prepare('INSERT INTO wallets (member_id, balance, total_recharge, total_consume) VALUES (?, ?, 0, 0)').run(
      result.lastInsertRowid,
      data.balance || 0
    );

    return this.getById(result.lastInsertRowid as number)!;
  }

  static update(id: number, data: Partial<Member>): Member | null {
    const fields = Object.keys(data)
      .map((key) => {
        const dbField = this.camelToSnake(key);
        return `${dbField} = @${key}`;
      })
      .join(', ');

    const stmt = db.prepare(`
      UPDATE members 
      SET ${fields}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = @id
    `);

    stmt.run({ ...data, id });
    return this.getById(id);
  }

  static delete(id: number): boolean {
    const transaction = db.transaction(() => {
      db.prepare('DELETE FROM checkins WHERE member_id = ?').run(id);
      db.prepare('DELETE FROM enrollments WHERE member_id = ?').run(id);
      db.prepare('DELETE FROM transactions WHERE member_id = ?').run(id);
      db.prepare('DELETE FROM wallets WHERE member_id = ?').run(id);
      db.prepare('DELETE FROM members WHERE id = ?').run(id);
    });

    try {
      transaction();
      return true;
    } catch (e) {
      return false;
    }
  }

  static getLevels(): MemberLevel[] {
    const rows = db.prepare('SELECT * FROM membership_levels ORDER BY id').all() as any[];
    return rows.map(this.mapMemberLevel);
  }

  static getReminders(): Reminder[] {
    const reminders: Reminder[] = [];
    const today = dayjs().format('YYYY-MM-DD');
    const thirtyDaysLater = dayjs().add(30, 'day').format('YYYY-MM-DD');

    const expiringMembers = db
      .prepare(
        `
      SELECT m.*, ml.name as level_name, ml.color as level_color
      FROM members m
      LEFT JOIN membership_levels ml ON m.level_id = ml.id
      WHERE m.expire_date IS NOT NULL 
        AND m.expire_date >= ? 
        AND m.expire_date <= ?
      ORDER BY m.expire_date ASC
    `
      )
      .all(today, thirtyDaysLater) as any[];

    expiringMembers.forEach((row) => {
      const daysLeft = dayjs(row.expire_date).diff(dayjs(), 'day');
      reminders.push({
        id: `expire-${row.id}`,
        type: 'expire',
        memberId: row.id,
        member: this.mapMember(row),
        message: `会员将在 ${daysLeft} 天后到期`,
        createdAt: new Date().toISOString(),
      });
    });

    const lowBalanceMembers = db
      .prepare(
        `
      SELECT m.*, ml.name as level_name, ml.color as level_color
      FROM members m
      LEFT JOIN membership_levels ml ON m.level_id = ml.id
      WHERE m.balance < 100 OR m.remaining_sessions < 3
      ORDER BY m.balance ASC
    `
      )
      .all() as any[];

    lowBalanceMembers.forEach((row) => {
      let message = '';
      if (row.balance < 100) message += `余额不足 ¥${row.balance.toFixed(2)}；`;
      if (row.remaining_sessions < 3) message += `剩余次数不足 ${row.remaining_sessions} 次`;
      reminders.push({
        id: `balance-${row.id}`,
        type: 'low_balance',
        memberId: row.id,
        member: this.mapMember(row),
        message: message.trim(),
        createdAt: new Date().toISOString(),
      });
    });

    const absentMembers = db
      .prepare(
        `
      SELECT m.*, ml.name as level_name, ml.color as level_color
      FROM members m
      LEFT JOIN membership_levels ml ON m.level_id = ml.id
      WHERE m.consecutive_absences >= 3
      ORDER BY m.consecutive_absences DESC
    `
      )
      .all() as any[];

    absentMembers.forEach((row) => {
      reminders.push({
        id: `absent-${row.id}`,
        type: 'absent',
        memberId: row.id,
        member: this.mapMember(row),
        message: `连续缺席 ${row.consecutive_absences} 次`,
        createdAt: new Date().toISOString(),
      });
    });

    return reminders;
  }

  private static mapMember(row: any): Member {
    return {
      id: row.id,
      name: row.name,
      phone: row.phone,
      gender: row.gender || '',
      birthday: row.birthday || undefined,
      levelId: row.level_id,
      level: row.level_name
        ? {
            id: row.level_id,
            name: row.level_name,
            price: row.level_price,
            durationDays: row.level_duration_days,
            sessionsIncluded: row.level_sessions_included,
            discount: row.level_discount,
            color: row.level_color,
            createdAt: row.created_at,
          }
        : undefined,
      expireDate: row.expire_date || undefined,
      balance: row.balance,
      remainingSessions: row.remaining_sessions,
      makeupSessions: row.makeup_sessions,
      consecutiveAbsences: row.consecutive_absences,
      avatar: row.avatar || undefined,
      remark: row.remark || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private static mapMemberLevel(row: any): MemberLevel {
    return {
      id: row.id,
      name: row.name,
      price: row.price,
      durationDays: row.duration_days,
      sessionsIncluded: row.sessions_included,
      discount: row.discount,
      color: row.color,
      createdAt: row.created_at,
    };
  }

  private static camelToSnake(str: string): string {
    return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  }
}
