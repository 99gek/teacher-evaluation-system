// Data classes (class diagram in Appendix B.4). The password is never kept in an object.
export class User {
  constructor({ id, name, email, department = '', active = true }) {
    if (new.target === User) throw new TypeError('User is abstract');
    Object.assign(this, { id, name, email, department, active });
  }
  getRole() { throw new Error('abstract'); }
  dashboardRoute() { throw new Error('abstract'); }
  isActive() { return this.active; }
  setActive(active) { this.active = active; }
  static from(record) {
    const { faculty_unit_id: unit, courses_via_professor_id: teaches = [], course_tas_via_ta_id: assists = [] } = record.expand ?? {};
    const courses = [...teaches, ...assists.map((l) => l.expand.course_id)].map((c) => new Course({ id: c.id, code: c.code, name: c.name }));
    return User.make(record.role, record.position, { id: record.id, name: record.name, email: record.email, department: record.department ?? '', active: record.is_active,
      unit: unit && new FacultyUnit({ id: unit.id, name: unit.name }), courses: courses.sort((a, b) => a.code.localeCompare(b.code)) });
  }
  // The role gives the class of the user, and for a faculty member the position gives it.
  static make(role, position, values) {
    const Type = { admin: Admin, student: Student, professor: Professor, ta: TA }[role === 'faculty' ? position : role];
    return new Type(values);
  }
}
export class Admin extends User { getRole() { return 'admin'; } dashboardRoute() { return '/admin'; } }
export class Student extends User { getRole() { return 'student'; } dashboardRoute() { return '/student'; } }
// A faculty member is a professor or a TA and belongs to one faculty of the university (BR-13).
export class Faculty extends User {
  constructor({ unit = null, courses = [], ...user }) {
    if (new.target === Faculty) throw new TypeError('Faculty is abstract');
    super(user);
    Object.assign(this, { unit, courses });
  }
  getRole() { return 'faculty'; }
  dashboardRoute() { return '/faculty'; }
  getPosition() { throw new Error('abstract'); }
  getUnit() { return this.unit; }
  getCourses() { return this.courses; }
}
// A professor teaches courses. A TA (teaching assistant) assists the professor of a course (BR-15).
export class Professor extends Faculty { get position() { return 'professor'; } getPosition() { return 'Professor'; } }
export class TA extends Faculty { get position() { return 'ta'; } getPosition() { return 'TA'; } }

// professor: the Professor who teaches the course. tas: the TAs who assist, zero or more.
export class Course {
  constructor({ id, code, name, unit = null, professor = null, tas = [] }) { Object.assign(this, { id, code, name, unit, professor, tas }); }
  getTitle() { return `${this.code} ${this.name}`; }
  getProfessor() { return this.professor; }
  getTas() { return this.tas; }
}

// A faculty of the university, for example Computer Science. The class Faculty is a faculty member.
export class FacultyUnit {
  constructor({ id, name }) { Object.assign(this, { id, name }); }
  setName(name) { this.name = name; }
}

export class Period {
  constructor({ id, name, open = false }) { Object.assign(this, { id, name, open }); }
  isOpen() { return this.open; }
  setOpen(open) { this.open = open; }
}
export class Question {
  constructor({ id, text, active = true }) { Object.assign(this, { id, text, active }); }
  isActive() { return this.active; }
  setText(text) { this.text = text; }
  setActive(active) { this.active = active; }
}
export class Answer {
  constructor({ id, question, score }) { Object.assign(this, { id, question, score }); }
  getScore() { return this.score; }
}
export class Comment {
  constructor({ id, text }) { Object.assign(this, { id, text }); }
  getText() { return this.text; }
}
// evaluator, faculty, period: objects or ids; role: the role of the evaluator (gives the evaluator group).
export class Evaluation {
  constructor({ id, evaluator = null, faculty = null, period = null, role, submittedAt = null, answers = [], comment = null }) {
    Object.assign(this, { id, evaluator, faculty, period, role, submittedAt, answers, comment });
  }
  getAnswers() { return this.answers; }
  getComment() { return this.comment; }
  getRole() { return this.role; }
}
export class Notification {
  constructor({ id, user = null, period = null, message, read = false, createdAt = null }) { Object.assign(this, { id, user, period, message, read, createdAt }); }
  markRead() { this.read = true; }
}
// groupAverages: Map role -> { average: number|null, count }, in the order student, faculty.
// questionAverages: [{ question, average }]. comments: Comment[], newest first.
export class Report {
  constructor({ faculty, period, overallScore, method, responses, groupAverages, questionAverages, comments }) {
    Object.assign(this, { faculty, period, overallScore, method, responses, groupAverages, questionAverages, comments });
  }
  getScore() { return this.overallScore; }
}
// The administrator does not evaluate (BR-14).
export const GROUPS = [['student', 'Students'], ['faculty', 'Faculty members']];
