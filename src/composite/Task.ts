import type { TaskItem } from "./TaskItem";

export class Task implements TaskItem {
  private completed = false;

  constructor(private name: string) {}

  getName(): string {
    return this.name;
  }

  isCompleted(): boolean {
    return this.completed;
  }

  complete(): void {
    this.completed = true;
  }

  display(indent = 0): void {
    console.log(`${" ".repeat(indent)}- [${this.completed ? "x" : " "}] ${this.name}`);
  }
}