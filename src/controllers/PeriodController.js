import { Controller } from './Controller.js';
import { RuleError } from '../core/errors.js';

const LIST = '/admin/periods';

// UC7: the administrator adds, opens and closes the evaluation periods.
export class PeriodController extends Controller {
  constructor(view, periods) { super(view); this.periods = periods; }

  async list(req, res) {
    this.checkRole(req, 'admin');
    await this.show(res, 'periods', { periods: await this.periods.list() });
  }

  add(req, res) {
    return this.#change(req, res, async () => {
      await this.periods.add(req.body.name);
      return 'The system saved the period.';
    });
  }

  open(req, res) {
    return this.#change(req, res, async () => {
      const period = await this.periods.find(req.params.id);
      await this.periods.open(period);
      return `The system opened ${period.name}.`;
    });
  }

  close(req, res) {
    return this.#change(req, res, async () => {
      const period = await this.periods.find(req.params.id);
      await this.periods.close(period);
      return `The system closed ${period.name}.`;
    });
  }

  // Each change: admin only, CSRF token, then back to the list with the message (Post/Redirect/Get).
  async #change(req, res, action) {
    this.checkRole(req, 'admin');
    this.checkToken(req);
    try {
      this.redirect(req, res, LIST, await action());
    } catch (e) {
      if (!(e instanceof RuleError)) throw e;
      this.redirect(req, res, LIST, e.message, 'danger');
    }
  }
}
