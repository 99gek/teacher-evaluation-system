import { html } from '../html.js';
import result, { periodSelector } from '../partials/result.js';
import facultyList, { about, courses } from '../partials/faculty-list.js';

// UC12, UC13: the home page of a faculty member: notifications, own result and co-teachers to evaluate.
export default ({ notes, period, periods, report, open, faculty, user }) => ({
  title: 'Home',
  body: html`${notes.map((n) => html`<div class="alert alert-info te-flash" role="status">${n.message}</div>`)}
<div class="te-page-head">
  <div>
    <h1>${period ? `Your result for ${period.name}` : 'There is no period yet'}</h1>
    <p>${about(user)}</p>
    ${user.getCourses().length ? html`<p>${courses(user, true)}</p>` : ''}
  </div>
  ${periods.length ? periodSelector({ action: '/faculty', periods, period }) : ''}
</div>
${result(report)}
<section class="te-section">
  <h2>Co-teachers</h2>
  ${facultyList({ faculty, period: open })}
</section>`,
});
