/// <reference path="../pb_data/types.d.ts" />
// BR-15: a course belongs to one faculty, has one professor who teaches it and any number of TAs who assist.
migrate((app) => {
  const closed = { listRule: null, viewRule: null, createRule: null, updateRule: null, deleteRule: null };
  const users = app.findCollectionByNameOrId('users');
  const units = app.findCollectionByNameOrId('faculty_units');
  const rel = (name, target, cascadeDelete = false) => ({ name, type: 'relation', required: true, maxSelect: 1, collectionId: target.id, cascadeDelete });

  const courses = new Collection({ type: 'base', name: 'courses', ...closed,
    fields: [({ type: 'text', name: 'code', required: true, max: 20 }), ({ type: 'text', name: 'name', required: true, max: 100 }),
      rel('faculty_unit_id', units), rel('professor_id', users)],
    indexes: ['CREATE UNIQUE INDEX idx_courses_code ON courses (code COLLATE NOCASE)'] });
  app.save(courses);

  // A deleted course takes its list of TAs with it. The accounts of the TAs stay.
  app.save(new Collection({ type: 'base', name: 'course_tas', ...closed,
    fields: [rel('course_id', courses, true), rel('ta_id', users)],
    indexes: ['CREATE UNIQUE INDEX idx_course_tas_once ON course_tas (course_id, ta_id)'] }));
}, (app) => {
  app.delete(app.findCollectionByNameOrId('course_tas'));
  app.delete(app.findCollectionByNameOrId('courses'));
});
