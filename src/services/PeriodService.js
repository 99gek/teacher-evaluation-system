import { RuleError, NotFound } from '../core/errors.js';
import { Period } from '../models/index.js';

// UC7, REQ-28 to REQ-32: the evaluation periods. Only one period can be open at a time (BR-11).
export class PeriodService {
  constructor(periods) { this.periods = periods; }

  list() { return this.periods.findAll(); }

  async find(id) {
    const period = await this.periods.find(id);
    if (!period) throw new NotFound();
    return period;
  }


  // The open period, else the last period, else null (UC12).
  async getDefault() { return (await this.periods.findOpen()) ?? this.periods.findLast(); }

  async add(name) {
    name = String(name ?? '').trim();
    if (!name) throw new RuleError('Enter the name of the period.', 'name');
    if (name.length > 20) throw new RuleError('The name can have 20 characters or fewer.', 'name');
    const taken = new RuleError('A different period already uses this name.', 'name');
    if (await this.periods.nameExists(name)) throw taken;
    try {
      return await this.periods.save(new Period({ name, open: false }));
    } catch (e) {
      // Two requests with the same name at the same time: the unique index refuses the second one.
      if (await this.periods.nameExists(name)) throw taken;
      throw e;
    }
  }

  async open(period) {
    const refuseIfOther = async () => {
      const open = await this.periods.findOpen();
      if (open && open.id !== period.id) throw new RuleError(`${open.name} is open. Close it first.`);
    };
    await refuseIfOther();
    period.setOpen(true);
    try {
      return await this.periods.save(period);
    } catch (e) {
      // Two periods opened at the same time: the unique index idx_periods_one_open refuses the second one.
      period.setOpen(false);
      await refuseIfOther();
      throw e;
    }
  }

  async close(period) {
    period.setOpen(false);
    return this.periods.save(period);
  }
}
