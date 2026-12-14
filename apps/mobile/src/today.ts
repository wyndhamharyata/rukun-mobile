import type { Rows } from "./sync/engine";

/** My open tasks for 04: soonest first, then the one written down first. */
export function myTasks(tasks: Rows["tasks"][], memberId: string): Rows["tasks"][] {
  return tasks
    .filter((task) => task.assigneeId === memberId && task.doneAt === null)
    .sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.createdAt - b.createdAt);
}

/** Tasks I handed to someone else, for 14: open ones first, then the finished ones. */
export function tasksFromMe(
  tasks: Rows["tasks"][],
  memberId: string,
  today: string,
): { list: Rows["tasks"][]; done: number; total: number } {
  const list = tasks.filter(
    (task) =>
      task.createdBy === memberId && task.assigneeId !== memberId && (task.doneAt === null || task.dueOn >= today),
  );
  const open = list
    .filter((task) => task.doneAt === null)
    .sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.createdAt - b.createdAt);
  const done = list.filter((task) => task.doneAt !== null).sort((a, b) => (a.doneAt ?? 0) - (b.doneAt ?? 0));

  return { list: [...open, ...done], done: done.length, total: list.length };
}
