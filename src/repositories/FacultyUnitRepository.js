import { Repository } from './Repository.js';
import { FacultyUnit } from '../models/index.js';

export class FacultyUnitRepository extends Repository {
  constructor(db) { super(db, 'faculty_units'); }
  toObject(r) { return new FacultyUnit({ id: r.id, name: r.name }); }
  toRecord(u) { return { name: u.name }; }
  async findAll() { return super.findAll('name'); }
}
