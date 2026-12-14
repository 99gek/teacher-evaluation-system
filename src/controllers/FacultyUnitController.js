import { Controller } from './Controller.js';
import { RuleError } from '../core/errors.js';

const LIST = '/admin/faculties';

// UC15, Manage faculties (administrator only).
export class FacultyUnitController extends Controller {
  constructor(view, units) { super(view); this.units = units; }

  // GET /admin/faculties and GET /admin/faculties/:id/edit (the same page with an edit form).
  async list(req, res) {
    this.checkRole(req, 'admin');
    const editing = req.params.id ? await this.units.find(req.params.id) : null;
    await this.#page(res, { editing, value: editing?.name ?? '' });
  }

  // POST /admin/faculties adds a faculty; POST /admin/faculties/:id changes the name.
  async save(req, res) {
    this.checkRole(req, 'admin');
    this.checkToken(req);
    const editing = req.params.id ? await this.units.find(req.params.id) : null;
    const name = req.body.name ?? '';
    try {
      if (editing) await this.units.edit(editing, name);
      else await this.units.add(name);
    } catch (e) {
      if (!(e instanceof RuleError)) throw e;
      return this.#page(res, { editing, value: name, error: e.message }, 422);
    }
    this.redirect(req, res, LIST, 'The system saved the faculty.');
  }

  // data: editing (faculty or null), value and error of the form.
  async #page(res, data, status = 200) {
    await this.show(res, 'faculties', { units: await this.units.list(), ...data }, status);
  }
}
