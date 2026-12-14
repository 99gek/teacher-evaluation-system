import { html } from '../html.js';

// UC1: the first screen. Product name, what it does for whom, and the login form.
export default ({ csrf, email = '', error = null }) => ({
  title: 'Log in',
  body: html`<div class="te-login">
  <div class="te-card">
    <h1 class="mb-3">Log in</h1>
    <div class="te-bubbles te-bubbles-demo mb-3" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span class="is-filled">4</span><span>5</span></div>
    <p class="te-secondary mb-4">Students, professors and TAs evaluate each faculty member every semester. The system turns the answers into one fair score: 70% from students and 30% from faculty members.</p>
    ${error ? html`<div class="alert alert-danger te-flash" role="alert">${error}</div>` : ''}
    <form method="post" action="/login" novalidate>
      <input type="hidden" name="_csrf" value="${csrf}">
      <div class="mb-3">
        <label class="form-label" for="email">Email</label>
        <input class="form-control" id="email" name="email" type="email" value="${email}" autocomplete="username" aria-describedby="email-hint" required ${email ? '' : 'autofocus'}>
        <div class="form-text" id="email-hint">Student: your 9-digit ID and @ecu.edu.eg. Staff: your name and @ecu.edu.eg.</div>
      </div>
      <div class="mb-4">
        <label class="form-label" for="password">Password</label>
        <input class="form-control" id="password" name="password" type="password" autocomplete="current-password" required ${email ? 'autofocus' : ''}>
      </div>
      <button class="btn btn-primary w-100" type="submit">Log in</button>
    </form>
  </div>
</div>`,
});
