import { html } from '../html.js';
import { field, select, checks } from '../partials/fields.js';

const LIST = '/admin/courses';
const person = (m) => [m.id, `${m.name}${m.isActive() ? '' : ' (inactive)'}`];

// UC16: add or edit a course. course is null for a new course.
export default ({ course, values, options: { units, professors, tas }, error, csrf }) => {
  const title = course ? 'Edit course' : 'Add course';
  return {
    title,
    narrow: true,
    body: html`<div class="te-page-head"><h1>${title}</h1></div>
${error ? html`<div class="alert alert-danger te-flash" role="alert">The system did not save the course. Correct the field with the error.</div>` : ''}
<form class="te-card" method="post" action="${course ? `${LIST}/${course.id}` : LIST}">
  <input type="hidden" name="_csrf" value="${csrf}">
  ${field({ name: 'code', label: 'Code', value: values.code, hint: '1 to 20 characters. Example: SE301.', attrs: html`required maxlength="20" autocomplete="off"` }, error)}
  ${field({ name: 'name', label: 'Name', value: values.name, hint: '1 to 100 characters', attrs: html`required maxlength="100" autocomplete="off"` }, error)}
  ${select({ name: 'unit', label: 'Faculty', options: units.map((u) => [u.id, u.name]), value: values.unit ?? (units.length === 1 ? units[0].id : '') }, error)}
  ${select({ name: 'professor', label: 'Professor', options: professors.map(person), value: values.professor, hint: professors.length ? 'The professor teaches the course.' : 'There are no active professors. Add one in Faculty members.' }, error)}
  ${checks({ name: 'tas', label: 'TAs', options: tas.map(person), values: values.tas, hint: 'A TA assists the professor. Select zero or more.', empty: 'There are no active TAs.' }, error)}
  <div class="d-flex gap-2">
    <button class="btn btn-primary" type="submit">Save</button>
    <a class="btn btn-outline-secondary" href="${LIST}">Cancel</a>
  </div>
</form>`,
  };
};
