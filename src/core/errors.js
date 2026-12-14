// RuleError: a business rule refused the action; the message is for the user (plain, safe text).
export class RuleError extends Error {
  constructor(message, field = null) { super(message); this.field = field; }
}
export class Forbidden extends Error { constructor(message = 'You cannot open this page.') { super(message); } }
export class NotFound extends Error { constructor(message = 'The page does not exist.') { super(message); } }
