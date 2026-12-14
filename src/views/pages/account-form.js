import { html } from '../html.js';
import { NOUN } from './accounts.js';
import { field, select } from '../partials/fields.js';

const POSITIONS = [['professor', 'Professor'], ['ta', 'TA']];
const EMAIL_HINT = { student: 'The 9-digit student ID, for example 202400001@ecu.edu.eg', faculty: 'The name of the professor or TA, for example monaadel@ecu.edu.eg' };

// UC4 and UC5: add or edit a student or a faculty member. account is null for a new account.
export default ({ role, base, account, values, units, error, csrf }) => {
  const title = `${account ? 'Edit' : 'Add'} ${NOUN[role]}`;
  return {
    title,
    narrow: true,
    body: html`<div class="te-page-head"><h1>${title}</h1></div>
${error ? html`<div class="alert alert-danger te-flash" role="alert">The system did not save the account. Correct the field with the error.</div>` : ''}
<form class="te-card" method="post" action="${account ? `${base}/${account.id}` : base}">
  <input type="hidden" name="_csrf" value="${csrf}">
  ${field({ name: 'name', label: 'Name', value: values.name, hint: '1 to 100 characters', attrs: html`required maxlength="100" autocomplete="off"` }, error)}
  ${field({ name: 'email', label: 'Email', type: 'email', value: values.email, hint: EMAIL_HINT[role], attrs: html`required autocomplete="off"` }, error)}
  ${account ? '' : field({ name: 'password', label: 'First password', type: 'password', hint: '8 characters or more. Give it to the user, who can change it later.', attrs: html`required minlength="8" autocomplete="new-password"` }, error)}
  ${role === 'faculty' ? html`${select({ name: 'position', label: 'Position', options: POSITIONS, value: values.position, hint: 'A professor teaches courses. A TA assists the professor of a course.' }, error)}
  ${select({ name: 'unit', label: 'Faculty', options: units.map((u) => [u.id, u.name]), value: values.unit ?? (units.length === 1 ? units[0].id : '') }, error)}`
    : field({ name: 'department', label: 'Department', value: values.department, optional: true, hint: 'Up to 100 characters', attrs: html`maxlength="100"` }, error)}
  <div class="d-flex gap-2">
    <button class="btn btn-primary" type="submit">Save</button>
    <a class="btn btn-outline-secondary" href="${base}">Cancel</a>
  </div>
</form>`,
  };
};
