# Overall — System UML

How the three patterns fit into one Mini Task Manager. The `demo.ts` integration
layer creates the objects and drives the flow; each pattern stays independent.

```mermaid
classDiagram
    %% ---------- Composite ----------
    class TaskItem {
        <<interface>>
        +getName() string
        +isCompleted() boolean
        +complete() void
        +display(indent?) void
    }
    class Task
    class TaskGroup
    TaskItem <|.. Task
    TaskItem <|.. TaskGroup
    TaskGroup o--> "0..*" TaskItem : children

    %% ---------- Bridge ----------
    class TaskNotification {
        +notifyCreated(name) void
        +notifyCompleted(name) void
    }
    class NotificationSender {
        <<interface>>
        +send(message) void
    }
    class ConsoleNotificationSender
    class LogFileNotificationSender
    TaskNotification o--> NotificationSender
    NotificationSender <|.. ConsoleNotificationSender
    NotificationSender <|.. LogFileNotificationSender

    %% ---------- Adapter ----------
    class TaskStorage {
        <<interface>>
        +save(tasks) void
        +load() TaskItem[]
    }
    class JSONFileStorageAdapter
    class LegacyStorageAPI {
        +writeData(path, blob) void
        +readData(path) string
    }
    TaskStorage <|.. JSONFileStorageAdapter
    JSONFileStorageAdapter o--> LegacyStorageAPI
    JSONFileStorageAdapter ..> TaskItem : rebuilds

    %% ---------- Integration ----------
    class Demo["demo.ts (integration)"]
    Demo ..> TaskGroup : builds tree
    Demo ..> TaskNotification : announces events
    Demo ..> TaskStorage : persists tree
    TaskStorage ..> TaskItem : stores
```

## Runtime interaction (sequence)

```mermaid
sequenceDiagram
    participant U as User / demo.ts
    participant C as Task (Composite)
    participant B as TaskNotification (Bridge)
    participant S as NotificationSender
    participant A as JSONFileStorageAdapter (Adapter)
    participant L as LegacyStorageAPI

    U->>C: complete()
    Note over C: leaf marked done (group would cascade)
    U->>B: notifyCompleted("Lab 3")
    B->>S: send("Task completed: Lab 3")
    Note over S: Console or LogFile — B doesn't care
    U->>A: save([tree])
    A->>A: serialize tree to JSON
    A->>L: writeData("tasks.json", json)
    U->>A: load()
    A->>L: readData("tasks.json")
    L-->>A: json string
    A->>A: rebuild Task / TaskGroup tree
    A-->>U: TaskItem[]
```

**Key point:** Composite has no idea notifications or storage exist. Bridge only
sends strings. Adapter only touches Composite to rebuild the tree on load. All
coordination is in `demo.ts`, which is why each pattern can be developed and
reasoned about in isolation.
