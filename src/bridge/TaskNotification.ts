import type { NotificationSender } from "./NotificationSender";
import { ConsoleNotificationSender } from "./ConsoleNotificationSender";
import { LogFileNotificationSender } from "./LogFileNotificationSender";

/**
 * Bridge pattern — Abstraction.
 *
 * Knows about task-related EVENTS (created, completed, ...) but has
 * no idea HOW the resulting message gets delivered. Delivery is
 * delegated entirely to whichever NotificationSender it was built with,
 * so a caller can swap Console <-> LogFile (or add a new sender later)
 * without this class ever changing.
 */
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
