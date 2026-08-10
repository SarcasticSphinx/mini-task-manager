import { TaskStorage } from "./TaskStorage";
import { LegacyStorageAPI } from "./LegacyStorageAPI";
import { TaskItem } from "../composite/TaskItem";
import { Task } from "../composite/Task";
import { TaskGroup } from "../composite/TaskGroup";

/**
 * Serialized shape used to persist a TaskItem tree as plain JSON.
 *
 * The `type` discriminator is what lets load() rebuild the correct
 * class (Task vs TaskGroup) instead of a generic object, and `children`
 * lets a group's whole subtree survive the round trip.
 */
type SerializedNode =
  | { type: "task"; name: string; completed: boolean }
  | { type: "group"; name: string; children: SerializedNode[] };

/**
 * Adapter pattern — Adapter.
 *
 * Target interface : TaskStorage (what the app calls: save/load)
 * Adaptee          : LegacyStorageAPI (awkward writeData/readData on a file)
 *
 * This class makes the app's clean save(tasks) / load() calls work
 * against the legacy string-blob API, handling all JSON (de)serialization
 * and rebuilding the composite tree on the way back in.
 */
export class JSONFileStorageAdapter implements TaskStorage {
  private legacyApi: LegacyStorageAPI;
  private filePath: string;

  constructor(legacyApi: LegacyStorageAPI, filePath: string = "tasks.json") {
    this.legacyApi = legacyApi;
    this.filePath = filePath;
  }

  save(tasks: TaskItem[]): void {
    const serialized = tasks.map((task) => this.serializeItem(task));
    const json = JSON.stringify(serialized, null, 2);
    this.legacyApi.writeData(this.filePath, json);
  }

  load(): TaskItem[] {
    const json = this.legacyApi.readData(this.filePath);

    if (!json || json.trim() === "") {
      return [];
    }

    try {
      const data = JSON.parse(json) as SerializedNode[];
      return data.map((node) => this.deserializeItem(node));
    } catch (error) {
      console.error("Failed to parse tasks:", error);
      return [];
    }
  }

  private serializeItem(item: TaskItem): SerializedNode {
    if (item instanceof TaskGroup) {
      return {
        type: "group",
        name: item.getName(),
        children: item.getChildren().map((child) => this.serializeItem(child)),
      };
    }
    return {
      type: "task",
      name: item.getName(),
      completed: item.isCompleted(),
    };
  }

  private deserializeItem(node: SerializedNode): TaskItem {
    if (node.type === "group") {
      const children = node.children.map((child) => this.deserializeItem(child));
      return new TaskGroup(node.name, children);
    }
    const task = new Task(node.name);
    if (node.completed) {
      task.complete();
    }
    return task;
  }
}

// --- Manual verification (run with: npx tsx src/adapter/JSONFileStorageAdapter.ts) ---
if (require.main === module) {
  const filePath = "tasks.test.json";
  const storage = new JSONFileStorageAdapter(new LegacyStorageAPI(), filePath);

  // Build: University > Software Engineering > [Lab 3 (done), Lab 4]
  const lab3 = new Task("Lab 3");
  lab3.complete();
  const lab4 = new Task("Lab 4");
  const se = new TaskGroup("Software Engineering", [lab3, lab4]);
  const university = new TaskGroup("University", [se]);

  console.log("[test] Saving tree...");
  storage.save([university]);

  console.log("[test] Loading tree back...");
  const [loaded] = storage.load();

  console.log("[test] Reconstructed tree:");
  loaded?.display();

  // Assertions
  const okRootName = loaded?.getName() === "University";
  const okLab3Done = loaded instanceof TaskGroup
    && (loaded.getChildren()[0] as TaskGroup).getChildren()[0]?.isCompleted() === true;
  const okLab4Pending = loaded instanceof TaskGroup
    && (loaded.getChildren()[0] as TaskGroup).getChildren()[1]?.isCompleted() === false;

  console.log(`[test] root name preserved:        ${okRootName ? "PASS" : "FAIL"}`);
  console.log(`[test] completed state preserved:   ${okLab3Done ? "PASS" : "FAIL"}`);
  console.log(`[test] pending state preserved:     ${okLab4Pending ? "PASS" : "FAIL"}`);

  // Cleanup
  require("fs").rmSync(filePath, { force: true });
}
