# Mini Task Manager — Design Pattern Documentation

**Course:** CSE 3206 Software Engineering Sessional
**Lab 3:** Design Pattern Analysis, Implementation and Code Review
**Group 3 patterns:** Adapter, Bridge, Composite

---

## Overview

The Mini Task Manager is a small TypeScript/Node application built to
demonstrate three structural design patterns working together in one coherent
system rather than as three disconnected examples. We identified three
independent design problems and selected one pattern to solve each:

| Design problem | Pattern | Category |
|---|---|---|
| Represent nested tasks and groups uniformly | **Composite** | Structural |
| Decouple notification events from delivery mechanisms | **Bridge** | Structural |
| Persist tasks through an incompatible legacy storage API | **Adapter** | Structural |

## Architecture

```
                       MINI TASK MANAGER
                             (demo.ts)
          ┌───────────────────┼───────────────────┐
          ▼                   ▼                   ▼
       Tasks             Notifications          Storage
          │                   │                   │
      COMPOSITE             BRIDGE              ADAPTER
   TaskItem tree     TaskNotification →     TaskStorage →
   (Task/TaskGroup)  NotificationSender     JSONFileStorageAdapter
                                            → LegacyStorageAPI
```

## How the patterns interact

The end-to-end flow, when a user completes a task:

```
User completes "Lab 3"
      │
      ▼
COMPOSITE   Task.complete() sets the leaf done; a group would cascade
      │
      ▼
BRIDGE      TaskNotification.notifyCompleted("Lab 3")
            delegates to whichever NotificationSender is wired
      │
      ▼
ADAPTER     TaskStorage.save([tree]) — JSONFileStorageAdapter serializes
            the Composite tree and writes it through LegacyStorageAPI
```

The three patterns stay decoupled: Composite does not know notifications exist,
Bridge does not know about tasks (it only sends strings), and Adapter depends on
the Composite types only to reconstruct the tree on load. The integration lives
entirely in `demo.ts`.

## Per-pattern documentation

Each pattern is documented in full against the lab's 15-section template:

- [Adapter](./adapter.md) — storage
- [Bridge](./bridge.md) — notifications
- [Composite](./composite.md) — task hierarchy

## UML diagrams

- [Overall](./uml/overall.md)
- [Adapter](./uml/adapter.md)
- [Bridge](./uml/bridge.md)
- [Composite](./uml/composite.md)

## Code review

See the [Code Review Report](./code-review.md).

## Running the project

```bash
npm install
npm run demo          # full end-to-end demonstration
npm run bridge:test   # bridge-only manual check
npx tsx src/adapter/JSONFileStorageAdapter.ts   # adapter round-trip check
```
