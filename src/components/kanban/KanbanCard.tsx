import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '../../types';
import { StatusDot } from '../common/StatusDot';
import { ProjectBadge } from '../common/ProjectBadge';
import { useTaskStore } from '../../store/taskStore';
import { useUiStore } from '../../store/uiStore';
import { encodeKanbanDragId } from '../../lib/dndHelpers';
import { formatDisplayDate, parseDate } from '../../lib/dateUtils';
import { AlertCircle, Paperclip, RotateCcw } from 'lucide-react';
import clsx from 'clsx';

interface KanbanCardProps {
  task: Task;
}

export function KanbanCard({ task }: KanbanCardProps) {
  const updateTask = useTaskStore((s) => s.updateTask);
  const openModal = useUiStore((s) => s.openModal);

  const dragId = encodeKanbanDragId(task.id);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: dragId,
    data: { type: 'card', task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isDone = task.status === '完了';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        'bg-bg-card border border-bg-border rounded-lg p-3 cursor-pointer select-none',
        'hover:border-gray-600 transition-all',
        isDragging ? 'opacity-30' : 'opacity-100',
        isDone ? 'opacity-60' : ''
      )}
      onClick={() => openModal({ type: 'task-edit', taskId: task.id })}
      {...attributes}
      {...listeners}
    >
      {/* Header row */}
      <div className="flex items-start gap-2 mb-2">
        <StatusDot
          status={task.status}
          onChange={(s) => updateTask(task.id, { status: s })}
          size="md"
        />
        <span
          className={clsx(
            'text-sm font-medium flex-1 leading-snug',
            isDone ? 'line-through text-gray-500' : 'text-gray-100'
          )}
        >
          {task.title}
        </span>
        {task.recurring.frequency !== 'none' && (
          <RotateCcw size={12} className="text-gray-600 flex-shrink-0 mt-0.5" />
        )}
      </div>

      {/* Project badge */}
      {task.projectId && (
        <div className="mb-2">
          <ProjectBadge projectId={task.projectId} />
        </div>
      )}

      {/* Meta row */}
      <div className="flex items-center gap-3 text-xs text-gray-500">
        {task.startDate && (
          <span>{formatDisplayDate(parseDate(task.startDate))}</span>
        )}
        {task.blocker && (
          <span className="flex items-center gap-0.5 text-amber-500">
            <AlertCircle size={10} />
            ブロッカー
          </span>
        )}
        {task.attachments.length > 0 && (
          <span className="flex items-center gap-0.5">
            <Paperclip size={10} />
            {task.attachments.length}
          </span>
        )}
      </div>
    </div>
  );
}
