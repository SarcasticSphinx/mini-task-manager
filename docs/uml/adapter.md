# Adapter — UML Class Diagram

```mermaid
classDiagram
    class TaskStorage {
        <<interface>>
        +save(tasks) void
        +load() TaskItem[]
    }

    class JSONFileStorageAdapter {
        -legacyApi: LegacyStorageAPI
        -filePath: string
        +save(tasks) void
        +load() TaskItem[]
        -serializeItem(item) SerializedNode
        -deserializeItem(node) TaskItem
    }

    class LegacyStorageAPI {
        +writeData(filePath, blob) void
        +readData(filePath) string
    }

    TaskStorage <|.. JSONFileStorageAdapter : implements
    JSONFileStorageAdapter o--> LegacyStorageAPI : delegates to
    JSONFileStorageAdapter ..> TaskItem : rebuilds
```

**Roles**

- `TaskStorage` — Target (the interface the app wants: `save` / `load`)
- `JSONFileStorageAdapter` — Adapter (translates target calls into adaptee calls)
- `LegacyStorageAPI` — Adaptee (existing, incompatible `writeData` / `readData`)

The adapter implements the Target interface and delegates to the Adaptee,
owning all JSON (de)serialization and reconstruction of the `TaskItem` tree.
