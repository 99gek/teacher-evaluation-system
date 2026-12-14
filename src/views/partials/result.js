import { html, formatScore } from '../html.js';
import { GROUPS } from '../../models/index.js';

// GET form to choose a period (UC12 4.a). Hidden in print with the other forms.
export const periodSelector = ({ action, periods, period }) => html`<form class="te-form-row" method="get" action="${action}">
  <label class="visually-hidden" for="period">Period</label>
  <select class="form-select w-auto" id="period" name="period">
    ${periods.map((p) => html`<option value="${p.id}" ${p.id === period?.id ? 'selected' : ''}>${p.name}</option>`)}
  </select>
  <button class="btn btn-outline-secondary" type="submit">Show</button>
</form>`;

const score = (report) => html`<div class="te-card">
  <div class="te-stat-label">Overall score</div>
  <div class="te-score"><span class="te-score-value">${formatScore(report.getScore())}</span><span class="te-score-of">out of 5</span></div>
  <dl class="row mt-4 mb-0">
    <dt class="col-6 fw-normal te-secondary">Scoring method</dt><dd class="col-6">${report.method}</dd>
    <dt class="col-6 fw-normal te-secondary">Evaluations</dt><dd class="col-6 te-mono mb-0">${report.responses}</dd>
  </dl>
</div>`;

const groups = (report) => html`<section class="te-section">
  <h2>Groups of evaluators</h2>
  <div class="te-table-wrap"><table class="table te-table">
    <thead><tr><th scope="col">Group</th><th scope="col" class="text-end">Average</th><th scope="col" class="text-end">Evaluations</th></tr></thead>
    <tbody>${GROUPS.map(([role, label]) => {
      const { average, count } = report.groupAverages.get(role);
      return html`<tr><td>${label}</td><td class="te-num">${average === null ? html`<span class="te-muted">No evaluations</span>` : formatScore(average)}</td><td class="te-num">${count}</td></tr>`;
    })}</tbody>
  </table></div>
</section>`;

// REQ-48: the average of each question in a table and in a bar chart. The table has the full text; the chart
// uses the same question numbers on a ruled scale. Screen readers skip the chart, because the table has its data.
const questions = (report) => html`<section class="te-section">
  <h2>Average of each question</h2>
  <div class="te-result-split">
    <div class="te-table-wrap"><table class="table te-table">
      <thead><tr><th scope="col">Question</th><th scope="col" class="text-end">Average</th></tr></thead>
      <tbody>${report.questionAverages.map(({ question, average }, i) => html`<tr><td><div class="te-question-cell"><span class="te-question-no">${i + 1}</span><span>${question.text}</span></div></td><td class="te-num">${formatScore(average)}</td></tr>`)}</tbody>
    </table></div>
    <div class="te-card te-chart" aria-hidden="true">
      ${report.questionAverages.map(({ average }, i) => html`<div class="te-chart-row">
        <span class="te-question-no">${i + 1}</span>
        <div class="progress"><div class="progress-bar" style="width: ${(average / 5) * 100}%"></div></div>
      </div>`)}
      <div class="te-chart-axis">${[1, 2, 3, 4, 5].map((n) => html`<span>${n}</span>`)}</div>
    </div>
  </div>
</section>`;

// UC13, BR-12: the comment text only, newest first, never the name of the student.
const comments = (report) => html`<section class="te-section">
  <h2>Comments from students</h2>
  ${report?.comments.length
    ? html`<p class="te-secondary">Newest first. The report does not show names.</p>
  <ul class="te-comments">${report.comments.map((c) => html`<li>${c.getText()}</li>`)}</ul>`
    : html`<p class="te-muted">No comments yet.</p>`}
</section>`;

// The result of one faculty member in one period: the report page and the faculty home page show it.
export default (report) => html`${report?.responses
  ? html`<div class="te-result-head">${score(report)}${groups(report)}</div>${questions(report)}`
  : html`<div class="te-card te-empty">No evaluations yet.</div>`}
${comments(report)}`;
