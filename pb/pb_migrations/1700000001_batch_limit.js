/// <reference path="../pb_data/types.d.ts" />
// One evaluation is one batch: 1 evaluation, 1 answer for each active question and an optional comment (REQ-38).
// The SRS sets no maximum on the number of questions, so the batch limit must be far above any real form.
migrate((app) => {
  const settings = app.settings();
  settings.batch.maxRequests = 1000;
  app.save(settings);
}, (app) => {
  const settings = app.settings();
  settings.batch.maxRequests = 100;
  app.save(settings);
});
