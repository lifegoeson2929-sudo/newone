import { useNavigate, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  Columns,
  CalendarClock,
  AlertCircle,
  Users,
  FolderKanban,
  Plus,
  Settings,
} from 'lucide-react';
import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import { EVENTS_PROJECT, EVENTS_PROJECT_ID } from '../../types';
import clsx from 'clsx';

const NAV_ITEMS = [
  { path: '/calendar', label: 'カレンダー', icon: CalendarDays },
  { path: '/kanban', label: 'カンバン', icon: Columns },
  { path: '/day-focus', label: '選択日フォーカス', icon: CalendarClock },
  { path: '/overdue', label: '期限切れ', icon: AlertCircle },
  { path: '/delegated', label: '他メンバー依頼', icon: Users },
  { path: '/project-status', label: 'プロジェクト状態', icon: FolderKanban },
];

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const projects = useProjectStore((s) => s.projects);
  const openModal = useUiStore((s) => s.openModal);

  return (
    <aside className="w-56 bg-bg-secondary border-r border-bg-border flex flex-col h-full overflow-y-auto">
      {/* App Title */}
      <div className="px-4 py-4 border-b border-bg-border">
        <h1 className="text-base font-bold text-gray-100 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-accent flex items-center justify-center text-xs">✓</span>
          Anyware Tasks
        </h1>
      </div>

      {/* Navigation */}
      <nav className="px-2 py-3 flex-1">
        <p className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">ビュー</p>
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <button
            key={path}
            className={clsx('sidebar-link w-full', location.pathname === path && 'active')}
            onClick={() => navigate(path)}
          >
            <Icon size={15} />
            <span>{label}</span>
          </button>
        ))}

        {/* Projects */}
        <div className="mt-4">
          <div className="flex items-center justify-between px-2 mb-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">プロジェクト</p>
            <button
              className="text-gray-500 hover:text-gray-300 transition-colors"
              onClick={() => openModal({ type: 'project-create' })}
              title="プロジェクトを追加"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* 予定 (fixed) */}
          <div className="flex items-center gap-2 px-3 py-1.5">
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: EVENTS_PROJECT.color }}
            />
            <span className="text-xs text-gray-400">{EVENTS_PROJECT.name}</span>
          </div>

          {projects.map((project) => (
            <div
              key={project.id}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-bg-hover cursor-pointer group"
              onClick={() => openModal({ type: 'project-edit', projectId: project.id })}
            >
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: project.color }}
              />
              <span className="text-xs text-gray-400 truncate flex-1">{project.name}</span>
            </div>
          ))}
        </div>
      </nav>

      {/* Bottom */}
      <div className="px-2 py-2 border-t border-bg-border">
        <button
          className="sidebar-link w-full"
          onClick={() => openModal({ type: 'member-create' })}
        >
          <Users size={15} />
          <span>メンバー管理</span>
        </button>
      </div>
    </aside>
  );
}
