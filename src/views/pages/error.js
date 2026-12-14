import { html } from '../html.js';

// 403, 404 and 500 pages. They never show technical details (NFR-14).
export default ({ status, message }) => {
  const known = { 403: 'Not permitted', 404: 'Page not found' }[status];
  return {
    title: known ?? 'Error',
    narrow: true,
    body: html`<div class="te-page-head"><h1>${known ?? 'Something went wrong'}</h1></div>
<p class="te-secondary">${message}</p>
<a class="btn btn-primary" href="/">Go to the home page</a>`,
  };
};
