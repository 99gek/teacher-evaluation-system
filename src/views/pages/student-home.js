import { html } from '../html.js';
import facultyList from '../partials/faculty-list.js';

// UC8: the home page of a student: the open period and the faculty members to evaluate.
export default ({ period, faculty }) => ({
  title: 'Home',
  body: html`<div class="te-page-head"><div>
  <h1>Home</h1>
  <p>${period ? `The open period is ${period.name}. Evaluate each faculty member one time in this period.` : 'No period is open. You cannot evaluate now.'}</p>
</div></div>
${period ? html`<section>
  <h2>Faculty members</h2>
  ${facultyList({ faculty, period })}
</section>` : ''}`,
});
