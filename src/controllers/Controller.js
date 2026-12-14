import { timingSafeEqual } from 'node:crypto';
import { Forbidden } from '../core/errors.js';

export class LoginRequired extends Error {}

// Base class of the controllers (Appendix D.2).
export class Controller {
  constructor(view) { this.view = view; }

  // REQ-7, NFR-12: the user must be logged in and have one of the roles.
  checkRole(req, ...roles) {
    if (!req.user) throw new LoginRequired();
    if (!roles.includes(req.user.getRole())) throw new Forbidden();
  }

  // NFR-11: each form that changes data sends the CSRF token of the session.
  checkToken(req) {
    const a = Buffer.from(String(req.body?._csrf ?? '')), b = Buffer.from(req.session.csrf);
    if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Forbidden('The form is too old. Open the page again and repeat the action.');
  }

  // data: values for the page. res.locals has user, csrf and flash for the layout.
  async show(res, page, data = {}, status = 200) {
    res.status(status).type('html').send(await this.view.render(page, { ...res.locals, ...data }));
  }

  // Post/Redirect/Get: the message is shown at the top of the next page. type: success or danger.
  redirect(req, res, to, message = null, type = 'success') {
    if (message) req.session.flash = { type, message };
    res.redirect(303, to);
  }
}
