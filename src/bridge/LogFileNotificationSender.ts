import * as fs from "node:fs";
import * as path from "node:path";
import type { NotificationSender } from "./NotificationSender";

/**
 * Bridge pattern — Concrete Implementor.
 *
 * Delivers a notification message by appending a timestamped line
 * to a log file on disk. Creates the file (and parent directory)
 * on first use if it doesn't exist yet.
 */
export class LogFileNotificationSender implements NotificationSender {
  private readonly filePath: string;

  constructor(filePath: string = path.join(process.cwd(), "notifications.log")) {
    this.filePath = filePath;
  }

  send(message: string): void {
    const line = `[${new Date().toISOString()}] ${message}\n`;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.appendFileSync(this.filePath, line, "utf-8");
  }
}
