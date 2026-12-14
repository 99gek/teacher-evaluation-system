// Sample data of Appendix E and F (the test data). The sample names are not real persons.
// Demonstration password of each account: password123. Change it after the first login.
import { pathToFileURL } from 'node:url';

const PASSWORD = 'password123';
const QUESTIONS = ['The teacher explains the subject clearly.', 'The teacher starts and ends lectures on time.', 'The teacher answers questions well.',
  'The teacher treats students fairly.', 'The teacher gives useful feedback.'];

export async function seed(db) {
  const user = (name, email, role, department, active = true) =>
    db.create('users', { name, email, role, department, is_active: active, password: PASSWORD, passwordConfirm: PASSWORD, emailVisibility: false });
  // The migration makes the first faculty, Computer Science.
  const [{ id: cs }] = await db.list('faculty_units', '', {}, { limit: 1 });
  const faculty = (name, email, position, active = true) =>
    db.create('users', { name, email, role: 'faculty', position, faculty_unit_id: cs, is_active: active, password: PASSWORD, passwordConfirm: PASSWORD, emailVisibility: false });
  const u = {
    nadia: await user('Nadia Fathy', 'nadiafathy@ecu.edu.eg', 'admin', 'Quality Office'),
    omar: await user('Omar Hassan', '202400001@ecu.edu.eg', 'student', 'Computer Science'),
    salma: await user('Salma Nabil', '202400002@ecu.edu.eg', 'student', 'Computer Science'),
    youssef: await user('Youssef Magdy', '202400003@ecu.edu.eg', 'student', 'Mathematics', false),
    mona: await faculty('Mona Adel', 'monaadel@ecu.edu.eg', 'professor'),
    karim: await faculty('Karim Samy', 'karimsamy@ecu.edu.eg', 'ta'),
    hany: await faculty('Hany Lotfy', 'hanylotfy@ecu.edu.eg', 'professor', false),
  };
  const course = async (code, name, professor, tas) => {
    const id = db.newId();
    await db.batch([{ table: 'courses', values: { id, code, name, faculty_unit_id: cs, professor_id: professor } },
      ...tas.map((ta) => ({ table: 'course_tas', values: { course_id: id, ta_id: ta } }))]);
  };
  await course('CS202', 'Database Systems', u.mona, []);
  await course('SE301', 'Software Engineering', u.mona, [u.karim]);
  const q = [];
  for (const text of QUESTIONS) q.push(await db.create('questions', { text, is_active: true }));
  await db.create('questions', { text: 'The teacher uses the board well.', is_active: false });
  const spring = await db.create('periods', { name: '2026-Spring', is_open: false });
  const fall = await db.create('periods', { name: '2026-Fall', is_open: true });

  // In creation order, so that the newest comment is the last one.
  const evaluate = async (evaluator, faculty, period, scores, comment) => {
    const id = db.newId();
    await db.batch([
      { table: 'evaluations', values: { id, evaluator_id: evaluator, faculty_id: faculty, period_id: period } },
      ...scores.map((score, i) => ({ table: 'answers', values: { evaluation_id: id, question_id: q[i], score } })),
      ...(comment ? [{ table: 'comments', values: { evaluation_id: id, text: comment } }] : [])]);
  };
  await evaluate(u.omar, u.mona, spring, [4, 4, 3, 4, 4], 'Please share the slides before each lecture.');
  await evaluate(u.youssef, u.karim, spring, [3, 4, 4, 3, 4]);
  // 2026-Fall, Mona Adel: students 4.60 (46 ÷ 10), TA 3.20 (16 ÷ 5); weighted 4.18, simple 4.13 (TC31)
  await evaluate(u.omar, u.mona, fall, [5, 5, 4, 5, 4], 'Clear examples in each lecture.');
  await evaluate(u.karim, u.mona, fall, [3, 3, 3, 3, 4]);
  await new Promise((r) => setTimeout(r, 5));
  await evaluate(u.salma, u.mona, fall, [5, 4, 5, 5, 4], 'More practice problems before the exam will help.');
}

// npm run seed: loads the sample data into the database of .env (only into an empty database).
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { loadConfig } = await import('../src/config.js');
  const { Database } = await import('../src/core/Database.js');
  const config = loadConfig();
  const db = Database.getInstance(config.pbUrl);
  await db.connect(config.pbEmail, config.pbPassword);
  if ((await db.list('users', '', {}, { limit: 1 })).length) { console.log('The database has data. Nothing changed.'); process.exit(0); }
  await seed(db);
  console.log('Sample data loaded. Password of each account: password123');
}
