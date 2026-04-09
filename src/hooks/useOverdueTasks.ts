import { useMemo } from 'react';
import { Task } from '../types';
import { useTaskStore } from '../store/taskStore';
import { todayStr, isDateBefore } from '../lib/dateUtils';

export function useOverdueTasks(): Task[] {
  const tasks = useTaskStore((s) => s.tasks);

  return useMemo(() => {
    const today = todayStr();
    return tasks.filter((task) => {
      if (task.status === '完了') return false;
      const deadline = task.endDate ?? task.startDate;
      return isDateBefore(deadline, today);
    });
  }, [tasks]);
}
