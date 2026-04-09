import { useMemo } from 'react';
import { TaskOccurrence } from '../types';
import { useTaskStore } from '../store/taskStore';
import { buildOccurrenceMap } from '../lib/recurring';

export function useOccurrences(
  windowStart: Date,
  windowEnd: Date
): Map<string, TaskOccurrence[]> {
  const tasks = useTaskStore((s) => s.tasks);
  const events = useTaskStore((s) => s.events);

  return useMemo(() => {
    return buildOccurrenceMap(tasks, events, windowStart, windowEnd);
  }, [tasks, events, windowStart, windowEnd]);
}
