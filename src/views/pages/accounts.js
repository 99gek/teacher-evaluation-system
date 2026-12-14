import { html } from '../html.js';
import { status } from '../partials/status.js';
import { dialog } from '../partials/dialog.js';
import { about, courses } from '../partials/faculty-list.js';

export const NOUN = { student: 'student', faculty: 'faculty member' };

// The button that changes (Activate) comes first, so the fixed buttons stay in one column.
function actions(a, { role, base, csrf }) {
  return html`<div class="te-actions">
    ${a.isActive() ? '' : html`
    <form method="post" action="${base}/${a.id}/activate">
      <input type="hidden" name="_csrf" value="${csrf}">
      <button class="btn btn-sm btn-outline-secondary" type="submit" aria-label="Activate ${a.name}">Activate</button>
    </form>`}
    ${role === 'faculty' ? html`
    <a class="btn btn-sm btn-outline-secondary" href="/admin/reports/${a.id}" aria-label="Report of ${a.name}">Report</a>` : ''}
    <a class="btn btn-sm btn-outline-secondary" href="${base}/${a.id}/edit" aria-label="Edit ${a.name}">Edit</a>
    <a class="btn btn-sm btn-outline-danger" href="${base}/${a.id}/delete" aria-label="Delete ${a.name}">Delete</a>
  </div>`;
}

// The delete confirmation (REQ-12, REQ-19).
const confirmDelete = ({ account, used }, { base, csrf }) => dialog({
  title: used ? `Deactivate ${account.name}?` : `Delete ${account.name}?`,
  text: used
    ? 'This account has evaluations or courses. The system will deactivate it and keep them.'
    : 'The system will delete the account. You cannot undo this.',
  cancel: base, action: `${base}/${account.id}/delete`, csrf, button: used ? 'Deactivate' : 'Delete',
});

// UC4 and UC5: the student list and the faculty list.
export default (data) => {
  const { title, role, base, accounts, confirm } = data;
  return {
    title,
    body: html`<div${confirm ? html` inert` : ''}>
<div class="te-page-head">
  <h1>${title}</h1>
  <a class="btn btn-primary" href="${base}/new">Add ${NOUN[role]}</a>
</div>
<div class="te-table-wrap">
  ${accounts.length ? html`<table class="table te-table te-table-stack">
    <thead><tr>
      <th scope="col">Name</th>
      <th scope="col" class="d-none d-md-table-cell">Email</th>
      <th scope="col" class="d-none d-md-table-cell">${role === 'faculty' ? 'Position' : 'Department'}</th>
      <th scope="col">Status</th>
      <th scope="col" class="text-end">Actions</th>
    </tr></thead>
    <tbody>${accounts.map((a) => html`
      <tr>
        <td class="te-grow">${a.name}<span class="te-sub d-md-none">${a.email}${[role === 'faculty' ? about(a) : a.department].filter(Boolean).map((t) => html` · ${t}`)}</span>${role === 'faculty' && a.getCourses().length ? html`<span class="te-sub">${courses(a)}</span>` : ''}</td>
        <td class="d-none d-md-table-cell te-email">${a.email}</td>
        <td class="d-none d-md-table-cell">${role === 'faculty' ? html`${a.getPosition()}<span class="te-sub">${a.unit?.name}</span>` : a.department}</td>
        <td>${status(a.isActive())}</td>
        <td>${actions(a, data)}</td>
      </tr>`)}
    </tbody>
  </table>` : html`<p class="te-empty">There are no accounts. Add the first ${NOUN[role]}.</p>`}
</div>
</div>
${confirm ? confirmDelete(confirm, data) : ''}`,
  };
};
