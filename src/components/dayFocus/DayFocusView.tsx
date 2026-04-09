import { useMemo } from 'react';
import { useUiStore } from '../../store/uiStore';
import { useTaskStore } from '../../store/taskStore';
import { useOccurrences } from '../../hooks/useOccurrences';
import { StatusDot } from '../common/StatusDot';
import { ProjectBadge } from '../common/ProjectBadge';
import { parseDate, formatDisplayDate, todayStr } from '../../lib/dateUtils';
import { getHolidaysInMonthSync } from '../../lib/holidays';
import { Task, TaskStatus } from '../../types';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import clsx from 'clsx';

export function DayFocusView() {
  const { selectedDate, setSelectedDate, openModal } = useUiStore((s) => ({
    selectedDate: s.selectedDate,
    setSelectedDate: s.setSelectedDate,
    openModal: s.openModal,
  }));
  const updateTask = useTaskStore((s) => s.updateTask);
  const setOccurrenceStatus = useTaskStore((s) => s.setOccurrenceStatus);
  const reorderDayTasks = useTaskStore((s) => s.reorderDayTasks);

  const date = useMemo(() => parseDate(selectedDate), [selectedDate]);

  const windowStart = useMemo(() => date, [date]);
  const windowEnd = useMemo(() => date, [date]);
  const occurrenceMap = useOccurrences(windowStart, windowEnd);
  const occurrences = occurrenceMap.get(selectedDate) ?? [];

  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const holidays = useMemo(() => getHolidaysInMonthSync(year, month), [year, month]);
  const holidayName = holidays.get(selectedDate);

  const prevDay = () => {
    const d = parseDate(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
  };

  const nextDay = () => {
    const d = parseDate(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newOrder = [...occurrences];
    [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
    reorderDayTasks(selectedDate, newOrder.map((o) => o.taskId));
  };

  const moveDown = (index: number) => {
    if (index === occurrences.length - 1) return;
    const newOrder = [...occurrences];
    [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
    reorderDayTasks(selectedDate, newOrder.map((o) => o.taskId));
  };

  const isToday = selectedDate === todayStr();

  return (
    <div className="p-4 max-w-2xl mx-auto">
      {/* Day navigation */}
      <div className="flex items-center gap-3 mb-6">
        <button className="btn-ghost p-1" onClick={prevDay}>
          <ChevronLeft size={18} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-gray-100 flex items-center gap-2">
            {formatDisplayDate(date)}
            {isToday && (
              <span className="text-xs bg-accent text-white px-2 py-0.5 rounded-full">今日</span>
            )}
            {holidayName && (
              <span className="text-xs text-red-400">{holidayName}</span>
            )}
          </h2>
          <p className="text-sm text-gray-500">{occurrences.length}件のタスク・予定</p>
        </div>
        <button className="btn-ghost p-1" onClick={nextDay}>
          <ChevronRight size={18} />
        </button>
        <div className="flex-1" />
        <button
          className="btn-primary text-xs"
          onClick={() => openModal({ type: 'task-create', date: selectedDate })}
        >
          <Plus size={14} />
          追加
        </button>
      </div>

      {/* Task list */}
      {occurrences.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          <p>この日のタスク・予定はありません</p>
        </div>
      ) : (
        <div className="space-y-2">
          {occurrences.map((occ, index) => {
            const isDone = occ.status === '完了';
            return (
              <div
                key={`${occ.taskId}-${occ.occurrenceDate}`}
                className={clsx(
                  'flex items-center gap-3 p-3 rounded-lg bg-bg-secondary border border-bg-border',
                  'hover:border-gray-600 transition-colors cursor-pointer',
                  isDone && 'opacity-60'
                )}
                onClick={() =>
                  openModal(
                    occ.type === 'task'
                      ? { type: 'task-edit', taskId: occ.taskId }
                      : { type: 'event-edit', taskId: occ.taskId }
                  )
                }
              >
                {occ.type === 'task' && occ.status && (
                  <StatusDot
                    status={occ.status}
                    onChange={(s) => {
                      if (occ.isRecurring) {
                        setOccurrenceStatus(occ.taskId, occ.occurrenceDate, s);
                      } else {
                        updateTask(occ.taskId, { status: s });
                      }
                    }}
                    size="md"
                  />
                )}
                {occ.type === 'event' && (
                  <span className="w-3 h-3 rounded-full bg-emerald-500 flex-shrink-0" />
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={clsx(
                        'text-sm font-medium truncate',
                        isDone ? 'line-through text-gray-500' : 'text-gray-100'
                      )}
                    >
                      {occ.title}
                    </span>
                    {occ.isRecurring && (
                      <span className="text-gray-600 text-xs">↻</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    {occ.startTime && (
                      <span className="text-xs text-gray-500">{occ.startTime}</span>
                    )}
                    {occ.projectId && (
                      <ProjectBadge projectId={occ.projectId} />
                    )}
                  </div>
                </div>

                {/* Reorder buttons */}
                <div className="flex flex-col gap-0.5">
                  <button
                    className="text-gray-600 hover:text-gray-300 disabled:opacity-20 text-xs"
                    disabled={index === 0}
                    onClick={(e) => { e.stopPropagation(); moveUp(index); }}
                  >↑</button>
                  <button
                    className="text-gray-600 hover:text-gray-300 disabled:opacity-20 text-xs"
                    disabled={index === occurrences.length - 1}
                    onClick={(e) => { e.stopPropagation(); moveDown(index); }}
                  >↓</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
