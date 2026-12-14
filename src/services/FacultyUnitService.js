import { RuleError, NotFound } from '../core/errors.js';
import { FacultyUnit } from '../models/index.js';

const MAX = 100;

// UC15, REQ-54 to REQ-56: the faculties of the university. Each faculty member belongs to one of them (BR-13).
export class FacultyUnitService {
  constructor(units) { this.units = units; }

  list() { return this.units.findAll(); }

  async find(id) {
    const unit = await this.units.find(id);
    if (!unit) throw new NotFound();
    return unit;
  }

  add(name) { return this.#save(new FacultyUnit({}), name); }
  edit(unit, name) { return this.#save(unit, name); }

  async #save(unit, name) {
    name = String(name ?? '').trim();
    if (!name) throw new RuleError('Enter the name of the faculty.', 'name');
    if (name.length > MAX) throw new RuleError(`The name can have ${MAX} characters or fewer.`, 'name');
    const taken = async () => (await this.units.findAll()).some((u) => u.id !== unit.id && u.name.toLowerCase() === name.toLowerCase());
    const refused = new RuleError('A different faculty already uses this name.', 'name');
    if (await taken()) throw refused;
    unit.setName(name);
    try {
      return await this.units.save(unit);
    } catch (e) {
      // Two requests with the same name at the same time: the unique index refuses the second one.
      if (await taken()) throw refused;
      throw e;
    }
  }
}
