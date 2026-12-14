import { html } from '../html.js';
import { status } from '../partials/status.js';
import { dialog } from '../partials/dialog.js';

const LIST = '/admin/questions';

// The add form, or the edit form when editing is a question. value and error: the text and the message of the field.
function form({ csrf, editing, value, error }) {
  const action = editing ? `${LIST}/${editing.id}` : LIST;
  return html`<form class="te-card" method="post" action="${action}">
  <input type="hidden" name="_csrf" value="${csrf}">
  <label class="form-label" for="text">${editing ? 'Text of the question' : 'Text of the new question'}</label>
  <div class="te-form-row">
    <div class="flex-grow-1">
      <input class="form-control${error ? ' is-invalid' : ''}" id="text" name="text" maxlength="255" required value="${value}" aria-describedby="text-hint${error ? ' text-error' : ''}">
      ${error ? html`<div class="invalid-feedback d-block" id="text-error">${error}</div>` : ''}
      <div class="form-text" id="text-hint">1 to 255 characters</div>
    </div>
    <button class="btn btn-primary" type="submit">${editing ? 'Save' : 'Add'}</button>
    ${editing ? html`<a class="btn btn-outline-secondary" href="${LIST}">Cancel</a>` : ''}
  </div>
</form>`;
}

function row(q, i, csrf) {
  return html`<tr>
  <td class="te-mono te-muted">${i + 1}</td>
  <td class="te-grow">${q.text}<span class="te-sub d-md-none">${status(q.isActive())}</span></td>
  <td class="d-none d-md-table-cell">${status(q.isActive())}</td>
  <td><div class="te-actions">
    <form method="post" action="${LIST}/${q.id}/active">
      <input type="hidden" name="_csrf" value="${csrf}">
      <input type="hidden" name="active" value="${q.isActive() ? '0' : '1'}">
      <button class="btn btn-sm btn-outline-secondary" type="submit" aria-label="${q.isActive() ? 'Deactivate' : 'Activate'} question ${i + 1}">${q.isActive() ? 'Deactivate' : 'Activate'}</button>
    </form>
    <a class="btn btn-sm btn-outline-secondary" href="${LIST}/${q.id}/edit" aria-label="Edit question ${i + 1}">Edit</a>
    <a class="btn btn-sm btn-outline-danger" href="${LIST}/${q.id}/delete" aria-label="Delete question ${i + 1}">Delete</a>
  </div></td>
</tr>`;
}

// UC6: questions page. data: questions, editing, value, error, confirm.
export default ({ csrf, questions, editing = null, value = '', error = null, confirm = null }) => ({
  title: 'Questions',
  body: html`<div${confirm ? html` inert` : ''}>
<div class="te-page-head"><h1>Questions</h1></div>
${form({ csrf, editing, value, error })}
<section class="mt-4">
  <div class="te-table-wrap">
    <table class="table te-table te-table-stack">
      <thead><tr><th scope="col">No.</th><th scope="col">Question</th><th scope="col" class="d-none d-md-table-cell">Status</th><th scope="col" class="text-end">Actions</th></tr></thead>
      <tbody>
        ${questions.length ? questions.map((q, i) => row(q, i, csrf)) : html`<tr><td class="te-empty" colspan="4">There are no questions.</td></tr>`}
      </tbody>
    </table>
  </div>
  <p class="te-muted small mt-2">You cannot edit a question that has answers. Deactivate it and add a new question.</p>
</section>
</div>
${confirm ? dialog({ title: 'Delete the question?', text: confirm.text, cancel: LIST, action: `${LIST}/${confirm.id}/delete`, csrf, button: 'Delete' }) : ''}`,
});
