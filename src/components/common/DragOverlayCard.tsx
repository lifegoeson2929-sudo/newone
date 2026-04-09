import { TaskOccurrence } from '../../types';
import { useProjectColor } from './ProjectBadge';
import { STATUS_COLORS } from './StatusDot';
import clsx from 'clsx';

interface DragOverlayCardProps {
  occurrence: TaskOccurrence;
}

export function DragOverlayCard({ occurrence }: DragOverlayCardProps) {
  const color = useProjectColor(occurrence.projectId ?? '');

  return (
    <div
      className="drag-ghost task-card text-xs px-2 py-1 rounded-md flex items-center gap-1.5"
      style={{ backgroundColor: color + '30', borderColor: color + '60', borderWidth: 1 }}
    >
      {occurrence.status && (
        <span
          className={clsx('w-2 h-2 rounded-full flex-shrink-0', STATUS_COLORS[occurrence.status])}
        />
      )}
      <span className="truncate text-gray-100">{occurrence.title}</span>
    </div>
  );
}
