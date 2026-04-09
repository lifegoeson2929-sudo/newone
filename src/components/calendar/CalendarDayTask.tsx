import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { TaskOccurrence, TaskStatus } from '../../types';
import { useTaskStore } from '../../store/taskStore';
import { useUiStore } from '../../store/uiStore';
import { StatusDot, STATUS_COLORS } from '../common/StatusDot';
import { useProjectColor } from '../common/ProjectBadge';
import { encodeDragId, canDragCalendar } from '../../lib/dndHelpers';
import clsx from 'clsx';

interface CalendarDayTaskProps {
  occurrence: TaskOccurrence;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isFirst: boolean;
  isLast: boolean;
}

export function CalendarDayTask({
  occurrence,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: CalendarDayTaskProps) {
  const tasks = useTaskStore((s) => s.tasks);
  const updateTask = useTaskStore((s) => s.updateTask);
  const setOccurrenceStatus = useTaskStore((s) => s.setOccurrenceStatus);
  const openModal = useUiStore((s) => s.openModal);

  const color = useProjectColor(occurrence.projectId ?? '');
  const canDrag = canDragCalendar(occurrence, tasks);

  const dragId = encodeDragId(occurrence.taskId, occurrence.occurrenceDate);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: dragId,
    disabled: !canDrag,
    data: { occurrence },
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  const handleStatusChange = (status: TaskStatus) => {
    if (occurrence.isRecurring) {
      setOccurrenceStatus(occurrence.taskId, occurrence.occurrenceDate, status);
    } else {
      updateTask(occurrence.taskId, { status });
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (occurrence.type === 'task') {
      openModal({ type: 'task-edit', taskId: occurrence.taskId });
    } else {
      openModal({ type: 'event-edit', taskId: occurrence.taskId });
    }
  };

  const isDone = occurrence.status === '完了';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        'group flex items-center gap-1 rounded px-1.5 py-0.5 text-xs cursor-pointer transition-all',
        isDragging ? 'opacity-30' : 'opacity-100',
        'hover:brightness-110',
        isDone ? 'opacity-50' : ''
      )}
      onClick={handleClick}
      {...(canDrag ? { ...attributes, ...listeners } : {})}
      title={occurrence.isRecurring ? '繰り返しタスク（日付変更不可）' : undefined}
    >
      {/* Left: status dot or event dot */}
      {occurrence.type === 'task' && occurrence.status ? (
        <StatusDot
          status={occurrence.status}
          onChange={handleStatusChange}
          size="sm"
        />
      ) : (
        <span
          className="w-2 h-2 rounded-full flex-shrink-0"
          style={{ backgroundColor: color }}
        />
      )}

      {/* Title */}
      <span
        className={clsx(
          'truncate flex-1',
          isDone ? 'line-through text-gray-500' : 'text-gray-200'
        )}
        style={{ color: isDone ? undefined : color + 'ee' }}
      >
        {occurrence.title}
      </span>

      {/* Time */}
      {occurrence.startTime && (
        <span className="text-gray-500 text-[10px] flex-shrink-0">{occurrence.startTime}</span>
      )}

      {/* Recurring indicator */}
      {occurrence.isRecurring && (
        <span className="text-gray-600 text-[10px] flex-shrink-0">↻</span>
      )}

      {/* Reorder buttons */}
      <div className="hidden group-hover:flex items-center gap-0.5 flex-shrink-0 ml-1">
        <button
          className="text-gray-500 hover:text-gray-200 disabled:opacity-20 leading-none"
          disabled={isFirst}
          onClick={(e) => {
            e.stopPropagation();
            onMoveUp?.();
          }}
          title="上へ"
        >
          ↑
        </button>
        <button
          className="text-gray-500 hover:text-gray-200 disabled:opacity-20 leading-none"
          disabled={isLast}
          onClick={(e) => {
            e.stopPropagation();
            onMoveDown?.();
          }}
          title="下へ"
        >
          ↓
        </button>
      </div>
    </div>
  );
}
