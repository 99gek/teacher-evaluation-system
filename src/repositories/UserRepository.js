import { Repository } from './Repository.js';
import { User } from '../models/index.js';

export class UserRepository extends Repository {
  constructor(db) { super(db, 'users', 'faculty_unit_id,courses_via_professor_id,course_tas_via_ta_id.course_id'); }
  toObject(r) { return User.from(r); }
  toRecord(u) {
    const record = { name: u.name, email: u.email, department: u.department, role: u.getRole(), is_active: u.active, emailVisibility: false };
    return u.getRole() === 'faculty' ? { ...record, position: u.position, faculty_unit_id: u.unit?.id } : record;
  }

  async checkPassword(email, password) { const r = await this.db.checkPassword(email, password); return r && this.toObject(r); }
  // A new user gets the first password at creation; savePassword replaces it.
  async create(user, password) { user.id = await this.db.create(this.table, { ...this.toRecord(user), password, passwordConfirm: password }); return user; }
  async savePassword(user, password) { await this.db.update(this.table, user.id, { password, passwordConfirm: password }); }
  async findByRole(role) { return (await this.db.list(this.table, 'role = {:role}', { role }, { sort: 'name', expand: this.expand })).map((r) => this.toObject(r)); }
  async findActiveFaculty() { return (await this.db.list(this.table, 'role = "faculty" && is_active = true', {}, { sort: 'name', expand: this.expand })).map((r) => this.toObject(r)); }
  async countActive(role, position = '') {
    return this.db.count(this.table, `role = {:role} && is_active = true${position ? ' && position = {:position}' : ''}`, { role, position });
  }
  async emailExists(email, exceptId = '') { return this.any('email = {:email} && id != {:id}', { email, id: exceptId }); }
  async hasEvaluations(user) { return this.db.list('evaluations', 'evaluator_id = {:id} || faculty_id = {:id}', { id: user.id }, { limit: 1 }).then((l) => l.length > 0); }
}
