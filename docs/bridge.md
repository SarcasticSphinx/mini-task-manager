# Bridge Pattern — Documentation

Mini Task Manager · CSE 3206 Lab 3 · Group 3 (Adapter, Bridge, Composite)

---

## 1. Pattern Name

Bridge Pattern.

## 2. Category

Structural design pattern.

## 3. Intent

Decouple an abstraction from its implementation so that the two can vary
independently.

In this project: separate *what notification event happened* (task created,
task completed) from *how the message is delivered* (console, log file), so
either side can grow without disturbing the other.

## 4. Problem Statement

When a task changes, the app should notify the user. There are two independent
dimensions:

- **Event type**: task created, task completed (and possibly more later).
- **Delivery mechanism**: print to console, append to a log file (and possibly
  email/SMS later).

We need any event to be deliverable through any mechanism, without an explosion
of classes.

## 5. Motivation (why the naive implementation is poor)

The naive approach creates one class per (event × mechanism) combination:

```
TaskCreatedConsoleMessage      TaskCreatedLogFileMessage
TaskCompletedConsoleMessage    TaskCompletedLogFileMessage
```

Problems:

- **Combinatorial explosion** — 2 events × 2 mechanisms = 4 classes. Adding one
  email mechanism jumps it to 6; adding a third event makes it 9.
- **Duplication** — every delivery mechanism's logic is copy-pasted across all
  event classes.
- **Rigidity** — a change to how the log file is written must be repeated in
  every `*LogFile*` class.

## 6. Pattern Structure (UML)

```
   TaskNotification                 «interface»
   (Abstraction)                    NotificationSender      (Implementor)
   - sender: NotificationSender ───▶ + send(message): void
   + notifyCreated(name)                    ▲
   + notifyCompleted(name)                  │ implements
                              ┌─────────────┴─────────────┐
              ConsoleNotificationSender        LogFileNotificationSender
              + send(message)                  + send(message)
              (Concrete Implementors)
```

See `docs/uml/bridge.md` for the full diagram.

## 7. Class Responsibilities

- **`NotificationSender`** (Implementor): the interface defining *how* a message
  is delivered. One method, `send(message: string)`.
- **`ConsoleNotificationSender`** (Concrete Implementor): delivers by printing to
  the console.
- **`LogFileNotificationSender`** (Concrete Implementor): delivers by appending a
  timestamped line to a log file; creates the file/directory on first use.
- **`TaskNotification`** (Abstraction): knows about task *events*. Holds a
  `NotificationSender` and exposes `notifyCreated(name)` / `notifyCompleted(name)`,
  which format a message and delegate delivery to the sender. It never knows
  which concrete sender it holds.

## 8. Code Implementation (step by step)

1. **Implementor interface** — `NotificationSender.ts`:
   ```ts
   export interface NotificationSender {
     send(message: string): void;
   }
   ```

2. **Concrete implementors** — `ConsoleNotificationSender` (`console.log`) and
   `LogFileNotificationSender` (`fs.appendFileSync` with a timestamp). Neither
   knows anything about tasks.

3. **Abstraction** — `TaskNotification.ts` stores a `NotificationSender` given to
   its constructor and delegates to it:
   ```ts
   export class TaskNotification {
     constructor(private readonly sender: NotificationSender) {}
     notifyCreated(taskName: string): void {
       this.sender.send(`Task created: ${taskName}`);
     }
     notifyCompleted(taskName: string): void {
       this.sender.send(`Task completed: ${taskName}`);
     }
   }
   ```

The "bridge" is the `sender` reference typed as the *interface*, not a concrete
class — that is what lets the two hierarchies vary independently.

## 9. Execution Flow (object interaction)

```
new TaskNotification(new ConsoleNotificationSender())
      │  stores sender = ConsoleNotificationSender
      ▼
notification.notifyCompleted("Lab 3")
      │  builds "Task completed: Lab 3"
      ▼
this.sender.send("Task completed: Lab 3")
      │  (sender is ConsoleNotificationSender)
      ▼
console.log("[Console] Task completed: Lab 3")
```

Swap the constructor argument to `LogFileNotificationSender` and the exact same
`notifyCompleted` call writes to a file instead — with zero changes to
`TaskNotification`.

## 10. Advantages

- Abstraction and implementation grow independently (no class explosion).
- New delivery mechanisms are added by writing one new class.
- New event types are added by adding one method to the abstraction.
- Delivery mechanism can be chosen or swapped at runtime.

## 11. Limitations

- Adds indirection that can feel like overhead for a very small, fixed set of
  combinations.
- Slightly more upfront design than a single hardcoded class.

## 12. Real-life Applications

- Notification systems delivering across channels (push, email, SMS).
- Rendering the same shapes on different drawing backends.
- Remote controls (abstraction) operating different devices (implementation).

## 13. Industry Examples

- JDBC: the `Driver` interface bridges application code to specific databases.
- Cross-platform UI toolkits separating widgets from OS-native rendering.
- Device drivers exposing one abstraction over many hardware implementations.

## 14. Demonstration

Run the standalone bridge check:

```bash
npm run bridge:test
```

or see it inside the full flow:

```bash
npm run demo
```

The demo routes a "Task completed" event through the console sender; changing
one line in `demo.ts` to `LogFileNotificationSender` reroutes it to a file with
no other change.

## 15. Conclusion

The Bridge pattern lets the Mini Task Manager treat *what happened* and *how to
announce it* as two independent axes. Events and delivery mechanisms each evolve
on their own, avoiding the class explosion of the naive design and keeping the
notification code flexible and maintainable.
