import { Repository } from './Repository.js';
import { Course, FacultyUnit, User } from '../models/index.js';

const byName = (a, b) => a.name.localeCompare(b.name);

export class CourseRepository extends Repository {
  constructor(db) { super(db, 'courses', 'faculty_unit_id,professor_id,course_tas_via_course_id.ta_id'); }
  toObject(r) {
    const { faculty_unit_id: unit, professor_id: professor, course_tas_via_course_id: links = [] } = r.expand;
    return new Course({ id: r.id, code: r.code, name: r.name, unit: new FacultyUnit({ id: unit.id, name: unit.name }),
      professor: User.from(professor), tas: links.map((l) => User.from(l.expand.ta_id)).sort(byName) });
  }
  toRecord(c) { return { code: c.code, name: c.name, faculty_unit_id: c.unit.id, professor_id: c.professor.id }; }

  async findAll() { return (await this.db.list(this.table, '', {}, { sort: 'code', expand: this.expand })).map((r) => this.toObject(r)); }
  async codeExists(code, exceptId = '') { return this.any('code = {:code} && id != {:id}', { code, id: exceptId }); }

  // Saves the course and its TAs in one batch: all or nothing.
  async save(course) {
    const isNew = !course.id;
    const old = isNew ? [] : await this.db.list('course_tas', 'course_id = {:id}', { id: course.id });
    course.id ??= this.db.newId();
    const values = this.toRecord(course);
    await this.db.batch([
      isNew ? { table: this.table, values: { id: course.id, ...values } } : { table: this.table, id: course.id, values },
      ...old.map((l) => ({ table: 'course_tas', id: l.id })),
      ...course.tas.map((ta) => ({ table: 'course_tas', values: { course_id: course.id, ta_id: ta.id } }))]);
    return course;
  }
}
