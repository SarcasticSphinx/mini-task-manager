# Code Review Report

**Course:** CSE 3206 Software Engineering Sessional · Lab 3
**Project:** Mini Task Manager
**Group 3 patterns:** Adapter, Bridge, Composite

---

## Review process

Each pattern was implemented on its own feature branch and merged via Pull
Request. Reviews followed a rotation so that no one reviewed their own code:

| Pattern | Author | Reviewer | Merged via |
|---|---|---|---|
| Bridge | Person 2 | Person 3 (Composite) | PR #1 → staging |
| Composite | Person 3 | Person 1 (Adapter) | PR #2 → main |
| Adapter | Person 1 | Person 2 (Bridge) | PR #3 chain → staging → main |

An additional integration review covered `demo.ts` and the Adapter
serialization fix on the `integration/finalize` branch.

Each item below is scored against the lab's Code Review Checklist:
**Naming Convention, SOLID Principle, Readability, Object Interaction, Pattern
Correctness, Reusability, Exception Handling, Documentation, Maintainability,
Efficiency.**

Legend: ✅ good · ⚠️ minor issue / note · ❌ needs work

---

## 1. Adapter (`src/adapter/`)

| Criterion | Rating | Notes |
|---|---|---|
| Naming Convention | ✅ | `TaskStorage`, `JSONFileStorageAdapter`, `LegacyStorageAPI` clearly signal Target/Adapter/Adaptee roles. |
| SOLID | ✅ | SRP: adapter only translates. DIP: app depends on `TaskStorage` interface, not the concrete adapter. OCP: a new backend = a new adapter, no edits to callers. |
| Readability | ✅ | `serializeItem` / `deserializeItem` are small and symmetric; the `SerializedNode` union documents the on-disk shape. |
| Object Interaction | ✅ | Adapter delegates to `LegacyStorageAPI`; interaction is one-directional and clear. |
| Pattern Correctness | ✅ | Textbook Adapter: implements Target, wraps Adaptee, no leakage of the legacy API upward. |
| Reusability | ✅ | Adapter accepts the file path and a `LegacyStorageAPI` instance via constructor, so it is reusable/testable with different files. |
| Exception Handling | ⚠️ | `load()` catches JSON parse errors and returns `[]`; `readData` swallows a missing-file error and returns `""`. Reasonable for a demo, but the swallowed error hides real IO failures (e.g. permission denied) — worth logging or narrowing in production. |
| Documentation | ✅ | Class and type doc comments explain roles; full write-up in `docs/adapter.md`. |
| Maintainability | ✅ | Adding a field to the serialized shape is localized to the two (de)serialize methods. |
| Efficiency | ✅ | Synchronous `fs` + single-pass recursion; fine for the data sizes here. Sync IO would matter under real concurrency, noted below. |

**Key finding (fixed during integration):** the original `JSONFileStorageAdapter`
had a stub `serializeTasks` that dropped the Task/TaskGroup distinction and a
`deserializeTasks` that always returned `[]`, so `load()` silently lost all data.
Fixed in commit `7e72a57` with a `type`-tagged `SerializedNode` union and full
tree reconstruction, plus a real round-trip test.

**Suggested improvements:** narrow the catch in `readData` so it only treats
"file not found" as empty and surfaces other IO errors; consider async IO if the
app ever persists on a hot path.

---

## 2. Bridge (`src/bridge/`)

| Criterion | Rating | Notes |
|---|---|---|
| Naming Convention | ✅ | `NotificationSender` (implementor), `TaskNotification` (abstraction), `ConsoleNotificationSender` / `LogFileNotificationSender` (concrete) read cleanly. |
| SOLID | ✅ | ISP: the sender interface is a single focused method. OCP: new channels add a class without touching `TaskNotification`. DIP: abstraction depends on the interface. |
| Readability | ✅ | Very small, self-explanatory classes. |
| Object Interaction | ✅ | `TaskNotification` → `NotificationSender.send()` is the only coupling; clean delegation. |
| Pattern Correctness | ✅ | Correct Bridge: abstraction holds the implementor by interface, both sides vary independently. |
| Reusability | ✅ | Senders are reusable anywhere a `send(string)` is needed; not tied to tasks. |
| Exception Handling | ⚠️ | `LogFileNotificationSender.send()` does sync file IO with no try/catch — a bad path/permission would throw up into the caller. Acceptable for the demo; a real system might swallow/log delivery failures so a notification error doesn't break task completion. |
| Documentation | ✅ | Role comments on each class; full write-up in `docs/bridge.md`. |
| Maintainability | ✅ | Adding an email/SMS sender is a single new file. |
| Efficiency | ✅ | Trivial work per call; `mkdirSync(recursive)` on every `send` is slightly redundant but negligible. |

**Suggested improvements:** wrap file delivery in try/catch so notification
failures are isolated from core logic; optionally cache the "directory exists"
check instead of calling `mkdirSync` on every send.

---

## 3. Composite (`src/composite/`)

| Criterion | Rating | Notes |
|---|---|---|
| Naming Convention | ✅ | `TaskItem` (component), `Task` (leaf), `TaskGroup` (composite) are conventional and clear. |
| SOLID | ✅ | LSP: `Task` and `TaskGroup` are interchangeable through `TaskItem`. OCP: new node types implement the interface. |
| Readability | ✅ | `complete`/`isCompleted`/`display` are concise; recursion is obvious. |
| Object Interaction | ✅ | `TaskGroup` delegates to children uniformly; no type-checking in callers. |
| Pattern Correctness | ✅ | Correct Composite; `isCompleted()` correctly derives group state from children (`every`). |
| Reusability | ✅ | The tree is domain-agnostic beyond naming; easy to reuse. |
| Exception Handling | ✅ | No IO or failure-prone operations; nothing to guard. |
| Documentation | ⚠️ | Source has minimal inline comments (the code is self-evident), but the full write-up lives in `docs/composite.md`. Acceptable. |
| Maintainability | ✅ | Adding operations means one method on the interface + implementations. |
| Efficiency | ✅ | Linear traversal; appropriate. Deep trees rely on recursion (noted as a theoretical limit). |

**Note on interface design:** `add()` and `getChildren()` exist only on
`TaskGroup`, not on the `TaskItem` interface. This is the classic Composite
trade-off (transparency vs. safety); the team chose safety, so callers must know
they hold a group to add children. This is a deliberate, defensible choice, not
a defect.

**Change during integration:** `getChildren()` was added (commit `7e72a57`) so
the Adapter could serialize a group's subtree without reaching into private
state — an additive, non-breaking change.

---

## Cross-cutting observations

- **Tooling (fixed):** the initial `tsconfig.json` mixed ESM settings
  (`module: nodenext`, `verbatimModuleSyntax`) with a CommonJS `package.json`,
  which broke `export class` and Node globals for everyone; `ts-node` also did
  not support the pinned TypeScript 7. Resolved by correcting `tsconfig` and
  switching the runner to `tsx`.
- **Separation of concerns:** the three patterns are genuinely decoupled —
  Composite knows nothing of notifications or storage, Bridge only sends
  strings, and Adapter touches Composite solely to rebuild the tree. All wiring
  is isolated in `demo.ts`.
- **Testing:** each pattern has a runnable manual check; the Adapter check makes
  real round-trip assertions. No automated test framework is configured (not
  required by the lab).

## Summary

| Pattern | Overall | Blocking issues | Status |
|---|---|---|---|
| Adapter | ✅ (after fix) | serialization stub | Resolved in `7e72a57` |
| Bridge | ✅ | none | Merged |
| Composite | ✅ | none | Merged |

All three patterns are correctly implemented, decoupled, and integrated. The
only blocking defect found (the Adapter serialization stub) was fixed and
verified with a round-trip test. Remaining suggestions (exception-handling
hardening) are non-blocking quality improvements suitable for a production
version.
