import { html } from '../html.js';

const FIELDS = [
  { name: 'current', label: 'Current password', autocomplete: 'current-password' },
  { name: 'next', label: 'New password', autocomplete: 'new-password', hint: '8 characters or more' },
  { name: 'again', label: 'New password again', autocomplete: 'new-password', hint: 'Type the same new password' },
];

// The password values are never sent back to the page.
const field = ({ name, label, autocomplete, hint }, error) => {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ');
  return html`<div class="mb-3">
  <label class="form-label" for="${name}">${label}</label>
  <input class="form-control ${error ? 'is-invalid' : ''}" id="${name}" name="${name}" type="password" autocomplete="${autocomplete}" required${describedBy ? html` aria-describedby="${describedBy}"` : ''}>
  ${error ? html`<div class="invalid-feedback" id="${name}-error">${error}</div>` : ''}
  ${hint ? html`<div class="form-text" id="${name}-hint">${hint}</div>` : ''}
</div>`;
};

// UC3: the current password one time and the new password two times (REQ-5, REQ-6).
export default ({ csrf, user, errors = {} }) => ({
  title: 'Change password',
  narrow: true,
  body: html`<div class="te-page-head"><div><h1>Change password</h1></div></div>
<div class="te-card">
  <form method="post" action="/password" novalidate>
    <input type="hidden" name="_csrf" value="${csrf}">
    ${FIELDS.map((f) => field(f, errors[f.name]))}
    <div class="d-flex gap-2 mt-4">
      <button class="btn btn-primary" type="submit">Save</button>
      <a class="btn btn-outline-secondary" href="${user.dashboardRoute()}">Cancel</a>
    </div>
  </form>
</div>`,
});
