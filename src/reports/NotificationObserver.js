// ReportObserver: an object with update(report). NotificationObserver tells the faculty member that a report is ready.
export class NotificationObserver {
  #notifications;
  constructor(notifications) { this.#notifications = notifications; }
  async update(report) {
    if (report.responses > 0) await this.#notifications.send(report.faculty, report.period);
  }
}
