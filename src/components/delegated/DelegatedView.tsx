import { useMemberStore } from '../../store/memberStore';
import { useUiStore } from '../../store/uiStore';
import { useDelegatedTasks } from '../../hooks/useDelegatedTasks';
import { DelegatedTask, DelegatedTaskStatus } from '../../types';
import { formatDisplayDate, parseDate } from '../../lib/dateUtils';
import { Users, Plus, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';

const STATUS_COLORS: Record<DelegatedTaskStatus, string> = {
  '未着手': 'text-gray-400',
  '進行中': 'text-blue-400',
  '待機': 'text-amber-400',
  '完了': 'text-emerald-400',
};

export function DelegatedView() {
  const members = useMemberStore((s) => s.members);
  const delegatedTasks = useMemberStore((s) => s.delegatedTasks);
  const updateDelegatedTask = useMemberStore((s) => s.updateDelegatedTask);
  const openModal = useUiStore((s) => s.openModal);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const toggleCollapse = (memberId: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(memberId)) next.delete(memberId);
      else next.add(memberId);
      return next;
    });
  };

  const getTasksForMember = (memberId: string) =>
    delegatedTasks
      .filter((t) => t.memberId === memberId && t.status !== '完了')
      .sort((a, b) => {
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.localeCompare(b.deadline);
      });

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Users size={20} className="text-accent" />
          <h2 className="text-lg font-bold text-gray-100">他メンバー依頼タスク</h2>
        </div>
        <button
          className="btn-ghost text-sm"
          onClick={() => openModal({ type: 'member-create' })}
        >
          <Plus size={14} />
          メンバー追加
        </button>
      </div>

      {members.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          <p>メンバーが登録されていません</p>
          <button
            className="btn-primary mt-4 text-sm"
            onClick={() => openModal({ type: 'member-create' })}
          >
            メンバーを追加
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {members.map((member) => {
            const memberTasks = getTasksForMember(member.id);
            const isCollapsed = collapsed.has(member.id);

            return (
              <div
                key={member.id}
                className="bg-bg-secondary border border-bg-border rounded-lg overflow-hidden"
              >
                {/* Member header */}
                <div
                  className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-bg-hover transition-colors"
                  onClick={() => toggleCollapse(member.id)}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-accent/20 text-accent-light flex items-center justify-center text-sm font-bold">
                      {member.name[0]}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-100">{member.name}</p>
                      <p className="text-xs text-gray-500">
                        {member.type === 'internal' ? '社内' : '社外'}
                        {member.email && ` · ${member.email}`}
                      </p>
                    </div>
                    <span className="text-xs bg-bg-border px-1.5 py-0.5 rounded-full text-gray-400">
                      {memberTasks.length}件
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className="btn-ghost text-xs py-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal({ type: 'delegated-task-create', memberId: member.id });
                      }}
                    >
                      <Plus size={12} />
                    </button>
                    <button
                      className="btn-ghost text-xs p-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal({ type: 'member-edit', memberId: member.id });
                      }}
                    >
                      編集
                    </button>
                    {isCollapsed ? <ChevronRight size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
                  </div>
                </div>

                {/* Tasks */}
                {!isCollapsed && (
                  <div className="border-t border-bg-border divide-y divide-bg-border">
                    {memberTasks.length === 0 ? (
                      <p className="text-xs text-gray-600 px-4 py-3">未完了の依頼タスクはありません</p>
                    ) : (
                      memberTasks.map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-bg-hover transition-colors cursor-pointer"
                          onClick={() =>
                            openModal({ type: 'delegated-task-edit', delegatedTaskId: task.id })
                          }
                        >
                          <span className={clsx('text-xs font-medium', STATUS_COLORS[task.status])}>
                            ●
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-200 truncate">{task.title}</p>
                            {task.deadline && (
                              <p className="text-xs text-gray-500">
                                期限: {formatDisplayDate(parseDate(task.deadline))}
                              </p>
                            )}
                          </div>
                          <span
                            className={clsx('text-xs', STATUS_COLORS[task.status])}
                          >
                            {task.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
