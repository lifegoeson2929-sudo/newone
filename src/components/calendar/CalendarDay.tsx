import { useDroppable } from '@dnd-kit/core';
import { TaskOccurrence } from '../../types';
import { CalendarDayTask } from './CalendarDayTask';
import { useUiStore } from '../../store/uiStore';
import { useTaskStore } from '../../store/taskStore';
import { formatDate, isDateToday, todayStr } from '../../lib/dateUtils';
import { encodeDayId } from '../../lib/dndHelpers';
import clsx from 'clsx';

interface CalendarDayProps {
  date: Date;
  occurrences: TaskOccurrence[];
  isCurrentMonth: boolean;
  holidayName?: string;
}

export function CalendarDay({ date, occurrences, isCurrentMonth, holidayName }: CalendarDayProps) {
  const dateStr = formatDate(date);
  const isToday = isDateToday(dateStr);
  const dayNum = date.getDate();
  const dayOfWeek = date.getDay(); // 0=Sun, 6=Sat

  const openModal = useUiStore((s) => s.openModal);
  const setSelectedDate = useUiStore((s) => s.setSelectedDate);
  const setActiveView = useUiStore((s) => s.setActiveView);
  const reorderDayTasks = useTaskStore((s) => s.reorderDayTasks);

  const { setNodeRef, isOver } = useDroppable({
    id: encodeDayId(dateStr),
    data: { date: dateStr },
  });

  const handleDayClick = () => {
    setSelectedDate(dateStr);
    setActiveView('day-focus');
  };

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    openModal({ type: 'task-create', date: dateStr });
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newOrder = [...occurrences];
    [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
    reorderDayTasks(dateStr, newOrder.map((o) => o.taskId));
  };

  const moveDown = (index: number) => {
    if (index === occurrences.length - 1) return;
    const newOrder = [...occurrences];
    [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
    reorderDayTasks(dateStr, newOrder.map((o) => o.taskId));
  };

  return (
    <div
      ref={setNodeRef}
      className={clsx(
        'border-r border-b border-bg-border min-h-[90px] p-1 relative group transition-colors',
        isCurrentMonth ? 'bg-bg-primary' : 'bg-bg-secondary/50',
        isOver && 'bg-accent/10',
        'cursor-pointer'
      )}
      onClick={handleDayClick}
    >
      {/* Day number */}
      <div className="flex items-center justify-between mb-1">
        <span
          className={clsx(
            'text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full flex-shrink-0',
            isToday
              ? 'bg-accent text-white'
              : dayOfWeek === 0 || holidayName
              ? 'text-red-400'
              : dayOfWeek === 6
              ? 'text-blue-400'
              : isCurrentMonth
              ? 'text-gray-300'
              : 'text-gray-600'
          )}
        >
          {dayNum}
        </span>

        {/* Holiday name */}
        {holidayName && (
          <span className="text-[9px] text-red-400 truncate ml-1 flex-1">{holidayName}</span>
        )}

        {/* Add button (shows on hover) */}
        <button
          className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 hover:text-accent"
          onClick={handleAddClick}
          title="タスクを追加"
        >
          <span className="text-sm leading-none">+</span>
        </button>
      </div>

      {/* Task list */}
      <div className="flex flex-col gap-0.5" onClick={(e) => e.stopPropagation()}>
        {occurrences.map((occ, index) => (
          <CalendarDayTask
            key={`${occ.taskId}-${occ.occurrenceDate}`}
            occurrence={occ}
            onMoveUp={() => moveUp(index)}
            onMoveDown={() => moveDown(index)}
            isFirst={index === 0}
            isLast={index === occurrences.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
