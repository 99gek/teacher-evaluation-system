import { html } from '../html.js';

// An example form of one student. The mean of these answers is 4.60, the "Students" line of the score example.
const FORM = [['The teacher explains the subject clearly.', 5], ['The teacher starts and ends lectures on time.', 4],
  ['The teacher answers questions well.', 5], ['The teacher treats students fairly.', 5], ['The teacher gives useful feedback.', 4]];
// BR-06: the weight of each group and an example average. 4.60 x 70% + 3.20 x 30% = 4.18.
const GROUPS = [['Students', 70, '4.60'], ['Faculty members', 30, '3.20']];
const ROLES = [
  ['Students', 'Answer the questions for each faculty member one time in the period. You can add a comment, and no page shows your name.'],
  ['Professors and TAs', 'A professor teaches a course, and a TA assists the professor. Evaluate your co-teachers. See your own score and the comments.'],
  ['Administrator', 'Keep the accounts, courses, questions and periods. Make a report for a faculty member, and print it or save it as a PDF file.'],
];

const row = ([text, score], i) => html`<div class="te-sheet-row"><span class="te-sheet-text"><span class="te-question-no">${i + 1}</span>${text}</span>
  <span class="te-bubbles te-bubbles-demo">${[1, 2, 3, 4, 5].map((n) => html`<span${n === score ? html` class="is-filled"` : ''}>${n}</span>`)}</span></div>`;

// The public home page. A user with a session goes to the dashboard of their role instead.
export default ({ open, weighted }) => ({
  title: 'Home',
  body: html`<section class="te-hero">
  <div>
    <p class="te-hero-state"><span class="te-status ${open ? 'is-on' : ''}">${open ? `${open.name} is open for evaluation` : 'No evaluation period is open'}</span></p>
    <h1>Evaluate each faculty member in one short form</h1>
    <p class="te-hero-text">Students, professors and TAs answer the same questions each semester. The system makes one score from all the answers.</p>
    <div class="te-hero-actions"><a class="btn btn-primary" href="/login">Log in</a><a class="btn btn-outline-secondary" href="#score">How the score works</a></div>
  </div>
  <figure class="te-sheet" role="img" aria-label="Example of an evaluation form: five questions, each with a score from 1 to 5.">
    <div class="te-sheet-head" aria-hidden="true"><span>Evaluation form</span><span class="te-muted">Example</span></div>
    <div aria-hidden="true">${FORM.map(row)}</div>
    <div class="te-sheet-key" aria-hidden="true"><span>1 = strongly disagree</span><span>5 = strongly agree</span></div>
  </figure>
</section>
<section class="te-home-section">
  <h2>Who uses it</h2>
  <dl class="te-roles">${ROLES.map(([name, text]) => html`<div><dt>${name}</dt><dd>${text}</dd></div>`)}</dl>
</section>
<section class="te-home-section te-home-score" id="score">
  <div>
    <h2>How the score works</h2>
    ${weighted ? html`<p>The system calculates the average of each group, and each group has a fixed weight. A large number of students thus does not hide the answers of the faculty members.</p>
    <p class="mb-0">If one group gives no answers, the score is the average of the other group.</p>`
    : html`<p class="mb-0">The score is the average of all the answers, from 1 to 5. Each answer counts the same.</p>`}
  </div>
  ${weighted ? html`<div class="te-table-wrap"><table class="table te-table">
    <thead><tr><th scope="col">Group</th><th scope="col" class="te-num">Weight</th><th scope="col" class="te-num">Example average</th></tr></thead>
    <tbody>${GROUPS.map(([name, weight, avg]) => html`<tr><td>${name}</td><td class="te-num">${weight}%</td><td class="te-num">${avg}</td></tr>`)}</tbody>
    <tfoot><tr><th scope="row" colspan="2">Overall score</th><td class="te-num te-home-total">4.18</td></tr></tfoot>
  </table></div>` : ''}
</section>
<footer class="te-foot">Automated Teacher Evaluation System, ECU Software Engineering project</footer>`,
});
