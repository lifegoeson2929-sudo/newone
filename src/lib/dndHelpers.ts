import { MouseSensor, TouchSensor, KeyboardSensor } from '@dnd-kit/core';
import { Task, TaskOccurrence } from '../types';

export const dndSensors = [
  { sensor: MouseSensor, options: { activationConstraint: { distance: 5 } } },
  { sensor: TouchSensor, options: { activationConstraint: { delay: 200, tolerance: 5 } } },
  { sensor: KeyboardSensor, options: {} },
];

/** Returns true if this task occurrence can be dragged in the calendar (date-change drag) */
export function canDragCalendar(occurrence: TaskOccurrence, tasks: Task[]): boolean {
  if (occurrence.type === 'event') return false; // events can be dragged (non-recurring)
  const task = tasks.find((t) => t.id === occurrence.taskId);
  if (!task) return false;
  return task.recurring.frequency === 'none';
}

/** Encode a calendar drag ID */
export function encodeDragId(taskId: string, occurrenceDate: string): string {
  return `cal::${taskId}::${occurrenceDate}`;
}

/** Decode a calendar drag ID */
export function decodeDragId(id: string): { taskId: string; occurrenceDate: string } | null {
  const parts = id.split('::');
  if (parts.length !== 3 || parts[0] !== 'cal') return null;
  return { taskId: parts[1], occurrenceDate: parts[2] };
}

/** Encode/decode a calendar droppable day ID */
export function encodeDayId(dateStr: string): string {
  return `day::${dateStr}`;
}

export function decodeDayId(id: string): string | null {
  const parts = id.split('::');
  if (parts.length !== 2 || parts[0] !== 'day') return null;
  return parts[1];
}

/** Encode kanban card drag ID */
export function encodeKanbanDragId(taskId: string): string {
  return `kan::${taskId}`;
}

export function decodeKanbanDragId(id: string): string | null {
  const parts = id.split('::');
  if (parts.length !== 2 || parts[0] !== 'kan') return null;
  return parts[1];
}
