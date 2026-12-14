import { html } from '../html.js';
import { status } from '../partials/status.js';

// Open is the main action only while no period is open; otherwise the system would refuse it (BR-11).
const row = (p, csrf, anyOpen) => {
  const action = p.isOpen() ? 'close' : 'open';
  return html`<tr>
  <td>${p.name}</td>
  <td>${status(p.isOpen(), 'Open', 'Closed')}</td>
  <td><div class="te-actions">
    <form method="post" action="/admin/periods/${p.id}/${action}">
      <input type="hidden" name="_csrf" value="${csrf}">
      <button class="btn btn-sm ${p.isOpen() || anyOpen ? 'btn-outline-secondary' : 'btn-primary'}" type="submit">${p.isOpen() ? 'Close' : 'Open'}</button>
    </form>
  </div></td>
</tr>`;
};

// UC7: the period list with its status, and the form to add a period.
export default ({ periods, csrf }) => {
  const open = periods.find((p) => p.isOpen());
  return {
    title: 'Periods',
    body: html`<div class="te-page-head">
  <div>
    <h1>Periods</h1>
    <p>${open ? `Open period: ${open.name}. The system accepts evaluations only in this period.` : 'No period is open. The system does not accept evaluations.'}</p>
  </div>
</div>
<form class="te-card mb-4" method="post" action="/admin/periods">
  <input type="hidden" name="_csrf" value="${csrf}">
  <label class="form-label" for="name">Name of the new period</label>
  <div class="te-form-row">
    <div class="flex-grow-1">
      <input class="form-control" id="name" name="name" maxlength="20" required aria-describedby="name-hint">
      <div class="form-text" id="name-hint">1 to 20 characters. Example: 2027-Spring.</div>
    </div>
    <button class="btn btn-primary" type="submit">Add</button>
  </div>
</form>
<div class="te-table-wrap">
  <table class="table te-table">
    <thead><tr><th scope="col">Period</th><th scope="col">Status</th><th scope="col" class="text-end">Action</th></tr></thead>
    <tbody>
      ${periods.length ? periods.map((p) => row(p, csrf, Boolean(open))) : html`<tr><td colspan="3" class="te-empty">There are no periods. Add the first period.</td></tr>`}
    </tbody>
  </table>
</div>`,
  };
};
