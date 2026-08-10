# Composite — UML Class Diagram

```mermaid
classDiagram
    class TaskItem {
        <<interface>>
        +getName() string
        +isCompleted() boolean
        +complete() void
        +display(indent?) void
    }

    class Task {
        -name: string
        -completed: boolean
        +getName() string
        +isCompleted() boolean
        +complete() void
        +display(indent?) void
    }

    class TaskGroup {
        -name: string
        -children: TaskItem[]
        +getName() string
        +isCompleted() boolean
        +complete() void
        +add(child) void
        +getChildren() TaskItem[]
        +display(indent?) void
    }

    TaskItem <|.. Task : implements
    TaskItem <|.. TaskGroup : implements
    TaskGroup o--> "0..*" TaskItem : children
```

**Roles**

- `TaskItem` — Component (the shared interface)
- `Task` — Leaf (no children)
- `TaskGroup` — Composite (holds `TaskItem` children; `complete()` cascades,
  `isCompleted()` is true only if all children are)

The `o-->` aggregation from `TaskGroup` back to `TaskItem` is what makes the
tree recursive: a group can contain tasks or other groups to any depth.
