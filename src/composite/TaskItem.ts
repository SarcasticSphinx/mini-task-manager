export interface TaskItem {
  getName(): string;
  isCompleted(): boolean;
  complete(): void;
}