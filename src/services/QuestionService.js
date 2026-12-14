import { Question } from '../models/index.js';
import { RuleError, NotFound } from '../core/errors.js';

const MAX = 255;

// UC6, Manage questions. BR-07: the text of a question that has answers stays the same, so old results do not change.
export class QuestionService {
  constructor(questions) { this.questions = questions; }

  list() { return this.questions.findAll(); }

  async find(id) {
    const question = await this.questions.find(id);
    if (!question) throw new NotFound();
    return question;
  }

  add(text) { return this.questions.save(new Question({ text: this.#check(text), active: true })); }

  async edit(question, text) {
    const clean = this.#check(text);
    if (await this.questions.hasAnswers(question)) throw new RuleError('This question has answers. Deactivate it and add a new question.');
    question.setText(clean);
    return this.questions.save(question);
  }

  setActive(question, active) {
    question.setActive(active);
    return this.questions.save(question);
  }

  // Returns true if deleted, false if deactivated because it has answers.
  async delete(question) {
    if (await this.questions.hasAnswers(question)) {
      await this.setActive(question, false);
      return false;
    }
    await this.questions.delete(question.id);
    return true;
  }

  #check(text) {
    const clean = String(text ?? '').trim();
    if (!clean) throw new RuleError('Enter the text of the question.', 'text');
    if (clean.length > MAX) throw new RuleError('The question can have 255 characters or fewer.', 'text');
    return clean;
  }
}
