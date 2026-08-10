/**
 * Bridge pattern — Implementor side.
 *
 * Defines HOW a notification message actually gets delivered.
 * TaskNotification (the Abstraction) depends only on this interface,
 * never on a concrete sender, so new delivery channels can be added
 * without touching TaskNotification at all.
 */
export interface NotificationSender {
  send(message: string): void;
}
