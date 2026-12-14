import { Report, GROUPS } from '../models/index.js';

// Delegates the score to a ScoringStrategy, and is the subject of the Observer pattern (Appendix D.3).
export class ReportGenerator {
  #strategy; #observers = []; #evaluations;
  constructor(strategy, evaluations) { this.#strategy = strategy; this.#evaluations = evaluations; }

  attach(observer) { this.#observers.push(observer); }
  detach(observer) { this.#observers = this.#observers.filter((o) => o !== observer); }

  // The report without notifications (a faculty member sees their own result).
  async calculate(faculty, period) {
    const evaluations = await this.#evaluations.findFor(faculty, period);
    const groups = this.#groupAnswers(evaluations);
    const groupAverages = new Map(GROUPS.map(([role]) => {
      const scores = groups.get(role);
      return [role, { count: evaluations.filter((e) => e.getRole() === role).length, average: scores.length ? scores.reduce((s, x) => s + x, 0) / scores.length : null }];
    }));
    const perQuestion = new Map();
    for (const e of evaluations) for (const a of e.getAnswers()) {
      if (!perQuestion.has(a.question.id)) perQuestion.set(a.question.id, { question: a.question, groups: new Map(GROUPS.map(([r]) => [r, []])) });
      perQuestion.get(a.question.id).groups.get(e.getRole()).push(a.getScore());
    }
    const questionAverages = [...perQuestion.values()].map(({ question, groups: g }) => ({ question, average: this.#strategy.score(g) }));
    return new Report({
      faculty, period, method: this.#strategy.name(), responses: evaluations.length,
      overallScore: this.#strategy.score(groups), groupAverages, questionAverages,
      comments: evaluations.toSorted((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt))).map((e) => e.getComment()).filter(Boolean),
    });
  }

  // The report, and a notification to each observer.
  async generate(faculty, period) {
    const report = await this.calculate(faculty, period);
    await this.#notify(report);
    return report;
  }

  #groupAnswers(evaluations) {
    const groups = new Map(GROUPS.map(([role]) => [role, []]));
    for (const e of evaluations) groups.get(e.getRole()).push(...e.getAnswers().map((a) => a.getScore()));
    return groups;
  }

  async #notify(report) { for (const o of this.#observers) await o.update(report); }
}
