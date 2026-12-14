import { html } from '../html.js';

const FUNCTIONS = [
  ['/admin/students', 'Students', 'Add, change and delete student accounts'],
  ['/admin/faculty', 'Faculty members', 'Add, change and delete the accounts of professors and TAs'],
  ['/admin/faculties', 'Faculties', 'Add a faculty or change its name'],
  ['/admin/courses', 'Courses', 'Add, change and delete courses, each with its professor and TAs'],
  ['/admin/questions', 'Questions', 'Add and change the questions of the evaluation form'],
  ['/admin/periods', 'Periods', 'Add, open and close the evaluation periods'],
  ['/admin/faculty', 'Reports', 'Open a faculty member, then Report'],
];

// The counts are of active accounts. A text value (the period name) is set in the body font, not in the mono of the figures.
const stat = (label, value) => html`<div class="te-stat"><div class="te-stat-label">${label}</div><div class="te-stat-value${typeof value === 'number' ? '' : ' is-text'}">${value}</div></div>`;

// The home page of the administrator: counts and functions. The administrator does not evaluate (BR-14).
export default ({ students, professors, tas, courses, open }) => ({
  title: 'Home',
  body: html`<div class="te-page-head"><div><h1>Home</h1><p>The numbers count the active accounts. The administrator manages the data and does not evaluate.</p></div></div>
<div class="te-stats">
  ${stat('Students', students)}
  ${stat('Professors', professors)}
  ${stat('TAs', tas)}
  ${stat('Courses', courses)}
  ${stat('Open period', open ? open.name : 'None')}
</div>
<section class="te-section">
  <h2>Functions</h2>
  <div class="te-table-wrap"><table class="table table-hover te-table">
    <tbody>${FUNCTIONS.map(([href, name, text]) => html`<tr><td><a href="${href}">${name}</a><span class="te-sub">${text}</span></td></tr>`)}</tbody>
  </table></div>
</section>`,
});
