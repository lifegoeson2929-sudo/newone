import { useUiStore } from '../../store/uiStore';
import { useProjectStore } from '../../store/projectStore';
import { KanbanTimeFilter } from '../../types';
import clsx from 'clsx';

const TIME_FILTERS: { value: KanbanTimeFilter; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'today', label: '今日' },
  { value: 'overdue', label: '期限切れ' },
  { value: 'this-week', label: '今週' },
  { value: 'this-month', label: '今月' },
];

export function KanbanFilters() {
  const { kanbanTimeFilter, kanbanProjectFilter, setKanbanTimeFilter, setKanbanProjectFilter } =
    useUiStore((s) => ({
      kanbanTimeFilter: s.kanbanTimeFilter,
      kanbanProjectFilter: s.kanbanProjectFilter,
      setKanbanTimeFilter: s.setKanbanTimeFilter,
      setKanbanProjectFilter: s.setKanbanProjectFilter,
    }));
  const projects = useProjectStore((s) => s.projects);

  return (
    <div className="flex items-center gap-3 px-4 py-2 border-b border-bg-border flex-shrink-0 flex-wrap">
      {/* Time filters */}
      <div className="flex gap-1">
        {TIME_FILTERS.map(({ value, label }) => (
          <button
            key={value}
            className={clsx(
              'px-2.5 py-1 rounded text-xs font-medium transition-colors',
              kanbanTimeFilter === value
                ? 'bg-accent text-white'
                : 'text-gray-400 hover:text-gray-200 hover:bg-bg-hover'
            )}
            onClick={() => setKanbanTimeFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="w-px h-4 bg-bg-border" />

      {/* Project filter */}
      <select
        className="text-xs bg-bg-primary border border-bg-border rounded px-2 py-1 text-gray-300 focus:outline-none"
        value={kanbanProjectFilter}
        onChange={(e) => setKanbanProjectFilter(e.target.value)}
      >
        <option value="">プロジェクト: すべて</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>
    </div>
  );
}
