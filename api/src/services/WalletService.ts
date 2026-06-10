import db from '../db';
import { Wallet, Transaction, PaginationParams, PaginationResult } from '../../../shared/types';
import dayjs from 'dayjs';

export class WalletService {
  static getWalletByMemberId(memberId: number): Wallet | null {
    const query = `
      SELECT 
        w.*,
        m.name as member_name,
        m.phone as member_phone
      FROM wallets w
      LEFT JOIN members m ON w.member_id = m.id
      WHERE w.member_id = ?
    `;
    const row = db.prepare(query).get(memberId) as any;
    return row ? this.mapWallet(row) : null;
  }

  static recharge(memberId: number, amount: number, paymentMethod: string = 'wechat', sessions: number = 0, remark?: string): Transaction | null {
    if (amount <= 0) return null;

    const transaction = db.transaction(() => {
      const wallet = db.prepare('SELECT * FROM wallets WHERE member_id = ?').get(memberId) as any;
      if (!wallet) {
        db.prepare('INSERT INTO wallets (member_id, balance, total_recharge, total_consume) VALUES (?, 0, 0, 0)').run(memberId);
      }

      db.prepare(
        'UPDATE wallets SET balance = balance + ?, total_recharge = total_recharge + ?, updated_at = CURRENT_TIMESTAMP WHERE member_id = ?'
      ).run(amount, amount, memberId);

      if (sessions > 0) {
        db.prepare('UPDATE members SET remaining_sessions = remaining_sessions + ? WHERE id = ?').run(sessions, memberId);
      }

      const txStmt = db.prepare(`
        INSERT INTO transactions 
        (member_id, type, amount, sessions, payment_method, remark)
        VALUES 
        (?, 'recharge', ?, ?, ?, ?)
      `);

      const result = txStmt.run(memberId, amount, sessions, paymentMethod, remark || null);
      return result.lastInsertRowid;
    });

    try {
      const txId = transaction();
      return this.getTransactionById(txId as number);
    } catch (e) {
      console.error('Recharge error:', e);
      return null;
    }
  }

  static consume(memberId: number, amount: number, sessions: number = 0, remark?: string): Transaction | null {
    const wallet = db.prepare('SELECT * FROM wallets WHERE member_id = ?').get(memberId) as any;
    if (!wallet || wallet.balance < amount) return null;

    const transaction = db.transaction(() => {
      db.prepare(
        'UPDATE wallets SET balance = balance - ?, total_consume = total_consume + ?, updated_at = CURRENT_TIMESTAMP WHERE member_id = ?'
      ).run(amount, amount, memberId);

      db.prepare('UPDATE members SET balance = balance - ? WHERE id = ?').run(amount, memberId);

      const txStmt = db.prepare(`
        INSERT INTO transactions 
        (member_id, type, amount, sessions, payment_method, remark)
        VALUES 
        (?, 'consume', ?, ?, 'balance', ?)
      `);

      const result = txStmt.run(memberId, amount, sessions, remark || null);
      return result.lastInsertRowid;
    });

    try {
      const txId = transaction();
      return this.getTransactionById(txId as number);
    } catch (e) {
      console.error('Consume error:', e);
      return null;
    }
  }

  static refund(memberId: number, amount: number, remark?: string): Transaction | null {
    if (amount <= 0) return null;

    const transaction = db.transaction(() => {
      db.prepare(
        'UPDATE wallets SET balance = balance + ?, total_consume = total_consume - ?, updated_at = CURRENT_TIMESTAMP WHERE member_id = ?'
      ).run(amount, amount, memberId);

      db.prepare('UPDATE members SET balance = balance + ? WHERE id = ?').run(amount, memberId);

      const txStmt = db.prepare(`
        INSERT INTO transactions 
        (member_id, type, amount, sessions, payment_method, remark)
        VALUES 
        (?, 'refund', ?, 0, 'system', ?)
      `);

      const result = txStmt.run(memberId, amount, remark || null);
      return result.lastInsertRowid;
    });

    try {
      const txId = transaction();
      return this.getTransactionById(txId as number);
    } catch (e) {
      console.error('Refund error:', e);
      return null;
    }
  }

  static getTransactionById(id: number): Transaction | null {
    const query = `
      SELECT 
        t.*,
        m.name as member_name,
        m.phone as member_phone,
        m.avatar as member_avatar
      FROM transactions t
      LEFT JOIN members m ON t.member_id = m.id
      WHERE t.id = ?
    `;
    const row = db.prepare(query).get(id) as any;
    return row ? this.mapTransaction(row) : null;
  }

  static getTransactionHistory(params: PaginationParams & { memberId?: number; type?: string; startDate?: string; endDate?: string } = {}): PaginationResult<Transaction> {
    const { page = 1, pageSize = 20, memberId, type, startDate, endDate } = params;
    const offset = (page - 1) * pageSize;

    let whereClause = 'WHERE 1=1';
    const queryParams: any[] = [];

    if (memberId) {
      whereClause += ' AND t.member_id = ?';
      queryParams.push(memberId);
    }

    if (type) {
      whereClause += ' AND t.type = ?';
      queryParams.push(type);
    }

    if (startDate) {
      whereClause += ' AND date(t.created_at) >= ?';
      queryParams.push(startDate);
    }

    if (endDate) {
      whereClause += ' AND date(t.created_at) <= ?';
      queryParams.push(endDate);
    }

    const countQuery = `SELECT COUNT(*) as total FROM transactions t ${whereClause}`;
    const { total } = db.prepare(countQuery).get(...queryParams) as { total: number };

    const listQuery = `
      SELECT 
        t.*,
        m.name as member_name,
        m.phone as member_phone,
        m.avatar as member_avatar
      FROM transactions t
      LEFT JOIN members m ON t.member_id = m.id
      ${whereClause}
      ORDER BY t.created_at DESC
      LIMIT ? OFFSET ?
    `;
    const rows = db.prepare(listQuery).all(...queryParams, pageSize, offset) as any[];

    return {
      list: rows.map(this.mapTransaction),
      total,
      page,
      pageSize,
    };
  }

  static present(memberId: number, amount: number, sessions: number, remark: string): Transaction | null {
    const transaction = db.transaction(() => {
      if (amount > 0) {
        db.prepare(
          'UPDATE wallets SET balance = balance + ?, total_recharge = total_recharge + ?, updated_at = CURRENT_TIMESTAMP WHERE member_id = ?'
        ).run(amount, amount, memberId);
        db.prepare('UPDATE members SET balance = balance + ? WHERE id = ?').run(amount, memberId);
      }

      if (sessions > 0) {
        db.prepare('UPDATE members SET makeup_sessions = makeup_sessions + ? WHERE id = ?').run(sessions, memberId);
      }

      const txStmt = db.prepare(`
        INSERT INTO transactions 
        (member_id, type, amount, sessions, payment_method, remark)
        VALUES 
        (?, 'present', ?, ?, 'system', ?)
      `);

      const result = txStmt.run(memberId, amount, sessions, remark);
      return result.lastInsertRowid;
    });

    try {
      const txId = transaction();
      return this.getTransactionById(txId as number);
    } catch (e) {
      console.error('Present error:', e);
      return null;
    }
  }

  private static mapWallet(row: any): Wallet {
    return {
      id: row.id,
      memberId: row.member_id,
      member: row.member_name
        ? {
            id: row.member_id,
            name: row.member_name,
            phone: row.member_phone,
            gender: '',
            balance: row.balance,
            remainingSessions: 0,
            makeupSessions: 0,
            consecutiveAbsences: 0,
            createdAt: '',
            updatedAt: '',
          }
        : undefined,
      balance: row.balance,
      totalRecharge: row.total_recharge,
      totalConsume: row.total_consume,
      updatedAt: row.updated_at,
    };
  }

  private static mapTransaction(row: any): Transaction {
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
      type: row.type,
      amount: row.amount,
      sessions: row.sessions,
      paymentMethod: row.payment_method,
      remark: row.remark,
      relatedId: row.related_id,
      createdAt: row.created_at,
    };
  }
}
