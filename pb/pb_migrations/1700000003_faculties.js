/// <reference path="../pb_data/types.d.ts" />
// BR-13: a faculty member is a professor or a TA and belongs to one faculty. The table faculty_units has the faculties.
// The first faculty is Computer Science. Faculty members from before this change get it, with the position professor.
migrate((app) => {
  const units = new Collection({ type: 'base', name: 'faculty_units',
    listRule: null, viewRule: null, createRule: null, updateRule: null, deleteRule: null,
    fields: [({ type: 'text', name: 'name', required: true, max: 100 })],
    indexes: ['CREATE UNIQUE INDEX idx_faculty_units_name ON faculty_units (name COLLATE NOCASE)'] });
  app.save(units);
  const first = new Record(units, { name: 'Computer Science' });
  app.save(first);

  const users = app.findCollectionByNameOrId('users');
  users.fields.add(new SelectField({ name: 'position', maxSelect: 1, values: ['professor', 'ta'] }));
  users.fields.add(new RelationField({ name: 'faculty_unit_id', maxSelect: 1, collectionId: units.id, cascadeDelete: false }));
  app.save(users);
  app.db().newQuery("UPDATE users SET position = 'professor', faculty_unit_id = {:id}, department = '' WHERE role = 'faculty'").bind({ id: first.id }).execute();
}, (app) => {
  const users = app.findCollectionByNameOrId('users');
  users.fields.removeByName('faculty_unit_id');
  users.fields.removeByName('position');
  app.save(users);
  app.delete(app.findCollectionByNameOrId('faculty_units'));
});
