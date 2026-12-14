import { Controller } from './Controller.js';
import { RuleError } from '../core/errors.js';

const TITLES = { student: 'Students', faculty: 'Faculty members' };

// UC4 and UC5: one controller for the student list and the faculty list. The route gives
// req.accountRole ('student' or 'faculty') and req.base ('/admin/students' or '/admin/faculty').
export class AccountController extends Controller {
  constructor(view, accounts, units) {
    super(view);
    Object.assign(this, { accounts, units });
  }

  async list(req, res) {
    this.checkRole(req, 'admin');
    await this.#showList(req, res);
  }

  async showForm(req, res) {
    this.checkRole(req, 'admin');
    const account = req.params.id ? await this.accounts.find(req.accountRole, req.params.id) : null;
    await this.#showForm(req, res, account, account ? { ...account, position: account.position, unit: account.unit?.id } : {});
  }

  async save(req, res) {
    this.checkRole(req, 'admin');
    this.checkToken(req);
    const account = req.params.id ? await this.accounts.find(req.accountRole, req.params.id) : null;
    const { password, ...values } = req.body;
    try {
      if (account) await this.accounts.update(account, values);
      else await this.accounts.add(req.accountRole, values, password);
    } catch (e) {
      if (!(e instanceof RuleError)) throw e;
      return this.#showForm(req, res, account, values, e, 422);
    }
    this.redirect(req, res, req.base, 'The system saved the account.');
  }

  async confirmDelete(req, res) {
    this.checkRole(req, 'admin');
    const account = await this.accounts.find(req.accountRole, req.params.id);
    await this.#showList(req, res, { account, used: await this.accounts.isUsed(account) });
  }

  async delete(req, res) {
    this.checkRole(req, 'admin');
    this.checkToken(req);
    const deleted = await this.accounts.delete(await this.accounts.find(req.accountRole, req.params.id));
    this.redirect(req, res, req.base, deleted
      ? 'The system deleted the account.'
      : 'The account has evaluations or courses. The system deactivated it and kept them.');
  }

  async activate(req, res) {
    this.checkRole(req, 'admin');
    this.checkToken(req);
    await this.accounts.activate(await this.accounts.find(req.accountRole, req.params.id));
    this.redirect(req, res, req.base, 'The system activated the account.');
  }

  async #showList(req, res, confirm = null) {
    const accounts = await this.accounts.list(req.accountRole);
    await this.show(res, 'accounts', { title: TITLES[req.accountRole], role: req.accountRole, base: req.base, accounts, confirm });
  }

  // values: what the form shows; error: the RuleError of the last save, if any.
  async #showForm(req, res, account, values, error = null, status = 200) {
    const units = req.accountRole === 'faculty' ? await this.units.list() : [];
    await this.show(res, 'account-form', { role: req.accountRole, base: req.base, account, values, units, error }, status);
  }
}
