import { Repository } from './Repository.js';
import { Notification } from '../models/index.js';

export class NotificationRepository extends Repository {
  constructor(db) { super(db, 'notifications'); }
  toObject(r) { return new Notification({ id: r.id, user: r.user_id, period: r.period_id, message: r.message, read: r.is_read, createdAt: r.created_at }); }
  toRecord(n) { return { user_id: n.user.id ?? n.user, period_id: n.period.id ?? n.period, message: n.message, is_read: n.read }; }
  async exists(user, period) { return this.any('user_id = {:u} && period_id = {:p}', { u: user.id, p: period.id }); }
  async findNew(user) { return (await this.db.list(this.table, 'user_id = {:u} && is_read = false', { u: user.id }, { sort: '-created_at' })).map((r) => this.toObject(r)); }
}
