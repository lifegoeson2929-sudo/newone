import { useProjectStore } from '../../store/projectStore';
import { useTaskStore } from '../../store/taskStore';
import { useUiStore } from '../../store/uiStore';
import { EVENTS_PROJECT, EVENTS_PROJECT_ID } from '../../types';
import { formatDisplayDate, parseDate, isDateBefore, todayStr } from '../../lib/dateUtils';
import { FolderKanban, Plus, Calendar, AlertCircle } from 'lucide-react';

export function ProjectStatusView() {
  const projects = useProjectStore((s) => s.projects);
  const tasks = useTaskStore((s) => s.tasks);
  const openModal = useUiStore((s) => s.openModal);
  const today = todayStr();

  const getProjectStats = (projectId: string) => {
    const projectTasks = tasks.filter((t) => t.projectId === projectId);
    const total = projectTasks.length;
    const done = projectTasks.filter((t) => t.status === '完了').length;
    const overdue = projectTasks.filter(
      (t) => t.status !== '完了' && isDateBefore(t.endDate ?? t.startDate, today)
    ).length;
    return { total, done, overdue };
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <FolderKanban size={20} className="text-accent" />
          <h2 className="text-lg font-bold text-gray-100">プロジェクト状態</h2>
        </div>
        <button
          className="btn-primary text-sm"
          onClick={() => openModal({ type: 'project-create' })}
        >
          <Plus size={14} />
          プロジェクト追加
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((project) => {
          const { total, done, overdue } = getProjectStats(project.id);
          const progress = total > 0 ? Math.round((done / total) * 100) : 0;
          const isOverDeadline =
            project.deadline && isDateBefore(project.deadline, today);

          return (
            <div
              key={project.id}
              className="bg-bg-secondary border border-bg-border rounded-xl p-4 hover:border-gray-600 transition-colors cursor-pointer"
              onClick={() => openModal({ type: 'project-edit', projectId: project.id })}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: project.color }}
                  />
                  <h3 className="font-semibold text-gray-100">{project.name}</h3>
                </div>
                {isOverDeadline && (
                  <span className="flex items-center gap-1 text-xs text-red-400">
                    <AlertCircle size={12} />
                    期限超過
                  </span>
                )}
              </div>

              {/* Overview */}
              {project.overview && (
                <p className="text-xs text-gray-400 mb-3 line-clamp-2">{project.overview}</p>
              )}

              {/* Progress bar */}
              {total > 0 && (
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>{done}/{total} 完了</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: project.color,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Meta */}
              <div className="flex items-center gap-4 text-xs text-gray-500">
                {project.deadline && (
                  <span className={`flex items-center gap-1 ${isOverDeadline ? 'text-red-400' : ''}`}>
                    <Calendar size={11} />
                    {formatDisplayDate(parseDate(project.deadline))}
                  </span>
                )}
                {overdue > 0 && (
                  <span className="text-amber-400">{overdue}件期限切れ</span>
                )}
                {total === 0 && (
                  <span className="text-gray-600">タスクなし</span>
                )}
              </div>

              {/* Memo */}
              {project.memo && (
                <p className="text-xs text-gray-600 mt-2 line-clamp-1">{project.memo}</p>
              )}
            </div>
          );
        })}

        {projects.length === 0 && (
          <div className="col-span-2 text-center py-12 text-gray-600">
            <p>プロジェクトがありません</p>
            <button
              className="btn-primary mt-4 text-sm"
              onClick={() => openModal({ type: 'project-create' })}
            >
              プロジェクトを作成
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
