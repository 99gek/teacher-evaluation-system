import { html } from '../html.js';
import { about, courses } from '../partials/faculty-list.js';

const SCALE = [1, 2, 3, 4, 5];

// One question as a row of answer-sheet bubbles. The browser asks for an answer to each question (required);
// the server checks it again (BR-04).
function question(q, i, selected, invalid) {
  const name = `score_${q.id}`;
  return html`<fieldset class="te-question${invalid ? ' is-invalid' : ''}"${invalid ? html` aria-describedby="${name}-error"` : ''}>
  <legend><span class="te-question-no">${i + 1}</span>${q.text}</legend>
  <div class="te-bubbles">${SCALE.map((n) => html`
    <input type="radio" id="${name}_${n}" name="${name}" value="${n}"${n === 1 ? ' required' : ''}${selected === String(n) ? ' checked' : ''}><label for="${name}_${n}">${n}</label>`)}
  </div>
  ${invalid ? html`<div class="invalid-feedback d-block" id="${name}-error">Select a score for this question.</div>` : ''}
</fieldset>`;
}

// UC9: only students can add a comment (BR-05). The faculty member never sees the name of the student (BR-12).
function comment(value, error) {
  return html`<div class="mt-4">
  <label class="form-label" for="comment">Comment <span class="te-req">(optional)</span></label>
  <textarea class="form-control${error ? ' is-invalid' : ''}" id="comment" name="comment" rows="4" maxlength="1000" aria-describedby="comment-hint${error ? ' comment-error' : ''}">${value}</textarea>
  ${error ? html`<div class="invalid-feedback d-block" id="comment-error">${error}</div>` : ''}
  <div class="form-text" id="comment-hint">Maximum 1,000 characters. The faculty member cannot see your name.</div>
</div>`;
}

function form({ csrf, period, faculty, back, canComment, questions, error, scores = {}, comment: text = '' }) {
  // A comment error from a user without the comment field (BR-05) shows at the top.
  const field = canComment || error?.field !== 'comment' ? error?.field : null;
  return html`<form class="te-card" method="post" action="/evaluate/${faculty.id}">
  <input type="hidden" name="_csrf" value="${csrf}">
  <input type="hidden" name="period" value="${period.id}">
  ${error && field !== 'comment' ? html`<div class="alert alert-danger te-flash" role="alert">${error.message}</div>` : ''}
  <p class="te-scale-key mb-4">1 = strongly disagree, 5 = strongly agree</p>
  ${questions.map((q, i) => question(q, i, scores[q.id], field === 'scores' && !/^[1-5]$/.test(String(scores[q.id] ?? ''))))}
  ${canComment ? comment(text, field === 'comment' ? error.message : null) : ''}
  <div class="d-flex flex-wrap gap-2 mt-4">
    <button class="btn btn-primary" type="submit">Submit</button>
    <a class="btn btn-outline-secondary" href="${back}">Cancel</a>
  </div>
</form>`;
}

// UC8: the evaluation form. blocked: the message of the rule that stops the evaluation (no period,
// no question, not allowed); then the page shows it instead of the form.
export default (data) => ({
  title: `Evaluate ${data.faculty.name}`,
  narrow: true,
  body: html`<div class="te-page-head"><div>
  <h1>Evaluate ${data.faculty.name}</h1>
  <p>${about(data.faculty)}</p>
  ${data.faculty.getCourses().length ? html`<p>${courses(data.faculty, true)}</p>` : ''}
  ${data.period ? html`<p>Period: ${data.period.name}</p>` : ''}
</div></div>
${data.blocked
    ? html`<div class="alert alert-danger te-flash" role="alert">${data.blocked}</div>
<a class="btn btn-outline-secondary" href="${data.back}">Back</a>`
    : form(data)}`,
});
