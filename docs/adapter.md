# Adapter Pattern — Documentation

Mini Task Manager · CSE 3206 Lab 3 · Group 3 (Adapter, Bridge, Composite)

---

## 1. Pattern Name

Adapter Pattern (also known as *Wrapper*).

## 2. Category

Structural design pattern.

## 3. Intent

Convert the interface of an existing class into another interface that clients
expect. Adapter lets classes work together that otherwise could not, because
their interfaces are incompatible.

In this project: let the application persist tasks through a clean
`TaskStorage` interface, even though the only available storage mechanism is a
"legacy" API with an awkward, incompatible method signature.

## 4. Problem Statement

The Mini Task Manager needs to save and load a tree of tasks. The storage
mechanism we are given is a pre-existing `LegacyStorageAPI` whose methods are
string-and-path oriented:

```
writeData(filePath: string, blob: string): void
readData(filePath: string): string
```

The rest of the application does not think in terms of file paths and string
blobs. It thinks in terms of task objects:

```
save(tasks: TaskItem[]): void
load(): TaskItem[]
```

These two interfaces are incompatible. We need something in between that
speaks both.

## 5. Motivation (why the naive implementation is poor)

The naive approach is to let the application call the legacy API directly:

```ts
// scattered throughout the app
const blob = JSON.stringify(tasks);
legacy.writeData("tasks.json", blob);
// ...elsewhere...
const tasks = JSON.parse(legacy.readData("tasks.json"));
```

Problems:

- **Tight coupling** — business logic is now bound to the legacy API's exact
  method names, its file-path argument, and its string format.
- **Duplication** — every call site repeats the serialize/deserialize dance.
- **Rigidity** — swapping the legacy API for a database or REST backend means
  editing every call site, not one class.
- **Leaky responsibility** — task logic ends up knowing about JSON encoding and
  file paths, which is not its job.

## 6. Pattern Structure (UML)

```
        «interface»
        TaskStorage                (Target — what the app wants)
        + save(tasks): void
        + load(): TaskItem[]
             ▲
             │ implements
             │
   JSONFileStorageAdapter          (Adapter — translates)
   - legacyApi: LegacyStorageAPI
   + save(tasks): void
   + load(): TaskItem[]
             │ delegates to
             ▼
      LegacyStorageAPI             (Adaptee — incompatible existing class)
      + writeData(path, blob): void
      + readData(path): string
```

See `docs/uml/adapter.md` for the full diagram.

## 7. Class Responsibilities

- **`TaskStorage`** (Target): the interface the application depends on. Declares
  `save(tasks)` and `load()`. The app never references anything else.
- **`LegacyStorageAPI`** (Adaptee): the existing, incompatible class. Reads and
  writes raw string blobs to a file path via `writeData` / `readData`. It is
  intentionally unaware of tasks or JSON.
- **`JSONFileStorageAdapter`** (Adapter): implements `TaskStorage` and holds a
  `LegacyStorageAPI`. It translates each `save`/`load` call into the legacy
  API's `writeData`/`readData` calls, and owns all JSON serialization and the
  reconstruction of the `Task` / `TaskGroup` tree.

## 8. Code Implementation (step by step)

1. **Target interface** — `TaskStorage.ts`:
   ```ts
   export interface TaskStorage {
     save(tasks: TaskItem[]): void;
     load(): TaskItem[];
   }
   ```

2. **Adaptee** — `LegacyStorageAPI.ts` wraps Node's `fs` with the awkward legacy
   signature and returns an empty string when the file is missing (so first run
   does not crash).

3. **Adapter** — `JSONFileStorageAdapter.ts`:
   - `save()` maps each `TaskItem` to a tagged plain object, `JSON.stringify`s
     it, and hands the string to `legacyApi.writeData(...)`.
   - `load()` calls `legacyApi.readData(...)`, parses the JSON, and rebuilds
     real `Task` / `TaskGroup` instances.
   - A `type` discriminator (`"task"` | `"group"`) in the serialized shape is
     what lets `load()` know which class to reconstruct, and `children` lets a
     whole subtree survive the round trip:
     ```ts
     type SerializedNode =
       | { type: "task"; name: string; completed: boolean }
       | { type: "group"; name: string; children: SerializedNode[] };
     ```

## 9. Execution Flow (object interaction)

```
app: storage.save([university])
      │
      ▼
JSONFileStorageAdapter.save()
      │  serializeItem() recurses the tree -> SerializedNode[]
      │  JSON.stringify(...)
      ▼
LegacyStorageAPI.writeData("tasks.json", "<json string>")
      │
      ▼
   file on disk


app: storage.load()
      │
      ▼
JSONFileStorageAdapter.load()
      │  legacyApi.readData("tasks.json") -> "<json string>"
      │  JSON.parse(...) -> SerializedNode[]
      │  deserializeItem() rebuilds Task / TaskGroup instances
      ▼
   TaskItem[] returned to the app
```

## 10. Advantages

- Decouples the application from the concrete storage mechanism.
- Single point of change: swapping storage backends touches only the adapter.
- Reuses the existing `LegacyStorageAPI` without modifying it.
- Keeps task/JSON/file concerns cleanly separated.

## 11. Limitations

- Adds an extra class and a layer of indirection.
- The adapter must know the concrete composite types (`Task`, `TaskGroup`) to
  reconstruct them, so it has a dependency on the composite package.
- If the target interface grows, the adapter must grow with it.

## 12. Real-life Applications

- Wrapping a third-party SDK so it matches your app's own interface.
- Making a legacy XML service usable by code that expects JSON.
- Power plug / socket adapters (the classic real-world analogy).

## 13. Industry Examples

- Database driver layers that expose one API over many engines.
- `java.util.Arrays.asList()` adapting an array to the `List` interface.
- Payment gateway wrappers presenting one interface over Stripe, PayPal, etc.

## 14. Demonstration

Run the round-trip test:

```bash
npx tsx src/adapter/JSONFileStorageAdapter.ts
```

or see it inside the full flow:

```bash
npm run demo
```

The demo saves the task tree through the adapter, then reloads it and shows
that the completed state of "Lab 3" survives the round trip — proving the
serialize/deserialize translation is correct.

## 15. Conclusion

The Adapter pattern lets the Mini Task Manager persist its data through a clean,
stable `TaskStorage` interface while the actual work is done by an incompatible
legacy API. The application stays ignorant of file paths and JSON, and the
storage backend can be replaced by editing a single class.
