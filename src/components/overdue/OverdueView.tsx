import { useOverdueTasks } from '../../hooks/useOverdueTasks';
import { useTaskStore } from '../../store/taskStore';
import { useUiStore } from '../../store/uiStore';
import { StatusDot } from '../common/StatusDot';
import { ProjectBadge } from '../common/ProjectBadge';
import { formatDisplayDate, parseDate, daysDiff, todayStr } from '../../lib/dateUtils';
import { AlertCircle } from 'lucide-react';
import clsx from 'clsx';

export function OverdueView() {
  const overdueTasks = useOverdueTasks();
  const updateTask = useTaskStore((s) => s.updateTask);
  const openModal = useUiStore((s) => s.openModal);

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <AlertCircle size={20} className="text-red-400" />
        <h2 className="text-lg font-bold text-gray-100">期限切れタスク</h2>
        <span className="text-xs bg-red-900/50 text-red-400 px-2 py-0.5 rounded-full">
          {overdueTasks.length}件
        </span>
      </div>

      {overdueTasks.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          <p>期限切れのタスクはありません</p>
        </div>
      ) : (
        <div className="space-y-2">
          {overdueTasks.map((task) => {
            const deadline = task.endDate ?? task.startDate;
            const daysOverdue = daysDiff(deadline, todayStr());

            return (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-bg-secondary border border-red-900/30 hover:border-red-800/50 transition-colors cursor-pointer"
                onClick={() => openModal({ type: 'task-edit', taskId: task.id })}
              >
                <StatusDot
                  status={task.status}
                  onChange={(s) => updateTask(task.id, { status: s })}
                  size="md"
                />

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-100 truncate">{task.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-red-400">
                      {formatDisplayDate(parseDate(deadline))} 期限（{daysOverdue}日超過）
                    </span>
                    {task.projectId && <ProjectBadge projectId={task.projectId} />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
