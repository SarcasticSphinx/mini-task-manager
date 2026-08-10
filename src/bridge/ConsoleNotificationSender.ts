import type { NotificationSender } from "./NotificationSender";

/**
 * Bridge pattern — Concrete Implementor.
 *
 * Delivers a notification message by printing it to the console.
 */
export class ConsoleNotificationSender implements NotificationSender {
  send(message: string): void {
    console.log(`[Console] ${message}`);
  }
}
