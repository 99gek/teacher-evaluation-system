import { Controller } from './Controller.js';
import { RuleError } from '../core/errors.js';

const LIST = '/admin/questions';

// UC6, Manage questions (administrator only).
export class QuestionController extends Controller {
  constructor(view, questions) {
    super(view);
    this.questions = questions;
  }

  // GET /admin/questions and GET /admin/questions/:id/edit (the same page with an edit form).
  async list(req, res) {
    this.checkRole(req, 'admin');
    const editing = req.params.id ? await this.questions.find(req.params.id) : null;
    await this.#page(res, { editing, value: editing?.text ?? '' });
  }

  async add(req, res) {
    this.checkRole(req, 'admin');
    this.checkToken(req);
    const text = req.body.text ?? '';
    try {
      await this.questions.add(text);
    } catch (e) {
      if (e instanceof RuleError && e.field) return this.#page(res, { value: text, error: e.message }, 422);
      throw e;
    }
    this.redirect(req, res, LIST, 'The system saved the question.');
  }

  async edit(req, res) {
    this.checkRole(req, 'admin');
    this.checkToken(req);
    const question = await this.questions.find(req.params.id);
    const text = req.body.text ?? '';
    try {
      await this.questions.edit(question, text);
    } catch (e) {
      if (!(e instanceof RuleError)) throw e;
      if (e.field) return this.#page(res, { editing: question, value: text, error: e.message }, 422);
      return this.redirect(req, res, LIST, e.message, 'danger');
    }
    this.redirect(req, res, LIST, 'The system saved the question.');
  }

  async setActive(req, res) {
    this.checkRole(req, 'admin');
    this.checkToken(req);
    const question = await this.questions.find(req.params.id);
    await this.questions.setActive(question, req.body.active === '1');
    this.redirect(req, res, LIST, 'The system saved the question.');
  }

  async confirmDelete(req, res) {
    this.checkRole(req, 'admin');
    await this.#page(res, { confirm: await this.questions.find(req.params.id) });
  }

  async delete(req, res) {
    this.checkRole(req, 'admin');
    this.checkToken(req);
    const deleted = await this.questions.delete(await this.questions.find(req.params.id));
    this.redirect(req, res, LIST, deleted ? 'The system deleted the question.' : 'The question has answers. The system deactivated it.');
  }

  // data: editing (question or null), value and error of the form, confirm (question to delete or null).
  async #page(res, data, status = 200) {
    await this.show(res, 'questions', { questions: await this.questions.list(), ...data }, status);
  }
}
