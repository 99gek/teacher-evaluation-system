/// <reference path="../pb_data/types.d.ts" />
// Database tables of SRS Section 6.2. All API rules are null: only the server (superuser) can read or write (NFR-15).
migrate((app) => {
  const closed = { listRule: null, viewRule: null, createRule: null, updateRule: null, deleteRule: null };

  const users = app.findCollectionByNameOrId('users');
  Object.assign(users, closed);
  users.fields.removeByName('avatar');
  users.fields.removeByName('updated');
  users.fields.getByName('created').name = 'created_at';
  const name = users.fields.getByName('name');
  name.required = true; name.max = 100;
  users.fields.add(new SelectField({ name: 'role', required: true, maxSelect: 1, values: ['admin', 'student', 'faculty'] }));
  users.fields.add(new TextField({ name: 'department', max: 100 }));
  users.fields.add(new BoolField({ name: 'is_active' }));
  app.save(users);

  const save = (def) => { const c = new Collection({ type: 'base', ...closed, ...def }); app.save(c); return c; };
  const rel = (name, target) => ({ name, type: 'relation', required: true, maxSelect: 1, collectionId: target.id, cascadeDelete: false });

  const periods = save({ name: 'periods', fields: [
    ({ type: 'text', name: 'name', required: true, max: 20 }),
    ({ type: 'bool', name: 'is_open' })],
    indexes: ['CREATE UNIQUE INDEX idx_periods_name ON periods (name)'] });

  const questions = save({ name: 'questions', fields: [
    ({ type: 'text', name: 'text', required: true, max: 255 }),
    ({ type: 'bool', name: 'is_active' })] });

  const evaluations = save({ name: 'evaluations', fields: [
    rel('evaluator_id', users), rel('faculty_id', users), rel('period_id', periods),
    ({ type: 'autodate', name: 'submitted_at', onCreate: true, onUpdate: false })],
    indexes: ['CREATE UNIQUE INDEX idx_evaluations_once ON evaluations (evaluator_id, faculty_id, period_id)'] });

  save({ name: 'answers', fields: [
    rel('evaluation_id', evaluations), rel('question_id', questions),
    ({ type: 'number', name: 'score', required: true, min: 1, max: 5, onlyInt: true })],
    indexes: ['CREATE UNIQUE INDEX idx_answers_once ON answers (evaluation_id, question_id)'] });

  save({ name: 'comments', fields: [
    rel('evaluation_id', evaluations),
    ({ type: 'text', name: 'text', required: true, max: 1000 })],
    indexes: ['CREATE UNIQUE INDEX idx_comments_once ON comments (evaluation_id)'] });

  save({ name: 'notifications', fields: [
    rel('user_id', users), rel('period_id', periods),
    ({ type: 'text', name: 'message', required: true, max: 255 }),
    ({ type: 'bool', name: 'is_read' }),
    ({ type: 'autodate', name: 'created_at', onCreate: true, onUpdate: false })],
    indexes: ['CREATE UNIQUE INDEX idx_notifications_once ON notifications (user_id, period_id)'] });

  // An evaluation, its answers and its comment are saved in one batch: all or nothing (REQ-38, NFR-5).
  const settings = app.settings();
  settings.batch.enabled = true;
  settings.batch.maxRequests = 100;
  app.save(settings);
}, (app) => {
  for (const name of ['notifications', 'comments', 'answers', 'evaluations', 'questions', 'periods']) {
    app.delete(app.findCollectionByNameOrId(name));
  }
});
