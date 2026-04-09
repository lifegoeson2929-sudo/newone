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
import { CalendarDay } from './CalendarDay';
import { DragOverlayCard } from '../common/DragOverlayCard';
import { useUiStore } from '../../store/uiStore';
import { useTaskStore } from '../../store/taskStore';
import { useOccurrences } from '../../hooks/useOccurrences';
import { getCalendarDays, getCalendarWindow, formatDate, isDateInCurrentMonth } from '../../lib/dateUtils';
import { getHolidaysInMonthSync } from '../../lib/holidays';
import { decodeDragId, decodeDayId } from '../../lib/dndHelpers';
import { TaskOccurrence } from '../../types';

const WEEKDAY_HEADERS = ['日', '月', '火', '水', '木', '金', '土'];

export function CalendarView() {
  const calendarYear = useUiStore((s) => s.calendarYear);
  const calendarMonth = useUiStore((s) => s.calendarMonth);
  const moveTaskDate = useTaskStore((s) => s.moveTaskDate);

  const [activeDrag, setActiveDrag] = useState<TaskOccurrence | null>(null);

  const mouseSensor = useSensor(MouseSensor, { activationConstraint: { distance: 5 } });
  const touchSensor = useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } });
  const sensors = useSensors(mouseSensor, touchSensor);

  const calendarDays = useMemo(
    () => getCalendarDays(calendarYear, calendarMonth),
    [calendarYear, calendarMonth]
  );

  const { start: windowStart, end: windowEnd } = useMemo(
    () => getCalendarWindow(calendarYear, calendarMonth),
    [calendarYear, calendarMonth]
  );

  const occurrenceMap = useOccurrences(windowStart, windowEnd);

  const holidays = useMemo(
    () => getHolidaysInMonthSync(calendarYear, calendarMonth),
    [calendarYear, calendarMonth]
  );

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as { occurrence?: TaskOccurrence };
    if (data?.occurrence) {
      setActiveDrag(data.occurrence);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDrag(null);
    const { active, over } = event;
    if (!over) return;

    const dragDecoded = decodeDragId(String(active.id));
    const dropDecoded = decodeDayId(String(over.id));

    if (!dragDecoded || !dropDecoded) return;
    if (dragDecoded.occurrenceDate === dropDecoded) return;

    moveTaskDate(dragDecoded.taskId, dropDecoded);
  };

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex flex-col h-full">
        {/* Weekday header */}
        <div className="calendar-grid border-b border-bg-border flex-shrink-0">
          {WEEKDAY_HEADERS.map((day, i) => (
            <div
              key={day}
              className={`py-2 text-center text-xs font-medium ${
                i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-500'
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div className="calendar-grid flex-1 border-t border-l border-bg-border overflow-y-auto">
          {calendarDays.map((date) => {
            const dateStr = formatDate(date);
            const occurrences = occurrenceMap.get(dateStr) ?? [];
            const isCurrentMonth = isDateInCurrentMonth(dateStr, calendarYear, calendarMonth);
            const holidayName = holidays.get(dateStr);

            return (
              <CalendarDay
                key={dateStr}
                date={date}
                occurrences={occurrences}
                isCurrentMonth={isCurrentMonth}
                holidayName={holidayName}
              />
            );
          })}
        </div>
      </div>

      <DragOverlay>
        {activeDrag ? <DragOverlayCard occurrence={activeDrag} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
