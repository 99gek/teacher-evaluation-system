import { html } from '../html.js';

const LIST = '/admin/faculties';

// UC15: the faculties of the university, with the form to add a faculty or change its name.
export default ({ csrf, units, editing = null, value = '', error = null }) => ({
  title: 'Faculties',
  body: html`<div class="te-page-head"><div>
  <h1>Faculties</h1>
  <p>Each faculty member belongs to one faculty.</p>
</div></div>
<form class="te-card mb-4" method="post" action="${editing ? `${LIST}/${editing.id}` : LIST}">
  <input type="hidden" name="_csrf" value="${csrf}">
  <label class="form-label" for="name">${editing ? 'Name of the faculty' : 'Name of the new faculty'}</label>
  <div class="te-form-row">
    <div class="flex-grow-1">
      <input class="form-control${error ? ' is-invalid' : ''}" id="name" name="name" maxlength="100" required value="${value}" aria-describedby="name-hint${error ? ' name-error' : ''}">
      ${error ? html`<div class="invalid-feedback d-block" id="name-error">${error}</div>` : ''}
      <div class="form-text" id="name-hint">1 to 100 characters. Example: Engineering.</div>
    </div>
    <button class="btn btn-primary" type="submit">${editing ? 'Save' : 'Add'}</button>
    ${editing ? html`<a class="btn btn-outline-secondary" href="${LIST}">Cancel</a>` : ''}
  </div>
</form>
<div class="te-table-wrap">
  <table class="table te-table">
    <thead><tr><th scope="col">Faculty</th><th scope="col" class="text-end">Action</th></tr></thead>
    <tbody>
      ${units.length ? units.map((u) => html`<tr>
        <td class="te-grow">${u.name}</td>
        <td><div class="te-actions"><a class="btn btn-sm btn-outline-secondary" href="${LIST}/${u.id}/edit" aria-label="Edit ${u.name}">Edit</a></div></td>
      </tr>`) : html`<tr><td colspan="2" class="te-empty">There are no faculties. Add the first faculty.</td></tr>`}
    </tbody>
  </table>
</div>`,
});
