# Bridge — UML Class Diagram

```mermaid
classDiagram
    class TaskNotification {
        -sender: NotificationSender
        +notifyCreated(taskName) void
        +notifyCompleted(taskName) void
    }

    class NotificationSender {
        <<interface>>
        +send(message) void
    }

    class ConsoleNotificationSender {
        +send(message) void
    }

    class LogFileNotificationSender {
        -filePath: string
        +send(message) void
    }

    TaskNotification o--> NotificationSender : sender (the bridge)
    NotificationSender <|.. ConsoleNotificationSender : implements
    NotificationSender <|.. LogFileNotificationSender : implements
```

**Roles**

- `TaskNotification` — Abstraction (knows task events, not delivery)
- `NotificationSender` — Implementor (defines delivery contract)
- `ConsoleNotificationSender`, `LogFileNotificationSender` — Concrete Implementors

The `o-->` reference from `TaskNotification` to the `NotificationSender`
*interface* (not a concrete class) is the "bridge". It lets the event side and
the delivery side vary independently.
