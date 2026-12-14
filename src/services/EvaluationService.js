import { Evaluation, Answer, Comment } from '../models/index.js';
import { RuleError, NotFound } from '../core/errors.js';

const SCORE = /^[1-5]$/;
const COMMENT_MAX = 1000;

// UC8 and UC9: the list of faculty members to evaluate and the checks of an evaluation (BR-01 to BR-05, BR-11).
export class EvaluationService {
  constructor(evaluations, questions, periods, users) {
    Object.assign(this, { evaluations, questions, periods, users });
  }

  // REQ-33: active faculty members, never the evaluator, each with Evaluated or not in the open period.
  async listFaculty(evaluator) {
    const period = await this.periods.findOpen();
    if (!period) return { period: null, faculty: [] };
    const [all, done] = await Promise.all([this.users.findActiveFaculty(), this.evaluations.findEvaluated(evaluator, period)]);
    const faculty = all.filter((f) => f.id !== evaluator.id).map((f) => ({ faculty: f, evaluated: done.has(f.id) }));
    return { period, faculty };
  }

  getQuestions() { return this.questions.findActive(); }

  async getFaculty(id) {
    const user = await this.users.find(id);
    if (user?.getRole() !== 'faculty') throw new NotFound();
    return user;
  }

  // The checks that do not depend on the answers. Returns what the form needs: { period, questions }.
  async prepare(evaluator, faculty) {
    const period = await this.periods.findOpen();
    if (!period) throw new RuleError('No period is open. You cannot evaluate now.');
    const questions = await this.getQuestions();
    if (questions.length === 0) throw new RuleError('There are no questions. Try again later.');
    if (evaluator.id === faculty.id) throw new RuleError('You cannot evaluate yourself.');
    if (faculty.getRole() !== 'faculty' || !faculty.isActive()) throw new RuleError('You cannot evaluate this faculty member.');
    if (await this.evaluations.exists(evaluator, faculty, period)) throw this.#already(faculty, period);
    return { period, questions };
  }

  // scores: questionId -> the raw value of the form. comment: the raw text, or empty for no comment.
  // periodId: the period that the form showed, if known.
  async submit(evaluator, faculty, scores, comment, periodId = null) {
    const { period, questions } = await this.prepare(evaluator, faculty);
    if (periodId && periodId !== period.id) throw new RuleError(`The open period changed to ${period.name}. Check your answers and submit again.`);
    const values = questions.map((q) => String(scores?.[q.id] ?? ''));
    if (!values.every((v) => SCORE.test(v))) throw new RuleError('Select a score for each question.', 'scores');
    const text = String(comment ?? '').replaceAll('\r\n', '\n').trim(); // a form sends each line break as two characters
    if (text && evaluator.getRole() !== 'student') throw new RuleError('Only students can add comments.', 'comment');
    if (text.length > COMMENT_MAX) throw new RuleError('The comment can have 1,000 characters or fewer.', 'comment');

    const evaluation = new Evaluation({
      evaluator, faculty, period, role: evaluator.getRole(),
      answers: questions.map((question, i) => new Answer({ question, score: Number(values[i]) })),
      comment: text ? new Comment({ text }) : null,
    });
    try {
      return await this.evaluations.save(evaluation);
    } catch (e) {
      // Two submits at the same time: the unique index refuses the second one (BR-01).
      if (await this.evaluations.exists(evaluator, faculty, period)) throw this.#already(faculty, period);
      throw e;
    }
  }

  #already(faculty, period) { return new RuleError(`You already evaluated ${faculty.name} in ${period.name}.`); }
}
