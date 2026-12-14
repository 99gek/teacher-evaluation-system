import { RuleError, NotFound } from '../core/errors.js';
import { Course } from '../models/index.js';

const CODE = /^[A-Z0-9][A-Z0-9 -]{0,19}$/;
const MAX_NAME = 100;

// UC16, REQ-57 to REQ-59: the courses. A course has one faculty, one professor and any number of TAs (BR-15).
export class CourseService {
  constructor(courses, units, users) { Object.assign(this, { courses, units, users }); }

  list() { return this.courses.findAll(); }

  async find(id) {
    const course = await this.courses.find(id);
    if (!course) throw new NotFound();
    return course;
  }

  // What the form can select: the faculties, and the active professors and TAs. The people of the course stay in the list.
  async getOptions(course = null) {
    const [units, members] = await Promise.all([this.units.findAll(), this.users.findByRole('faculty')]);
    const inCourse = new Set([course?.professor, ...(course?.tas ?? [])].map((m) => m?.id));
    const open = members.filter((m) => m.isActive() || inCourse.has(m.id));
    return { units, professors: open.filter((m) => m.position === 'professor'), tas: open.filter((m) => m.position === 'ta') };
  }

  // form: code, name, unit (id of the faculty), professor (id) and tas (one id or a list of ids).
  add(form) { return this.#save(null, form); }
  edit(course, form) { return this.#save(course, form); }
  delete(course) { return this.courses.delete(course.id); }

  async #save(course, form) {
    const values = await this.#checkValues(course, form);
    const refused = new RuleError('A different course already uses this code.', 'code');
    const taken = () => this.courses.codeExists(values.code, course?.id);
    if (await taken()) throw refused;
    try {
      return await this.courses.save(new Course({ id: course?.id, ...values }));
    } catch (e) {
      // Two requests with the same code at the same time: the unique index refuses the second one.
      if (await taken()) throw refused;
      throw e;
    }
  }

  async #checkValues(course, form) {
    const code = String(form.code ?? '').trim().toUpperCase();
    const name = String(form.name ?? '').trim();
    if (!CODE.test(code)) throw new RuleError('Enter a code of 1 to 20 characters: letters, numbers, spaces and hyphens.', 'code');
    if (!name) throw new RuleError('Enter the name of the course.', 'name');
    if (name.length > MAX_NAME) throw new RuleError(`The name can have ${MAX_NAME} characters or fewer.`, 'name');
    const options = await this.getOptions(course);
    const unit = options.units.find((u) => u.id === form.unit);
    if (!unit) throw new RuleError('Select the faculty.', 'unit');
    const professor = options.professors.find((p) => p.id === form.professor);
    if (!professor) throw new RuleError('Select the professor who teaches the course.', 'professor');
    const ids = new Set([form.tas ?? []].flat());
    const tas = options.tas.filter((t) => ids.has(t.id));
    if (tas.length !== ids.size) throw new RuleError('Select the TAs from the list.', 'tas');
    return { code, name, unit, professor, tas };
  }
}
