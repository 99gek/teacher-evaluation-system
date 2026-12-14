import { Controller } from './Controller.js';
import { RuleError } from '../core/errors.js';

const LIST = '/admin/courses';

// UC16, Manage courses (administrator only).
export class CourseController extends Controller {
  constructor(view, courses) { super(view); this.courses = courses; }

  async list(req, res) {
    this.checkRole(req, 'admin');
    await this.#showList(res);
  }

  // GET /admin/courses/new and GET /admin/courses/:id/edit.
  async showForm(req, res) {
    this.checkRole(req, 'admin');
    const course = req.params.id ? await this.courses.find(req.params.id) : null;
    const values = course ? { ...course, unit: course.unit.id, professor: course.professor.id, tas: course.tas.map((t) => t.id) } : {};
    await this.#showForm(res, course, values);
  }

  // POST /admin/courses adds a course; POST /admin/courses/:id changes it.
  async save(req, res) {
    this.checkRole(req, 'admin');
    this.checkToken(req);
    const course = req.params.id ? await this.courses.find(req.params.id) : null;
    try {
      if (course) await this.courses.edit(course, req.body);
      else await this.courses.add(req.body);
    } catch (e) {
      if (!(e instanceof RuleError)) throw e;
      return this.#showForm(res, course, req.body, e, 422);
    }
    this.redirect(req, res, LIST, 'The system saved the course.');
  }

  async confirmDelete(req, res) {
    this.checkRole(req, 'admin');
    await this.#showList(res, await this.courses.find(req.params.id));
  }

  async delete(req, res) {
    this.checkRole(req, 'admin');
    this.checkToken(req);
    await this.courses.delete(await this.courses.find(req.params.id));
    this.redirect(req, res, LIST, 'The system deleted the course.');
  }

  async #showList(res, confirm = null) {
    await this.show(res, 'courses', { courses: await this.courses.list(), confirm });
  }

  // values: what the form shows; error: the RuleError of the last save, if any.
  async #showForm(res, course, values, error = null, status = 200) {
    const options = await this.courses.getOptions(course);
    await this.show(res, 'course-form', { course, values: { ...values, tas: [values.tas ?? []].flat() }, options, error }, status);
  }
}
