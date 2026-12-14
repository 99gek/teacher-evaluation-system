import { randomBytes } from 'node:crypto';

// Server-side sessions in memory. The cookie holds only a random id; scripts cannot read it (HttpOnly, NFR-13).
// Each session has a CSRF token (NFR-11). regenerate() gives a new id at login.
export class Session {
  #store = new Map();
  #secure;
  static TTL = 2 * 60 * 60 * 1000; // two hours without a request

  constructor({ secure = false } = {}) {
    this.#secure = secure;
    setInterval(() => { for (const [k, v] of this.#store) if (v.expires < Date.now()) this.#store.delete(k); }, 10 * 60 * 1000).unref();
  }

  middleware() {
    return (req, res, next) => {
      const id = /(?:^|;\s*)sid=([A-Za-z0-9_-]{43})/.exec(req.headers.cookie ?? '')?.[1];
      const s = id && this.#store.get(id);
      if (s && s.expires > Date.now()) { req.sessionId = id; req.session = s; }
      else { if (id) this.#store.delete(id); this.#start(req, res, {}); }
      req.session.expires = Date.now() + Session.TTL;
      next();
    };
  }

  // A new id and a new CSRF token; data (for example userId) is kept in the new session.
  regenerate(req, res, data = {}) { this.#store.delete(req.sessionId); this.#start(req, res, data); }
  destroy(req, res) { this.regenerate(req, res); }

  // After a password change: end the other sessions of this user (a stolen session stops working).
  destroyUser(userId, exceptId) { for (const [k, v] of this.#store) if (v.userId === userId && k !== exceptId) this.#store.delete(k); }

  #start(req, res, data) {
    req.sessionId = randomBytes(32).toString('base64url');
    req.session = { ...data, csrf: randomBytes(32).toString('base64url'), expires: Date.now() + Session.TTL };
    this.#store.set(req.sessionId, req.session);
    res.setHeader('Set-Cookie', `sid=${req.sessionId}; Path=/; HttpOnly; SameSite=Lax${this.#secure ? '; Secure' : ''}`);
  }
}
