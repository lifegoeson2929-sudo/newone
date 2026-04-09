import { useState, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  DragEndEvent,
  useSensor,
  useSensors,
  MouseSensor,
  TouchSensor,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { KanbanColumn } from './KanbanColumn';
import { KanbanFilters } from './KanbanFilters';
import { useTaskStore } from '../../store/taskStore';
import { useUiStore } from '../../store/uiStore';
import { Task, TaskStatus } from '../../types';
import { decodeKanbanDragId } from '../../lib/dndHelpers';
import {
  todayStr,
  isDateBefore,
  isDateAfter,
  startOfThisWeek,
  endOfThisWeek,
  startOfThisMonth,
  endOfThisMonth,
} from '../../lib/dateUtils';
import clsx from 'clsx';

const STATUSES: TaskStatus[] = ['未着手', '進行中', '待機', '完了'];

function matchesTimeFilter(task: Task, filter: string): boolean {
  if (filter === 'all') return true;
  const today = todayStr();
  const date = task.endDate ?? task.startDate;

  if (filter === 'today') return date === today;
  if (filter === 'overdue') return task.status !== '完了' && isDateBefore(date, today);
  if (filter === 'this-week') {
    const ws = startOfThisWeek();
    const we = endOfThisWeek();
    return date >= ws && date <= we;
  }
  if (filter === 'this-month') {
    const ms = startOfThisMonth();
    const me = endOfThisMonth();
    return date >= ms && date <= me;
  }
  return true;
}

export function KanbanView() {
  const tasks = useTaskStore((s) => s.tasks);
  const updateTask = useTaskStore((s) => s.updateTask);
  const reorderDayTasks = useTaskStore((s) => s.reorderDayTasks);
  const { kanbanTimeFilter, kanbanProjectFilter } = useUiStore((s) => ({
    kanbanTimeFilter: s.kanbanTimeFilter,
    kanbanProjectFilter: s.kanbanProjectFilter,
  }));

  const [activeDragTask, setActiveDragTask] = useState<Task | null>(null);

  const mouseSensor = useSensor(MouseSensor, { activationConstraint: { distance: 5 } });
  const touchSensor = useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } });
  const sensors = useSensors(mouseSensor, touchSensor);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (kanbanProjectFilter && t.projectId !== kanbanProjectFilter) return false;
      if (!matchesTimeFilter(t, kanbanTimeFilter)) return false;
      return true;
    });
  }, [tasks, kanbanTimeFilter, kanbanProjectFilter]);

  const tasksByStatus = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      '未着手': [],
      '進行中': [],
      '待機': [],
      '完了': [],
    };
    for (const task of filteredTasks) {
      map[task.status].push(task);
    }
    // Sort each column by order
    for (const status of STATUSES) {
      map[status].sort((a, b) => a.order - b.order);
    }
    return map;
  }, [filteredTasks]);

  const handleDragStart = (event: DragStartEvent) => {
    const taskId = decodeKanbanDragId(String(event.active.id));
    if (taskId) {
      const task = tasks.find((t) => t.id === taskId);
      setActiveDragTask(task ?? null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeTaskId = decodeKanbanDragId(String(active.id));
    if (!activeTaskId) return;

    const overId = String(over.id);

    // Dropped on a column
    if (overId.startsWith('col::')) {
      const newStatus = overId.replace('col::', '') as TaskStatus;
      updateTask(activeTaskId, { status: newStatus });
      return;
    }

    // Dropped on another card
    const overTaskId = decodeKanbanDragId(overId);
    if (!overTaskId) return;

    const activeTask = tasks.find((t) => t.id === activeTaskId);
    const overTask = tasks.find((t) => t.id === overTaskId);
    if (!activeTask || !overTask) return;

    // Move to same column if different status
    if (activeTask.status !== overTask.status) {
      updateTask(activeTaskId, { status: overTask.status });
    }

    // Reorder within column
    const columnTasks = tasksByStatus[overTask.status];
    const oldIndex = columnTasks.findIndex((t) => t.id === activeTaskId);
    const newIndex = columnTasks.findIndex((t) => t.id === overTaskId);

    if (oldIndex !== -1 && newIndex !== -1) {
      const reordered = arrayMove(columnTasks, oldIndex, newIndex);
      reordered.forEach((t, i) => {
        updateTask(t.id, { order: i * 1000 });
      });
    }
  };

  return (
    <div className="flex flex-col h-full">
      <KanbanFilters />

      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex gap-3 p-4 flex-1 overflow-x-auto overflow-y-hidden">
          {STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={tasksByStatus[status]}
            />
          ))}
        </div>

        <DragOverlay>
          {activeDragTask ? (
            <div className="drag-ghost bg-bg-card border border-bg-border rounded-lg p-3 text-sm text-gray-100">
              {activeDragTask.title}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
