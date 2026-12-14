import { html } from '../html.js';

// The status text of a table row: on (green mark) or off.
export const status = (on, onText = 'Active', offText = 'Inactive') =>
  (on ? html`<span class="te-status is-on">${onText}</span>` : html`<span class="te-status">${offText}</span>`);
