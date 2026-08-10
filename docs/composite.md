# Composite Pattern — Documentation

Mini Task Manager · CSE 3206 Lab 3 · Group 3 (Adapter, Bridge, Composite)

---

## 1. Pattern Name

Composite Pattern.

## 2. Category

Structural design pattern.

## 3. Intent

Compose objects into tree structures to represent part-whole hierarchies.
Composite lets clients treat individual objects and compositions of objects
uniformly.

In this project: represent both a single task and a group of tasks through one
`TaskItem` interface, so the rest of the app can treat a leaf task and a whole
task group the same way.

## 4. Problem Statement

Tasks are naturally hierarchical:

```
University
└── Software Engineering
    ├── Lab 3
    └── Lab 4
```

A "University" is a group, "Lab 3" is a single task, yet the application wants
to do the same operations on both — display them, complete them, ask if they
are done. We need a uniform way to handle single items and groups.

## 5. Motivation (why the naive implementation is poor)

The naive approach gives `Task` and `TaskGroup` different APIs and forces every
caller to branch on the type:

```ts
if (item instanceof TaskGroup) {
  for (const child of item.children) child.markDone();
} else {
  item.markDone();
}
```

Problems:

- **Type-checking everywhere** — every operation (display, complete, status)
  repeats the same `instanceof` branch.
- **Fragile** — adding a new node type means updating every branch site.
- **No natural recursion** — nested groups need manual traversal at every call
  site instead of the structure handling it.

## 6. Pattern Structure (UML)

```
              «interface»
              TaskItem                 (Component)
              + getName(): string
              + isCompleted(): boolean
              + complete(): void
              + display(indent?): void
                    ▲
        ┌───────────┴────────────┐
        │                        │
      Task                    TaskGroup
      (Leaf)                  (Composite)
      + complete()            - children: TaskItem[]
                              + complete()   // cascades
                              + add(child)
                              + getChildren()
                                    │ 0..*
                                    ▼
                                 TaskItem
```

See `docs/uml/composite.md` for the full diagram.

## 7. Class Responsibilities

- **`TaskItem`** (Component): the common interface for everything in the tree.
  Declares `getName`, `isCompleted`, `complete`, `display`. Both leaves and
  composites implement it, which is what makes them interchangeable to callers.
- **`Task`** (Leaf): a single task with no children. `complete()` sets its own
  completed flag; `isCompleted()` returns that flag.
- **`TaskGroup`** (Composite): holds a list of `TaskItem` children.
  `complete()` cascades to every child; `isCompleted()` is `true` only if all
  children are completed; `display()` recurses with indentation. `add()` and
  `getChildren()` manage/expose the children.

## 8. Code Implementation (step by step)

1. **Component interface** — `TaskItem.ts` declares the shared operations.

2. **Leaf** — `Task.ts` holds a private `completed` flag:
   ```ts
   complete(): void { this.completed = true; }
   isCompleted(): boolean { return this.completed; }
   ```

3. **Composite** — `TaskGroup.ts` holds `children: TaskItem[]` and delegates to
   them:
   ```ts
   complete(): void { this.children.forEach(c => c.complete()); }
   isCompleted(): boolean { return this.children.every(c => c.isCompleted()); }
   display(indent = 0): void {
     console.log(`${" ".repeat(indent)}${this.name}`);
     this.children.forEach(c => c.display(indent + 2));
   }
   ```

Because a `TaskGroup`'s children are themselves `TaskItem`s, groups can contain
tasks *or* other groups to any depth, and the recursion handles it for free.

## 9. Execution Flow (object interaction)

```
university.complete()          // TaskGroup (composite)
   │  forEach child.complete()
   ▼
softwareEngineering.complete() // TaskGroup (composite)
   │  forEach child.complete()
   ├─▶ lab3.complete()          // Task (leaf) -> completed = true
   └─▶ lab4.complete()          // Task (leaf) -> completed = true

university.isCompleted()
   │  every child isCompleted?
   ▼
softwareEngineering.isCompleted()
   │  every child isCompleted?  -> lab3 && lab4 -> true
   ▼
true
```

The caller issues one `complete()` on the root and the structure cascades
through every level, regardless of how deeply nested it is.

## 10. Advantages

- Clients treat leaves and composites uniformly — no `instanceof` branching.
- New node types can be introduced behind the same interface.
- Recursive operations (complete, display, status) are expressed naturally.
- Arbitrarily deep hierarchies are supported for free.

## 11. Limitations

- The shared interface can become overly general if leaves and composites
  diverge (e.g. `add()` is meaningful only on composites).
- Very deep trees rely on recursion, which can be a consideration at scale.

## 12. Real-life Applications

- File systems: files (leaves) and folders (composites).
- UI component trees: a button (leaf) inside a panel (composite).
- Organization charts, menus, and nested task/todo lists.

## 13. Industry Examples

- The DOM: text nodes and element nodes sharing one `Node` interface.
- React/Vue component trees.
- GUI frameworks such as Swing/AWT container hierarchies.

## 14. Demonstration

Run the full flow:

```bash
npm run demo
```

The demo builds `University → Software Engineering → [Lab 3, Lab 4]`, completes
a single leaf, then completes the whole `University` group and shows the cascade
reaching every descendant via one `display()` call on the root.

## 15. Conclusion

The Composite pattern lets the Mini Task Manager model tasks and task groups as
one uniform tree. A single interface, `TaskItem`, allows the application to
display, complete, and query any node — leaf or group — the same way, with
recursion handled by the structure itself rather than by the caller.
