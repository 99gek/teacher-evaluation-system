import { RuleError, NotFound } from '../core/errors.js';
import { User } from '../models/index.js';

const POSITIONS = ['professor', 'ta'];
// BR-09: the email shows the type of user. The administrator, professors and TAs are staff.
const EMAIL = {
  student: { rule: /^\d{9}@ecu\.edu\.eg$/, message: 'A student email is the 9-digit student ID and @ecu.edu.eg.' },
  faculty: { rule: /^[a-z][a-z0-9]*([.-][a-z0-9]+)*@ecu\.edu\.eg$/, message: 'A staff email is a name and @ecu.edu.eg. The name starts with a letter and has only letters, numbers, dots and hyphens.' },
};
// PocketBase keeps passwords as bcrypt hashes, which use 71 bytes at most.
const MAX_PASSWORD_BYTES = 71;
const tooLong = (password) => Buffer.byteLength(password) > MAX_PASSWORD_BYTES;

// Login, password change and the student and faculty accounts (UC1, UC3, UC4, UC5).
export class AccountService {
  constructor(users, units) { Object.assign(this, { users, units }); }

  // REQ-2, BR-10: the same message for an unknown email, a wrong password and an inactive account.
  async login(email, password) {
    const user = await this.users.checkPassword(String(email ?? '').trim().toLowerCase(), String(password ?? ''));
    if (!user?.isActive()) throw new RuleError('Invalid email or password.');
    return user;
  }

  async changePassword(user, current, next, again) {
    [current, next, again] = [current, next, again].map((v) => String(v ?? ''));
    if (!(await this.users.checkPassword(user.email, current))) throw new RuleError('The current password is not correct.', 'current');
    this.#checkNew(next, again);
    await this.users.savePassword(user, next);
  }

  list(role) { return this.users.findByRole(role); }
  count(role, position) { return this.users.countActive(role, position); }
  // BR-10: an account with evaluations or with a course stays in the system.
  async isUsed(user) { return (user.getRole() === 'faculty' && user.getCourses().length > 0) || this.users.hasEvaluations(user); }

  async find(role, id) {
    const user = await this.users.find(id);
    if (!user || user.getRole() !== role) throw new NotFound();
    return user;
  }

  // form: name, email and department of a student; name, email, position and unit (the id of the faculty) of a faculty member.
  async add(role, form, password) {
    const values = await this.#checkValues(role, form);
    password = String(password ?? '');
    if ([...password].length < 8) throw new RuleError('The first password must have 8 characters or more.', 'password');
    if (tooLong(password)) throw new RuleError(`The first password can have ${MAX_PASSWORD_BYTES} characters or fewer.`, 'password');
    return this.#saving(() => this.users.create(User.make(role, values.position, { ...values, active: true }), password));
  }

  async update(user, form) {
    const role = user.getRole();
    const values = await this.#checkValues(role, form, user.id);
    // BR-15: only a professor teaches a course and only a TA assists, so the position stays while the person has a course.
    if (role === 'faculty' && values.position !== user.position && user.getCourses().length) {
      throw new RuleError(`This person has a course as ${user.getPosition()}. Change the course first.`, 'position');
    }
    return this.#saving(() => this.users.save(User.make(role, values.position, { ...user, ...values })));
  }

  // Returns true if deleted, false if deactivated because the account is used (BR-10).
  async delete(user) {
    if (await this.isUsed(user)) {
      user.setActive(false);
      await this.users.save(user);
      return false;
    }
    await this.users.delete(user.id);
    return true;
  }

  async activate(user) {
    user.setActive(true);
    await this.users.save(user);
  }

  #checkNew(next, again) {
    if ([...next].length < 8) throw new RuleError('The new password must have 8 characters or more.', 'next');
    if (tooLong(next)) throw new RuleError(`The new password can have ${MAX_PASSWORD_BYTES} characters or fewer.`, 'next');
    if (next !== again) throw new RuleError('The two new passwords are not the same.', 'again');
  }

  // REQ-11, BR-09, BR-13. Returns the trimmed values; the email in lower case; the faculty as an object.
  async #checkValues(role, { name, email, department, position, unit }, exceptId = '') {
    name = String(name ?? '').trim();
    email = String(email ?? '').trim().toLowerCase();
    if (!name) throw new RuleError('Enter the name.', 'name');
    if (name.length > 100) throw new RuleError('The name can have 100 characters or fewer.', 'name');
    if (email.length > 255 || !EMAIL[role].rule.test(email)) throw new RuleError(EMAIL[role].message, 'email');
    if (await this.users.emailExists(email, exceptId)) throw new RuleError('A different account already uses this email.', 'email');
    if (role === 'faculty') {
      if (!POSITIONS.includes(position)) throw new RuleError('Select the position: Professor or TA.', 'position');
      const found = await this.units.find(unit);
      if (!found) throw new RuleError('Select the faculty.', 'unit');
      return { name, email, position, unit: found };
    }
    department = String(department ?? '').trim();
    if (department.length > 100) throw new RuleError('The department can have 100 characters or fewer.', 'department');
    return { name, email, department };
  }

  // Two saves at the same time can pass the email check; the unique index of PocketBase refuses the second one.
  async #saving(save) {
    try { return await save(); } catch (e) {
      if (e?.response?.data?.email) throw new RuleError('A different account already uses this email.', 'email');
      throw e;
    }
  }
}
