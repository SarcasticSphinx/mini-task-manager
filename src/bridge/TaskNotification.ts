import type { NotificationSender } from "./NotificationSender";
import { ConsoleNotificationSender } from "./ConsoleNotificationSender";
import { LogFileNotificationSender } from "./LogFileNotificationSender";

export class TaskNotification {
  constructor(private readonly sender: NotificationSender) {}

  notifyCreated(taskName: string): void {
    this.sender.send(`Task created: ${taskName}`);
  }

  notifyCompleted(taskName: string): void {
    this.sender.send(`Task completed: ${taskName}`);
  }
}

// --- Manual verification (Phase 2 testing checklist) ---
// Run directly with: npx ts-node src/bridge/TaskNotification.ts
if (require.main === module) {
  const consoleNotification = new TaskNotification(new ConsoleNotificationSender());
  consoleNotification.notifyCreated("Lab 3");
  consoleNotification.notifyCompleted("Lab 3");

  const logFileNotification = new TaskNotification(new LogFileNotificationSender());
  logFileNotification.notifyCreated("Lab 3");
  logFileNotification.notifyCompleted("Lab 3");
  console.log("[Bridge] Wrote entries to notifications.log — check the file to confirm.");
}
