import { ChevronLeft, ChevronRight, Download, Upload, Plus } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useUiStore } from '../../store/uiStore';
import { useTaskStore } from '../../store/taskStore';
import { useProjectStore } from '../../store/projectStore';
import { useMemberStore } from '../../store/memberStore';
import { formatDisplayMonth } from '../../lib/dateUtils';
import { exportToJson, importFromJson } from '../../lib/storage';
import { useRef } from 'react';

export function Header() {
  const location = useLocation();
  const { calendarYear, calendarMonth, setCalendarMonth, openModal, todayStr } = useUiStore((s) => ({
    calendarYear: s.calendarYear,
    calendarMonth: s.calendarMonth,
    setCalendarMonth: s.setCalendarMonth,
    openModal: s.openModal,
    todayStr: s.selectedDate,
  }));

  const tasks = useTaskStore((s) => s.tasks);
  const events = useTaskStore((s) => s.events);
  const projects = useProjectStore((s) => s.projects);
  const members = useMemberStore((s) => s.members);
  const delegatedTasks = useMemberStore((s) => s.delegatedTasks);
  const { setAll: setAllTasks } = useTaskStore();
  const { setAll: setAllProjects } = useProjectStore();
  const { setAll: setAllMembers } = useMemberStore();

  const importRef = useRef<HTMLInputElement>(null);
  const isCalendar = location.pathname === '/calendar';

  const prevMonth = () => {
    if (calendarMonth === 1) setCalendarMonth(calendarYear - 1, 12);
    else setCalendarMonth(calendarYear, calendarMonth - 1);
  };

  const nextMonth = () => {
    if (calendarMonth === 12) setCalendarMonth(calendarYear + 1, 1);
    else setCalendarMonth(calendarYear, calendarMonth + 1);
  };

  const goToday = () => {
    const now = new Date();
    setCalendarMonth(now.getFullYear(), now.getMonth() + 1);
  };

  const handleExport = () => {
    exportToJson({ tasks, events, projects, members, delegatedTasks });
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await importFromJson(file);
      setAllTasks(data.tasks ?? [], data.events ?? []);
      setAllProjects(data.projects ?? []);
      setAllMembers(data.members ?? [], data.delegatedTasks ?? []);
      alert('インポートが完了しました');
    } catch (err: any) {
      alert(err.message ?? 'インポートに失敗しました');
    }
    e.target.value = '';
  };

  const PAGE_TITLES: Record<string, string> = {
    '/calendar': 'カレンダー',
    '/kanban': 'カンバン',
    '/day-focus': '選択日フォーカス',
    '/overdue': '期限切れタスク',
    '/delegated': '他メンバー依頼タスク',
    '/project-status': 'プロジェクト状態',
  };

  return (
    <header className="h-12 bg-bg-secondary border-b border-bg-border flex items-center px-4 gap-3 flex-shrink-0">
      {/* Calendar navigation or page title */}
      {isCalendar ? (
        <div className="flex items-center gap-2">
          <button className="btn-ghost p-1" onClick={prevMonth}>
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-semibold text-gray-200 min-w-[120px] text-center">
            {formatDisplayMonth(new Date(calendarYear, calendarMonth - 1))}
          </span>
          <button className="btn-ghost p-1" onClick={nextMonth}>
            <ChevronRight size={16} />
          </button>
          <button className="btn-ghost text-xs" onClick={goToday}>
            今日
          </button>
        </div>
      ) : (
        <h2 className="text-sm font-semibold text-gray-200">
          {PAGE_TITLES[location.pathname] ?? ''}
        </h2>
      )}

      <div className="flex-1" />

      {/* Quick add */}
      <button
        className="btn-primary text-xs"
        onClick={() => openModal({ type: 'task-create' })}
      >
        <Plus size={14} />
        タスク追加
      </button>

      {/* Export / Import */}
      <button className="btn-ghost p-1.5" onClick={handleExport} title="エクスポート">
        <Download size={15} />
      </button>
      <button
        className="btn-ghost p-1.5"
        onClick={() => importRef.current?.click()}
        title="インポート"
      >
        <Upload size={15} />
      </button>
      <input
        ref={importRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleImport}
      />
    </header>
  );
}
