import { TaskItem } from '../composite/TaskItem';

export interface TaskStorage {
  save(tasks: TaskItem[]): void;
  load(): TaskItem[];
}
