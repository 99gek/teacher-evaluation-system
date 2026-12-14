/// <reference path="../pb_data/types.d.ts" />
// BR-11: only one period can be open. The database refuses a second open period, also when two requests come at the same time.
migrate((app) => {
  const periods = app.findCollectionByNameOrId('periods');
  periods.addIndex('idx_periods_one_open', true, 'is_open', 'is_open = 1');
  app.save(periods);
}, (app) => {
  const periods = app.findCollectionByNameOrId('periods');
  periods.removeIndex('idx_periods_one_open');
  app.save(periods);
});
