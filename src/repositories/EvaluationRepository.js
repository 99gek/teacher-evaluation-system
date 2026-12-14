import { Repository } from './Repository.js';
import { Evaluation, Answer, Comment, Question } from '../models/index.js';

export class EvaluationRepository extends Repository {
  constructor(db) { super(db, 'evaluations'); }

  async exists(evaluator, faculty, period) {
    return this.any('evaluator_id = {:e} && faculty_id = {:f} && period_id = {:p}', { e: evaluator.id, f: faculty.id, p: period.id });
  }

  // All evaluations of one faculty member in one period, with answers (in question order), the role of
  // each evaluator and the comments. Newest evaluation first. The evaluator itself is not kept (BR-12).
  // An evaluation from an administrator, from before BR-14, does not count.
  async findFor(faculty, period) {
    const v = { f: faculty.id, p: period.id };
    const [evals, answers, comments] = await Promise.all([
      this.db.list('evaluations', 'faculty_id = {:f} && period_id = {:p} && evaluator_id.role != "admin"', v, { sort: '-submitted_at,-@rowid', expand: 'evaluator_id' }),
      this.db.list('answers', 'evaluation_id.faculty_id = {:f} && evaluation_id.period_id = {:p}', v, { sort: '@rowid', expand: 'question_id' }),
      this.db.list('comments', 'evaluation_id.faculty_id = {:f} && evaluation_id.period_id = {:p}', v)]);
    const byId = new Map(evals.map((e) => [e.id, new Evaluation({ id: e.id, role: e.expand.evaluator_id.role, submittedAt: e.submitted_at })]));
    for (const a of answers) {
      const q = a.expand.question_id;
      byId.get(a.evaluation_id)?.answers.push(new Answer({ id: a.id, score: a.score, question: new Question({ id: q.id, text: q.text, active: q.is_active }) }));
    }
    for (const c of comments) { const e = byId.get(c.evaluation_id); if (e) e.comment = new Comment({ id: c.id, text: c.text }); }
    return [...byId.values()];
  }

  // The ids of the faculty members that this evaluator evaluated in this period.
  async findEvaluated(evaluator, period) {
    return new Set((await this.db.list('evaluations', 'evaluator_id = {:e} && period_id = {:p}', { e: evaluator.id, p: period.id })).map((e) => e.faculty_id));
  }

  // Saves the evaluation, its answers and its comment in one batch: all or nothing (REQ-38).
  async save(evaluation) {
    evaluation.id = this.db.newId();
    const requests = [{ table: 'evaluations', values: { id: evaluation.id, evaluator_id: evaluation.evaluator.id, faculty_id: evaluation.faculty.id, period_id: evaluation.period.id } }];
    for (const a of evaluation.answers) requests.push({ table: 'answers', values: { evaluation_id: evaluation.id, question_id: a.question.id, score: a.score } });
    if (evaluation.comment) requests.push({ table: 'comments', values: { evaluation_id: evaluation.id, text: evaluation.comment.text } });
    await this.db.batch(requests);
    return evaluation;
  }
}
