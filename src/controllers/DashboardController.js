import { Controller } from './Controller.js';

// The public home page (/) and the home pages of the administrator (/admin) and of a faculty member (/faculty, UC12, UC13).
export class DashboardController extends Controller {
  constructor(view, services) {
    super(view);
    Object.assign(this, services); // reports, periods, notifications, accounts, evaluations, courses
  }

  async show(req, res) {
    if (req.route.path === '/') return this.#home(req, res);
    // req.route.path, not req.path: Express also matches '/admin/' and '/Admin'.
    return req.route.path === '/admin' ? this.#admin(req, res) : this.#faculty(req, res);
  }

  // The first page of the system. After login, the home page is the dashboard of the role.
  async #home(req, res) {
    if (req.user) return res.redirect(303, req.user.dashboardRoute());
    const period = await this.periods.getDefault();
    await super.show(res, 'home', { open: period?.isOpen() ? period : null });
  }

  async #admin(req, res) {
    this.checkRole(req, 'admin');
    const [period, students, professors, tas, courses] = await Promise.all([this.periods.getDefault(), this.accounts.count('student'),
      this.accounts.count('faculty', 'professor'), this.accounts.count('faculty', 'ta'), this.courses.list()]);
    await super.show(res, 'admin-home', { students, professors, tas, courses: courses.length, open: period?.isOpen() ? period : null });
  }

  // A faculty member sees only their own result: the page reads no other query value (REQ-51, BR-08).
  async #faculty(req, res) {
    this.checkRole(req, 'faculty');
    const user = req.user;
    const result = async () => {
      const period = req.query.period ? await this.periods.find(String(req.query.period)) : await this.periods.getDefault();
      return { period, report: period && await this.reports.calculate(user, period) };
    };
    const [notes, { period, report }, { period: open, faculty }, periods] = await Promise.all([
      this.#showNotifications(req), result(), this.evaluations.listFaculty(user), this.periods.list()]);
    await super.show(res, 'faculty-home', { notes, period, periods, report, open, faculty });
  }

  // The page right after login is the dashboard, so a new notification is shown on two views:
  // it becomes read when the dashboard shows it a second time in the session (UC12).
  async #showNotifications(req) {
    const notes = await this.notifications.listNew(req.user);
    const shown = new Set(req.session.shownNotes ?? []);
    await this.notifications.markShown(notes.filter((n) => shown.has(n.id)));
    req.session.shownNotes = notes.filter((n) => !shown.has(n.id)).map((n) => n.id);
    return notes;
  }
}
