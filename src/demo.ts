/**
 * Mini Task Manager — end-to-end demonstration.
 *
 * This script is the "integration" layer. It doesn't implement any pattern
 * itself; it wires the three together and narrates what each one does:
 *
 *   Composite  (Task / TaskGroup)  builds a task tree and completes it
 *        │
 *        ▼  on completion
 *   Bridge     (TaskNotification → NotificationSender)  announces the event
 *        │
 *        ▼  after the change
 *   Adapter    (TaskStorage → LegacyStorageAPI)  persists the tree to disk
 *
 * Run with:  npm run demo
 */

import { Task } from "./composite/Task";
import { TaskGroup } from "./composite/TaskGroup";

import { TaskNotification } from "./bridge/TaskNotification";
import { ConsoleNotificationSender } from "./bridge/ConsoleNotificationSender";
import { LogFileNotificationSender } from "./bridge/LogFileNotificationSender";

import { JSONFileStorageAdapter } from "./adapter/JSONFileStorageAdapter";
import { LegacyStorageAPI } from "./adapter/LegacyStorageAPI";

function heading(title: string): void {
  console.log(`\n=== ${title} ===`);
}

// ---------------------------------------------------------------------------
// 1. COMPOSITE — build the task hierarchy
// ---------------------------------------------------------------------------
heading("1. COMPOSITE — build the task tree");

const lab3 = new Task("Lab 3");
const lab4 = new Task("Lab 4");
const softwareEngineering = new TaskGroup("Software Engineering", [lab3, lab4]);
const university = new TaskGroup("University", [softwareEngineering]);

console.log("Initial tree (nothing completed yet):");
university.display();

// ---------------------------------------------------------------------------
// 2. BRIDGE — pick a delivery mechanism without touching TaskNotification
// ---------------------------------------------------------------------------
heading("2. BRIDGE — wire a notification sender");

// Swap ConsoleNotificationSender <-> LogFileNotificationSender freely here;
// TaskNotification never changes. That interchangeability IS the Bridge.
const notification = new TaskNotification(new ConsoleNotificationSender());
console.log("Notifications will be delivered via: ConsoleNotificationSender");

// ---------------------------------------------------------------------------
// 3. ADAPTER — pick a storage backend behind the TaskStorage interface
// ---------------------------------------------------------------------------
heading("3. ADAPTER — wire persistent storage");

const storage = new JSONFileStorageAdapter(new LegacyStorageAPI(), "tasks.json");
console.log("Storage: JSONFileStorageAdapter over the legacy file API");

// ---------------------------------------------------------------------------
// 4. The end-to-end flow: complete a task -> notify -> persist
// ---------------------------------------------------------------------------
heading("4. Complete 'Lab 3' — watch all three patterns fire");

lab3.complete();                       // Composite: leaf marked done
console.log("[Composite] Lab 3 marked complete");
console.log(`[Composite] Software Engineering fully done? ${softwareEngineering.isCompleted()}`);

notification.notifyCompleted(lab3.getName()); // Bridge: announce the event

storage.save([university]);            // Adapter: persist the whole tree
console.log('[Adapter] Saved task tree to tasks.json via LegacyStorageAPI');

// ---------------------------------------------------------------------------
// 5. Prove persistence: reload from disk into a fresh tree
// ---------------------------------------------------------------------------
heading("5. Reload from disk (fresh objects rebuilt by the Adapter)");

const [reloaded] = storage.load();
console.log("[Adapter] Loaded task tree from tasks.json");
console.log("Reloaded tree (note Lab 3 is still completed):");
reloaded?.display();

// ---------------------------------------------------------------------------
// 6. Now complete the whole group — Composite cascades to every child
// ---------------------------------------------------------------------------
heading("6. Complete the whole 'University' group — Composite cascade");

university.complete();                  // cascades to SE -> Lab 3, Lab 4
console.log("[Composite] university.complete() cascaded to all descendants");
university.display();
notification.notifyCompleted(university.getName());
storage.save([university]);
console.log("[Adapter] Persisted the fully-completed tree");

console.log("\nDemo complete.");
