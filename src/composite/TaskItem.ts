export interface TaskItem {
  getName(): string;
  isCompleted(): boolean;
  complete(): void;
  display(indent?: number): void;
}