import { html } from '../html.js';

const done = html`<span class="te-done"><span class="te-mark is-filled" aria-hidden="true"></span>Evaluated</span>`;

// The position and the faculty of a faculty member, for example: Professor · Computer Science.
export const about = (f) => [f.getPosition(), f.unit?.name].filter(Boolean).join(' · ');

// The courses of a faculty member: a professor teaches them, a TA assists in them. full: also the names of the courses.
export const courses = (f, full = false) => (f.getCourses().length
  ? `${f.position === 'ta' ? 'Assists in' : 'Teaches'} ${f.getCourses().map((c) => (full ? c.getTitle() : c.code)).join(', ')}` : '');

function row({ faculty: f, evaluated }) {
  return html`<tr>
  <td>${f.name}<span class="te-sub d-md-none">${about(f)}</span>${f.getCourses().length ? html`<span class="te-sub">${courses(f, true)}</span>` : ''}</td>
  <td class="d-none d-md-table-cell">${f.getPosition()}</td>
  <td class="d-none d-md-table-cell">${f.unit?.name}</td>
  <td class="text-end">${evaluated ? done : html`<a class="btn btn-sm btn-outline-secondary" href="/evaluate/${f.id}" aria-label="Evaluate ${f.name}">Evaluate</a>`}</td>
</tr>`;
}

// REQ-33: the faculty members that the user can evaluate in the open period, each with Evaluate or Evaluated.
// faculty: [{ faculty, evaluated }] from EvaluationService.listFaculty. period: the open period or null.
export default ({ faculty, period }) => {
  const empty = !period ? 'No period is open. You cannot evaluate now.' : 'There are no faculty members to evaluate.';
  return html`<div class="te-table-wrap">
<table class="table te-table">
  <thead><tr><th scope="col">Name</th><th scope="col" class="d-none d-md-table-cell">Position</th><th scope="col" class="d-none d-md-table-cell">Faculty</th><th scope="col" class="text-end">Evaluation</th></tr></thead>
  <tbody>${period && faculty.length ? faculty.map(row) : html`<tr><td colspan="4" class="te-empty">${empty}</td></tr>`}</tbody>
</table>
</div>`;
};
