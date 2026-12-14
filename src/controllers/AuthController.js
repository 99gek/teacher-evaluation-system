import { Controller } from './Controller.js';
import { RuleError } from '../core/errors.js';

const ALL_ROLES = ['admin', 'student', 'faculty'];

// UC1 Login, UC2 Logout, UC3 Change password (REQ-1 to REQ-6).
export class AuthController extends Controller {
  constructor(view, accounts, session) {
    super(view);
    this.accounts = accounts;
    this.session = session;
  }

  async showLogin(req, res) {
    if (req.user) return res.redirect(303, req.user.dashboardRoute());
    return this.show(res, 'login');
  }

  async login(req, res) {
    this.checkToken(req);
    const email = String(req.body.email ?? '').trim();
    try {
      const user = await this.accounts.login(email, req.body.password);
      this.#startSession(req, res, user);
      return res.redirect(303, user.dashboardRoute());
    } catch (err) {
      if (!(err instanceof RuleError)) throw err;
      return this.show(res, 'login', { email, error: err.message }, 401);
    }
  }

  // A new session id and CSRF token at login and after a password change (NFR-13).
  #startSession(req, res, user) {
    this.session.regenerate(req, res, { userId: user.id });
  }

  async logout(req, res) {
    this.checkToken(req);
    this.session.destroy(req, res);
    return res.redirect(303, '/login');
  }

  async showPassword(req, res) {
    this.checkRole(req, ...ALL_ROLES);
    return this.show(res, 'password', { errors: {} });
  }

  async changePassword(req, res) {
    this.checkRole(req, ...ALL_ROLES);
    this.checkToken(req);
    const { current, next, again } = req.body;
    try {
      await this.accounts.changePassword(req.user, current, next, again);
    } catch (err) {
      if (!(err instanceof RuleError)) throw err;
      return this.show(res, 'password', { errors: { [err.field ?? 'current']: err.message } }, 422);
    }
    this.#startSession(req, res, req.user);
    this.session.destroyUser(req.user.id, req.sessionId);
    return this.redirect(req, res, req.user.dashboardRoute(), 'The system saved the new password.');
  }
}
