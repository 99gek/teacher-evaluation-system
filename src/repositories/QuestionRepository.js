import { Repository } from './Repository.js';
import { Question } from '../models/index.js';

export class QuestionRepository extends Repository {
  constructor(db) { super(db, 'questions'); }
  toObject(r) { return new Question({ id: r.id, text: r.text, active: r.is_active }); }
  toRecord(q) { return { text: q.text, is_active: q.active }; }
  async findActive() { return (await this.db.list(this.table, 'is_active = true', {}, { sort: '@rowid' })).map((r) => this.toObject(r)); }
  async hasAnswers(question) { return this.db.list('answers', 'question_id = {:id}', { id: question.id }, { limit: 1 }).then((l) => l.length > 0); }
}
