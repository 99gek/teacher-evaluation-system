import express from 'express';
import { ClientResponseError } from 'pocketbase';
import { fileURLToPath } from 'node:url';
import { Session } from './core/Session.js';
import { View } from './core/View.js';
import { Forbidden, NotFound } from './core/errors.js';
import { LoginRequired } from './controllers/Controller.js';
import { UserRepository } from './repositories/UserRepository.js';
import { QuestionRepository } from './repositories/QuestionRepository.js';
import { PeriodRepository } from './repositories/PeriodRepository.js';
import { FacultyUnitRepository } from './repositories/FacultyUnitRepository.js';
import { CourseRepository } from './repositories/CourseRepository.js';
import { EvaluationRepository } from './repositories/EvaluationRepository.js';
import { NotificationRepository } from './repositories/NotificationRepository.js';
import { AccountService } from './services/AccountService.js';
import { QuestionService } from './services/QuestionService.js';
import { PeriodService } from './services/PeriodService.js';
import { FacultyUnitService } from './services/FacultyUnitService.js';
import { CourseService } from './services/CourseService.js';
import { EvaluationService } from './services/EvaluationService.js';
import { NotificationService } from './services/NotificationService.js';
import { ReportGenerator } from './reports/ReportGenerator.js';
import { NotificationObserver } from './reports/NotificationObserver.js';
import { ScoringStrategyFactory } from './reports/scoring.js';
import { AuthController } from './controllers/AuthController.js';
import { AccountController } from './controllers/AccountController.js';
import { QuestionController } from './controllers/QuestionController.js';
import { PeriodController } from './controllers/PeriodController.js';
import { FacultyUnitController } from './controllers/FacultyUnitController.js';
import { CourseController } from './controllers/CourseController.js';
import { EvaluationController } from './controllers/EvaluationController.js';
import { ReportController } from './controllers/ReportController.js';
import { DashboardController } from './controllers/DashboardController.js';

const dir = (p) => fileURLToPath(new URL(p, import.meta.url));

// Composition root: makes each object one time and connects the routes to the controllers (MVC, Appendix D.2).
export function createApp({ db, scoring = 'weighted', secureCookie = false }) {
  const users = new UserRepository(db);
  const unitRepo = new FacultyUnitRepository(db);
  const courseRepo = new CourseRepository(db);
  const questionRepo = new QuestionRepository(db);
  const periodRepo = new PeriodRepository(db);
  const evaluationRepo = new EvaluationRepository(db);
  const notificationRepo = new NotificationRepository(db);

  const accounts = new AccountService(users, unitRepo);
  const units = new FacultyUnitService(unitRepo);
  const courses = new CourseService(courseRepo, unitRepo, users);
  const questions = new QuestionService(questionRepo);
  const periods = new PeriodService(periodRepo);
  const evaluations = new EvaluationService(evaluationRepo, questionRepo, periodRepo, users);
  const notifications = new NotificationService(notificationRepo);
  const reports = new ReportGenerator(ScoringStrategyFactory.create(scoring), evaluationRepo);
  reports.attach(new NotificationObserver(notifications));

  const view = new View();
  const session = new Session({ secure: secureCookie });
  const c = {
    auth: new AuthController(view, accounts, session),
    account: new AccountController(view, accounts, units),
    unit: new FacultyUnitController(view, units),
    course: new CourseController(view, courses),
    question: new QuestionController(view, questions),
    period: new PeriodController(view, periods),
    evaluation: new EvaluationController(view, evaluations),
    report: new ReportController(view, reports, periods, accounts),
    dashboard: new DashboardController(view, { reports, periods, notifications, accounts, evaluations, courses }),
  };

  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set({
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin',
    });
    next();
  });
  app.use('/assets/bootstrap', express.static(dir('../node_modules/bootstrap/dist'), { maxAge: '7d' }));
  app.use('/fonts', express.static(dir('../node_modules/@fontsource/ibm-plex-sans/files'), { maxAge: '30d' }));
  app.use('/fonts', express.static(dir('../node_modules/@fontsource/ibm-plex-mono/files'), { maxAge: '30d' }));
  app.use(express.static(dir('../public'), { maxAge: '1h' }));
  app.use(express.urlencoded({ extended: false, limit: '64kb' }));
  app.use(session.middleware());
  // After logout, the Back button must not show an old page.
  app.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

  // The user of the session, read again at each request: a deactivated user loses access at once (BR-10).
  app.use(async (req, res, next) => {
    if (req.session.userId) {
      const user = await users.find(req.session.userId);
      if (user?.isActive()) req.user = user; else session.destroy(req, res);
    }
    res.locals.user = req.user ?? null;
    res.locals.csrf = req.session.csrf;
    res.locals.currentPath = req.path;
    res.locals.weighted = scoring === 'weighted';
    res.locals.flash = req.session.flash ?? null;
    delete req.session.flash;
    next();
  });

  // Each handler is async; Express 5 sends a rejected promise to the error handler.
  const h = (ctrl, method, extra = {}) => (req, res) => { Object.assign(req, extra); return ctrl[method](req, res); };
  const r = express.Router();
  const home = (req, res) => res.redirect(req.user ? req.user.dashboardRoute() : '/login');
  r.get('/', h(c.dashboard, 'show'));
  // The evaluation form needs a faculty member: without one, go to the home page (REQ-7).
  r.get('/evaluate', home);
  r.get('/login', h(c.auth, 'showLogin'));
  r.post('/login', h(c.auth, 'login'));
  r.post('/logout', h(c.auth, 'logout'));
  r.get('/password', h(c.auth, 'showPassword'));
  r.post('/password', h(c.auth, 'changePassword'));

  r.get('/admin', h(c.dashboard, 'show'));
  r.get('/faculty', h(c.dashboard, 'show'));
  r.get('/student', h(c.evaluation, 'list'));
  r.get('/evaluate/:id', h(c.evaluation, 'showForm'));
  r.post('/evaluate/:id', h(c.evaluation, 'submit'));

  // req.accountRole and req.base tell AccountController which list it serves.
  for (const [seg, role] of [['students', 'student'], ['faculty', 'faculty']]) {
    const base = `/admin/${seg}`, x = { accountRole: role, base };
    r.get(base, h(c.account, 'list', x));
    r.get(`${base}/new`, h(c.account, 'showForm', x));
    r.post(base, h(c.account, 'save', x));
    r.get(`${base}/:id/edit`, h(c.account, 'showForm', x));
    r.post(`${base}/:id`, h(c.account, 'save', x));
    r.get(`${base}/:id/delete`, h(c.account, 'confirmDelete', x));
    r.post(`${base}/:id/delete`, h(c.account, 'delete', x));
    r.post(`${base}/:id/activate`, h(c.account, 'activate', x));
  }
  r.get('/admin/faculties', h(c.unit, 'list'));
  r.post('/admin/faculties', h(c.unit, 'save'));
  r.get('/admin/faculties/:id/edit', h(c.unit, 'list'));
  r.post('/admin/faculties/:id', h(c.unit, 'save'));
  r.get('/admin/courses', h(c.course, 'list'));
  r.post('/admin/courses', h(c.course, 'save'));
  r.get('/admin/courses/new', h(c.course, 'showForm'));
  r.get('/admin/courses/:id/edit', h(c.course, 'showForm'));
  r.post('/admin/courses/:id', h(c.course, 'save'));
  r.get('/admin/courses/:id/delete', h(c.course, 'confirmDelete'));
  r.post('/admin/courses/:id/delete', h(c.course, 'delete'));
  r.get('/admin/questions', h(c.question, 'list'));
  r.post('/admin/questions', h(c.question, 'add'));
  r.get('/admin/questions/:id/edit', h(c.question, 'list'));
  r.post('/admin/questions/:id', h(c.question, 'edit'));
  r.post('/admin/questions/:id/active', h(c.question, 'setActive'));
  r.get('/admin/questions/:id/delete', h(c.question, 'confirmDelete'));
  r.post('/admin/questions/:id/delete', h(c.question, 'delete'));
  r.get('/admin/periods', h(c.period, 'list'));
  r.post('/admin/periods', h(c.period, 'add'));
  r.post('/admin/periods/:id/open', h(c.period, 'open'));
  r.post('/admin/periods/:id/close', h(c.period, 'close'));
  r.get('/admin/reports/:id', h(c.report, 'show'));
  app.use(r);

  app.use((req, res, next) => next(new NotFound()));
  // eslint-disable-next-line no-unused-vars
  app.use(async (err, req, res, next) => {
    if (err instanceof LoginRequired) return res.redirect(303, '/login');
    // Only an error of the body parser is a bad form. An error of PocketBase also has a status, but it is our error.
    const status = err instanceof Forbidden ? 403 : err instanceof NotFound ? 404 : !(err instanceof ClientResponseError) && err.status >= 400 && err.status < 500 ? 400 : 500;
    if (status === 500) console.error(err);
    const message = status === 400 ? 'The system could not read the form. Open the page again.' : status === 500 ? 'The system could not complete the action. Try again later.' : err.message;
    res.locals.user = req.user ?? null;
    res.locals.flash = null;
    res.status(status).type('html').send(await view.render('error', { ...res.locals, status, message }));
  });
  return app;
}
