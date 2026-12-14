import { Controller } from './Controller.js';
import { RuleError } from '../core/errors.js';

// Where each role goes after an evaluation (and with Cancel).
const BACK = { student: '/student', faculty: '/faculty' };
const ROLES = ['student', 'faculty'];

// UC8 and UC9: the student home, the evaluation form and its submission. The administrator does not evaluate (BR-14).
export class EvaluationController extends Controller {
  constructor(view, evaluations) { super(view); this.evaluations = evaluations; }

  async list(req, res) {
    this.checkRole(req, 'student');
    await this.show(res, 'student-home', await this.evaluations.listFaculty(req.user));
  }

  async showForm(req, res) {
    this.checkRole(req, ...ROLES);
    const faculty = await this.evaluations.getFaculty(req.params.id);
    await this.#form(req, res, faculty);
  }

  async submit(req, res) {
    this.checkRole(req, ...ROLES);
    this.checkToken(req);
    const faculty = await this.evaluations.getFaculty(req.params.id);
    const scores = {}, prefix = 'score_';
    for (const [key, value] of Object.entries(req.body ?? {})) if (key.startsWith(prefix)) scores[key.slice(prefix.length)] = value;
    try {
      await this.evaluations.submit(req.user, faculty, scores, req.body?.comment, req.body?.period);
    } catch (e) {
      if (!(e instanceof RuleError)) throw e;
      return this.#form(req, res, faculty, { error: e, scores, comment: req.body?.comment ?? '' }, 422);
    }
    this.redirect(req, res, BACK[req.user.getRole()], 'The system saved your evaluation.');
  }

  // The form, or the message of the rule that stops the evaluation (no period, no question, not allowed).
  async #form(req, res, faculty, entered = {}, status = 200) {
    const page = { faculty, back: BACK[req.user.getRole()], canComment: req.user.getRole() === 'student', ...entered };
    try {
      Object.assign(page, await this.evaluations.prepare(req.user, faculty));
    } catch (e) {
      if (!(e instanceof RuleError)) throw e;
      page.blocked = e.message;
    }
    await this.show(res, 'evaluation-form', page, status);
  }
}
