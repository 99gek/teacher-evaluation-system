import { html } from '../html.js';
import { dialog } from '../partials/dialog.js';

const LIST = '/admin/courses';
const names = (c) => c.getTas().map((t) => t.name).join(', ') || 'None';

const row = (c) => html`<tr>
  <td class="te-grow">${c.getTitle()}<span class="te-sub">${c.unit.name}</span><span class="te-sub d-md-none">Professor: ${c.getProfessor().name}</span><span class="te-sub d-md-none">TAs: ${names(c)}</span></td>
  <td class="d-none d-md-table-cell">${c.getProfessor().name}</td>
  <td class="d-none d-md-table-cell">${names(c)}</td>
  <td><div class="te-actions">
    <a class="btn btn-sm btn-outline-secondary" href="${LIST}/${c.id}/edit" aria-label="Edit ${c.code}">Edit</a>
    <a class="btn btn-sm btn-outline-danger" href="${LIST}/${c.id}/delete" aria-label="Delete ${c.code}">Delete</a>
  </div></td>
</tr>`;

// UC16: the courses, each with its faculty, its professor and its TAs. confirm: the course to delete, or null.
export default ({ csrf, courses, confirm = null }) => ({
  title: 'Courses',
  body: html`<div${confirm ? html` inert` : ''}>
<div class="te-page-head">
  <div><h1>Courses</h1><p>A professor teaches the course. TAs assist the professor.</p></div>
  <a class="btn btn-primary" href="${LIST}/new">Add course</a>
</div>
<div class="te-table-wrap">
  ${courses.length ? html`<table class="table te-table te-table-stack">
    <thead><tr><th scope="col">Course</th><th scope="col" class="d-none d-md-table-cell">Professor</th><th scope="col" class="d-none d-md-table-cell">TAs</th><th scope="col" class="text-end">Actions</th></tr></thead>
    <tbody>${courses.map(row)}</tbody>
  </table>` : html`<p class="te-empty">There are no courses. Add the first course.</p>`}
</div>
</div>
${confirm ? dialog({ title: `Delete ${confirm.code}?`, text: 'The system will delete the course. The accounts and the evaluations of its professor and TAs stay.', cancel: LIST, action: `${LIST}/${confirm.id}/delete`, csrf, button: 'Delete' }) : ''}`,
});
