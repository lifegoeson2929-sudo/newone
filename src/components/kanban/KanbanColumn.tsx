import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, TaskStatus } from '../../types';
import { KanbanCard } from './KanbanCard';
import { useUiStore } from '../../store/uiStore';
import { encodeKanbanDragId } from '../../lib/dndHelpers';
import { Plus } from 'lucide-react';
import clsx from 'clsx';

const STATUS_COLORS: Record<TaskStatus, string> = {
  '未着手': 'text-gray-400 border-gray-700',
  '進行中': 'text-blue-400 border-blue-800',
  '待機': 'text-amber-400 border-amber-800',
  '完了': 'text-emerald-400 border-emerald-800',
};

const STATUS_DOT_COLORS: Record<TaskStatus, string> = {
  '未着手': 'bg-status-todo',
  '進行中': 'bg-status-inprogress',
  '待機': 'bg-status-waiting',
  '完了': 'bg-status-done',
};

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
}

export function KanbanColumn({ status, tasks }: KanbanColumnProps) {
  const openModal = useUiStore((s) => s.openModal);

  const { setNodeRef, isOver } = useDroppable({
    id: `col::${status}`,
    data: { type: 'column', status },
  });

  const sortableIds = tasks.map((t) => encodeKanbanDragId(t.id));

  return (
    <div className={clsx('flex flex-col min-w-0 flex-1 rounded-lg border', STATUS_COLORS[status])}>
      {/* Column header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-current border-opacity-20">
        <div className="flex items-center gap-2">
          <span className={clsx('w-2 h-2 rounded-full', STATUS_DOT_COLORS[status])} />
          <span className={clsx('text-xs font-semibold', STATUS_COLORS[status].split(' ')[0])}>
            {status}
          </span>
          <span className="text-xs text-gray-600 bg-bg-border px-1.5 rounded-full">
            {tasks.length}
          </span>
        </div>
        <button
          className="text-gray-600 hover:text-gray-300 transition-colors"
          onClick={() => openModal({ type: 'task-create' })}
          title="タスクを追加"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Cards */}
      <div
        ref={setNodeRef}
        className={clsx(
          'flex flex-col gap-2 p-2 flex-1 overflow-y-auto min-h-[200px] transition-colors',
          isOver ? 'bg-accent/5' : ''
        )}
      >
        <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <KanbanCard key={task.id} task={task} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
