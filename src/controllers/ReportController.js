import { Controller } from './Controller.js';

// UC10, UC11, UC14: the administrator sees and prints the report of a faculty member.
export class ReportController extends Controller {
  constructor(view, reports, periods, accounts) {
    super(view);
    Object.assign(this, { reports, periods, accounts });
  }

  async show(req, res) {
    this.checkRole(req, 'admin');
    const faculty = await this.accounts.find('faculty', req.params.id);
    const period = req.query.period ? await this.periods.find(String(req.query.period)) : await this.periods.getDefault();
    const report = period && await this.reports.generate(faculty, period);
    await super.show(res, 'report', { faculty, period, periods: await this.periods.list(), report });
  }
}
