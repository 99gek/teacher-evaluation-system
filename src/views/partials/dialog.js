import { html } from '../html.js';

// A delete confirmation. The server shows the list page again with this dialog open, so no script is needed.
// cancel: the list address; action: the address of the POST form.
export const dialog = ({ title, text, cancel, action, csrf, button }) => html`<div class="te-dialog-backdrop"></div>
<div class="te-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
  <div class="te-dialog-box">
    <h2 id="dialog-title">${title}</h2>
    <p class="te-secondary">${text}</p>
    <div class="te-actions">
      <a class="btn btn-outline-secondary" href="${cancel}" autofocus>Cancel</a>
      <form method="post" action="${action}">
        <input type="hidden" name="_csrf" value="${csrf}">
        <button class="btn btn-danger" type="submit">${button}</button>
      </form>
    </div>
  </div>
</div>`;
