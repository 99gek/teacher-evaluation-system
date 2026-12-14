import { html } from './html.js';

const ADMIN = [['/admin/students', 'Students'], ['/admin/faculty', 'Faculty members'], ['/admin/faculties', 'Faculties'], ['/admin/courses', 'Courses'], ['/admin/questions', 'Questions'], ['/admin/periods', 'Periods']];
// A faculty member sees the position: Professor or TA.
const roleOf = (user) => ({ admin: 'Administrator', student: 'Student' })[user.getRole()] ?? user.getPosition();

// The same layout on each page (SRS 3.1): navigation bar with the name and role of the user,
// Home, Change password and Log out; the pages of the administrator in a second bar; messages at the top of the content.
const current = (href, path) => (href === path ? html` aria-current="page"` : '');

export default function layout({ title, body, narrow = false }, { user, csrf, flash, currentPath = '' }) {
  return html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Teacher Evaluation</title>
<script src="/js/theme.js"></script>
<link rel="stylesheet" href="/assets/bootstrap/css/bootstrap.min.css">
<link rel="stylesheet" href="/css/app.css">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-180.png">
</head>
<body>
<a class="visually-hidden-focusable" href="#main">Skip to content</a>
<nav class="navbar navbar-expand-md te-nav" aria-label="Main">
  <div class="container te-container">
    <a class="navbar-brand te-brand" href="/"><img src="/favicon.svg" width="28" height="28" alt="">Teacher Evaluation</a>
    <button class="te-theme ms-auto ms-md-2 me-2 me-md-0 order-md-last" type="button" data-theme-toggle aria-label="Dark mode" aria-pressed="false" title="Light or dark mode" hidden>
      <svg class="is-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
      <svg class="is-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
    </button>
    ${user ? html`
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav" aria-controls="nav" aria-expanded="false" aria-label="Menu">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="nav">
      <ul class="navbar-nav me-auto">
        <li class="nav-item"><a class="nav-link" href="${user.dashboardRoute()}"${current(user.dashboardRoute(), currentPath)}>Home</a></li>
        <li class="nav-item"><a class="nav-link" href="/password"${current('/password', currentPath)}>Change password</a></li>
      </ul>
      <div class="te-user">
        <span><span class="te-user-name">${user.name}</span> <span class="te-muted">${roleOf(user)}</span></span>
        <form method="post" action="/logout">
          <input type="hidden" name="_csrf" value="${csrf}">
          <button class="btn btn-sm btn-outline-secondary" type="submit">Log out</button>
        </form>
      </div>
    </div>` : html`<a class="te-guest" href="${currentPath === '/login' ? '/' : '/login'}">${currentPath === '/login' ? 'Home' : 'Log in'}</a>`}
  </div>
</nav>
${user?.getRole() === 'admin' ? html`<nav class="te-tabs d-print-none" aria-label="Administration"><div class="container te-container">
  ${ADMIN.map(([href, name]) => html`<a href="${href}"${currentPath.startsWith(href) ? html` aria-current="page"` : ''}>${name}</a>`)}
</div></nav>` : ''}
<main id="main" class="container te-container ${narrow ? 'te-narrow' : ''}">
  ${flash ? html`<div class="alert alert-${flash.type} te-flash" role="${flash.type === 'danger' ? 'alert' : 'status'}">${flash.message}</div>` : ''}
  ${body}
</main>
<script src="/assets/bootstrap/js/bootstrap.bundle.min.js"></script>
<script src="/js/app.js"></script>
</body>
</html>`;
}
