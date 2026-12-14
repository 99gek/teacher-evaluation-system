import { html } from '../html.js';
import { about, courses } from '../partials/faculty-list.js';
import result, { periodSelector } from '../partials/result.js';

// UC10, UC11: the report of a faculty member for the administrator, with print.
export default ({ faculty, period, periods, report }) => ({
  title: `Report: ${faculty.name}`,
  body: html`<div class="te-page-head">
  <div>
    <h1>Report: ${faculty.name}</h1>
    <p>${about(faculty)}</p>
    ${faculty.getCourses().length ? html`<p>${courses(faculty, true)}</p>` : ''}
    <p>${period ? `Period: ${period.name}` : 'There is no period yet.'}</p>
  </div>
  <div class="te-actions">
    ${periods.length ? periodSelector({ action: `/admin/reports/${faculty.id}`, periods, period }) : ''}
    <button class="btn btn-primary" type="button" data-print>Print</button>
  </div>
</div>
${result(report)}`,
});
