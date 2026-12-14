import { Repository } from './Repository.js';
import { Period } from '../models/index.js';

export class PeriodRepository extends Repository {
  constructor(db) { super(db, 'periods'); }
  toObject(r) { return new Period({ id: r.id, name: r.name, open: r.is_open }); }
  toRecord(p) { return { name: p.name, is_open: p.open }; }
  async findAll() { return super.findAll('-@rowid'); } // newest period first
  async findOpen() { const [r] = await this.db.list(this.table, 'is_open = true', {}, { limit: 1 }); return r ? this.toObject(r) : null; }
  async findLast() { const [r] = await this.db.list(this.table, '', {}, { sort: '-@rowid', limit: 1 }); return r ? this.toObject(r) : null; }
  async nameExists(name) { return this.any('name = {:name}', { name }); }
}
