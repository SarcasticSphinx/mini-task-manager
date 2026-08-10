import type { NotificationSender } from "./NotificationSender";

export class ConsoleNotificationSender implements NotificationSender {
  send(message: string): void {
    console.log(`[Console] ${message}`);
  }
}
