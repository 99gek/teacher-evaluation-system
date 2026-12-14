// ScoringStrategy (interface), its two methods and the factory (SRS 6.3, BR-06, Appendix D.3).
// groups: Map role -> scores[]. A group without answers does not count. No answers: null.
const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

export class ScoringStrategy {
  score(groups) { throw new Error('abstract'); }
  name() { throw new Error('abstract'); }
}

export class WeightedStrategy extends ScoringStrategy {
  static WEIGHTS = { student: 0.7, faculty: 0.3 };
  score(groups) {
    let sum = 0, weights = 0;
    for (const [role, scores] of groups) {
      if (!scores.length) continue;
      const w = WeightedStrategy.WEIGHTS[role];
      sum += mean(scores) * w; weights += w;
    }
    return weights ? sum / weights : null;
  }
  name() { return 'Weighted'; }
}

export class SimpleAverageStrategy extends ScoringStrategy {
  score(groups) { const all = [...groups.values()].flat(); return all.length ? mean(all) : null; }
  name() { return 'Simple average'; }
}

// To add a method: add one class above and one line here (NFR-19).
export class ScoringStrategyFactory {
  static create(name) {
    switch (name) {
      case 'weighted': return new WeightedStrategy();
      case 'simple': return new SimpleAverageStrategy();
      default: throw new Error(`Unknown scoring method: ${name}`);
    }
  }
}
