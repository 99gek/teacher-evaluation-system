import { html } from '../html.js';

const describe = (name, hint, invalid) => {
  const ids = [hint && `${name}-hint`, invalid && `${name}-error`].filter(Boolean).join(' ');
  return ids ? html` aria-describedby="${ids}"` : '';
};
const below = (name, hint, invalid, error) => html`${invalid ? html`<div class="invalid-feedback d-block" id="${name}-error">${error.message}</div>` : ''}
  ${hint ? html`<div class="form-text" id="${name}-hint">${hint}</div>` : ''}`;

// One field with its label, hint and error. attrs: extra attributes of the input (safe html).
export function field({ name, label, type = 'text', value = '', hint = '', optional = false, attrs = '' }, error) {
  const invalid = error?.field === name;
  return html`<div class="mb-3">
  <label class="form-label" for="${name}">${label}${optional ? html` <span class="te-req">(optional)</span>` : ''}</label>
  <input class="form-control${invalid ? ' is-invalid' : ''}" type="${type}" id="${name}" name="${name}" value="${value}" ${attrs}${describe(name, hint, invalid)}>
  ${below(name, hint, invalid, error)}
</div>`;
}

// One list to select from. options: [value, text] pairs.
export function select({ name, label, options, value, hint = '' }, error) {
  const invalid = error?.field === name;
  return html`<div class="mb-3">
  <label class="form-label" for="${name}">${label}</label>
  <select class="form-select${invalid ? ' is-invalid' : ''}" id="${name}" name="${name}" required${describe(name, hint, invalid)}>
    <option value="">Select</option>
    ${options.map(([v, text]) => html`<option value="${v}"${v === value ? ' selected' : ''}>${text}</option>`)}
  </select>
  ${below(name, hint, invalid, error)}
</div>`;
}

// Checkboxes: zero or more can be selected. values: the selected ones. empty: the text without options.
export function checks({ name, label, options, values, hint = '', empty }, error) {
  const invalid = error?.field === name;
  return html`<fieldset class="mb-4"${describe(name, hint, invalid)}>
  <legend class="form-label">${label} <span class="te-req">(optional)</span></legend>
  ${options.length ? options.map(([v, text]) => html`<div class="form-check"><input class="form-check-input" type="checkbox" id="${name}-${v}" name="${name}" value="${v}"${values.includes(v) ? ' checked' : ''}><label class="form-check-label" for="${name}-${v}">${text}</label></div>`) : html`<p class="te-muted mb-1">${empty}</p>`}
  ${below(name, hint, invalid, error)}
</fieldset>`;
}
