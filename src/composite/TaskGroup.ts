import type { TaskItem } from "./TaskItem";

export class TaskGroup implements TaskItem {
  constructor(private name: string, private children: TaskItem[] = []) {}

  getName(): string {
    return this.name;
  }

  isCompleted(): boolean {
    return this.children.every((child) => child.isCompleted());
  }

  complete(): void {
    this.children.forEach((child) => child.complete());
  }

  add(child: TaskItem): void {
    this.children.push(child);
  }

  getChildren(): readonly TaskItem[] {
    return this.children;
  }

  display(indent = 0): void {
    console.log(`${" ".repeat(indent)}${this.name}`);
    this.children.forEach((child) => child.display(indent + 2));
  }
}
