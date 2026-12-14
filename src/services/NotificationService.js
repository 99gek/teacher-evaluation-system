import { Notification } from '../models/index.js';

// Tells a faculty member that a report is ready (REQ-52): one notification for each user and period.
export class NotificationService {
  #notifications;
  constructor(notifications) { this.#notifications = notifications; }

  async send(user, period) {
    if (await this.#notifications.exists(user, period)) return;
    try {
      await this.#notifications.save(new Notification({ user, period, message: `Your report for ${period.name} is ready.` }));
    } catch (e) {
      // Two reports at the same time: the unique index refused the second notification.
      if (!(await this.#notifications.exists(user, period))) throw e;
    }
  }

  listNew(user) { return this.#notifications.findNew(user); }

  // Marks only these notifications as read (a newer one stays new).
  async markShown(notifications) {
    await Promise.all(notifications.map((n) => { n.markRead(); return this.#notifications.save(n); }));
  }
}
