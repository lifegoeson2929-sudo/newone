import { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { DatePicker } from '../common/DatePicker';
import { TimePicker } from '../common/TimePicker';
import { useTaskStore } from '../../store/taskStore';
import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import {
  Task,
  CalendarEvent,
  TaskStatus,
  RecurringRule,
  Attachment,
  DEFAULT_RECURRING_RULE,
  EVENTS_PROJECT_ID,
  EVENTS_PROJECT,
} from '../../types';
import { todayStr, getWeekdayLabel } from '../../lib/dateUtils';
import { Plus, Trash2, X } from 'lucide-react';
import clsx from 'clsx';

type ModalKindTask =
  | { type: 'task-create'; date?: string }
  | { type: 'task-edit'; taskId: string }
  | { type: 'event-create'; date?: string }
  | { type: 'event-edit'; taskId: string };

interface TaskModalProps {
  modal: ModalKindTask;
  onClose: () => void;
}

const EMPTY_TASK: Omit<Task, 'id' | 'type' | 'createdAt' | 'updatedAt' | 'occurrenceOverrides'> = {
  title: '',
  startDate: todayStr(),
  attachments: [],
  status: '未着手',
  projectId: '',
  recurring: DEFAULT_RECURRING_RULE,
  order: 0,
};

const EMPTY_EVENT: Omit<CalendarEvent, 'id' | 'type' | 'createdAt' | 'updatedAt'> = {
  title: '',
  startDate: todayStr(),
  attachments: [],
  recurring: DEFAULT_RECURRING_RULE,
  order: 0,
};

const STATUS_OPTIONS: TaskStatus[] = ['未着手', '進行中', '待機', '完了'];
const RECURRING_OPTIONS = [
  { value: 'none', label: 'なし' },
  { value: 'daily', label: '毎日' },
  { value: 'weekly-same', label: '毎週（同曜日）' },
  { value: 'weekly-select', label: '毎週〇曜日選択' },
  { value: 'monthly', label: '毎月' },
  { value: 'weekday-n-days', label: '平日N日ごと' },
];

export function TaskModal({ modal, onClose }: TaskModalProps) {
  const isEvent = modal.type === 'event-create' || modal.type === 'event-edit';
  const isEdit = modal.type === 'task-edit' || modal.type === 'event-edit';

  const tasks = useTaskStore((s) => s.tasks);
  const events = useTaskStore((s) => s.events);
  const addTask = useTaskStore((s) => s.addTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const addEvent = useTaskStore((s) => s.addEvent);
  const updateEvent = useTaskStore((s) => s.updateEvent);
  const deleteEvent = useTaskStore((s) => s.deleteEvent);
  const projects = useProjectStore((s) => s.projects);
  const openModal = useUiStore((s) => s.openModal);

  // Initialize form state
  const [formType, setFormType] = useState<'task' | 'event'>(isEvent ? 'event' : 'task');
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState(
    ('date' in modal && modal.date) ? modal.date : todayStr()
  );
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [memo, setMemo] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [status, setStatus] = useState<TaskStatus>('未着手');
  const [projectId, setProjectId] = useState('');
  const [blocker, setBlocker] = useState('');
  const [recurring, setRecurring] = useState<RecurringRule>(DEFAULT_RECURRING_RULE);

  // Load existing data for edit
  useEffect(() => {
    if (modal.type === 'task-edit') {
      const task = tasks.find((t) => t.id === modal.taskId);
      if (task) {
        setFormType('task');
        setTitle(task.title);
        setStartDate(task.startDate);
        setStartTime(task.startTime ?? '');
        setEndDate(task.endDate ?? '');
        setEndTime(task.endTime ?? '');
        setMemo(task.memo ?? '');
        setAttachments(task.attachments);
        setStatus(task.status);
        setProjectId(task.projectId);
        setBlocker(task.blocker ?? '');
        setRecurring(task.recurring);
      }
    } else if (modal.type === 'event-edit') {
      const event = events.find((e) => e.id === modal.taskId);
      if (event) {
        setFormType('event');
        setTitle(event.title);
        setStartDate(event.startDate);
        setStartTime(event.startTime ?? '');
        setEndDate(event.endDate ?? '');
        setEndTime(event.endTime ?? '');
        setMemo(event.memo ?? '');
        setAttachments(event.attachments);
        setRecurring(event.recurring);
      }
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const commonData = {
      title: title.trim(),
      startDate,
      startTime: startTime || undefined,
      endDate: endDate || undefined,
      endTime: endTime || undefined,
      memo: memo || undefined,
      attachments,
      recurring,
      order: 0,
    };

    if (formType === 'task') {
      const taskData = {
        ...commonData,
        status,
        projectId,
        blocker: blocker || undefined,
      };

      if (modal.type === 'task-edit') {
        updateTask(modal.taskId, taskData);
      } else {
        addTask(taskData);
      }
    } else {
      if (modal.type === 'event-edit') {
        updateEvent(modal.taskId, commonData);
      } else {
        addEvent(commonData);
      }
    }

    onClose();
  };

  const handleDelete = () => {
    openModal({
      type: 'confirm',
      title: '削除確認',
      message: `「${title}」を削除しますか？この操作は取り消せません。`,
      onConfirm: () => {
        if (modal.type === 'task-edit') deleteTask(modal.taskId);
        else if (modal.type === 'event-edit') deleteEvent(modal.taskId);
        onClose();
      },
    });
  };

  const addAttachment = () => {
    setAttachments((prev) => [...prev, { label: '', path: '' }]);
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const updateAttachment = (index: number, field: 'label' | 'path', value: string) => {
    setAttachments((prev) =>
      prev.map((a, i) => (i === index ? { ...a, [field]: value } : a))
    );
  };

  const toggleWeekday = (dow: number) => {
    const current = recurring.weekdays ?? [];
    const next = current.includes(dow)
      ? current.filter((d) => d !== dow)
      : [...current, dow].sort();
    setRecurring((r) => ({ ...r, weekdays: next }));
  };

  return (
    <Modal onClose={onClose} maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-bg-border">
          <div className="flex gap-2">
            <button
              type="button"
              className={clsx(
                'px-3 py-1 rounded text-sm font-medium transition-colors',
                formType === 'task'
                  ? 'bg-accent text-white'
                  : 'text-gray-400 hover:text-gray-200'
              )}
              onClick={() => setFormType('task')}
            >
              タスク
            </button>
            <button
              type="button"
              className={clsx(
                'px-3 py-1 rounded text-sm font-medium transition-colors',
                formType === 'event'
                  ? 'bg-emerald-600 text-white'
                  : 'text-gray-400 hover:text-gray-200'
              )}
              onClick={() => setFormType('event')}
            >
              予定
            </button>
          </div>
          <div className="flex gap-2 items-center">
            {isEdit && (
              <button
                type="button"
                className="btn-ghost text-red-400 hover:text-red-300"
                onClick={handleDelete}
              >
                <Trash2 size={14} />
              </button>
            )}
            <button type="button" className="btn-ghost p-1" onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          {/* Title */}
          <div>
            <label className="label">タイトル *</label>
            <input
              className="input text-base"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="タイトルを入力..."
              autoFocus
              required
            />
          </div>

          {/* Dates & Times */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">開始日 *</label>
              <DatePicker value={startDate} onChange={setStartDate} />
            </div>
            <div>
              <label className="label">開始時間</label>
              <TimePicker value={startTime} onChange={setStartTime} />
            </div>
            <div>
              <label className="label">終了日</label>
              <DatePicker value={endDate} onChange={setEndDate} />
            </div>
            <div>
              <label className="label">終了時間</label>
              <TimePicker value={endTime} onChange={setEndTime} />
            </div>
          </div>

          {/* Task-specific fields */}
          {formType === 'task' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">ステータス</label>
                <select
                  className="select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">プロジェクト</label>
                <select
                  className="select"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                >
                  <option value="">なし</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="label">ブロッカー</label>
                <input
                  className="input"
                  value={blocker}
                  onChange={(e) => setBlocker(e.target.value)}
                  placeholder="作業を妨げている要因..."
                />
              </div>
            </div>
          )}

          {/* Recurring */}
          <div>
            <label className="label">繰り返し</label>
            <select
              className="select mb-2"
              value={recurring.frequency}
              onChange={(e) =>
                setRecurring({
                  frequency: e.target.value as RecurringRule['frequency'],
                  weekdays: [],
                  interval: 1,
                })
              }
            >
              {RECURRING_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            {recurring.frequency === 'weekly-select' && (
              <div className="flex gap-1 mt-2">
                {[0, 1, 2, 3, 4, 5, 6].map((dow) => (
                  <button
                    key={dow}
                    type="button"
                    className={clsx(
                      'w-8 h-8 rounded-full text-xs font-medium transition-colors',
                      (recurring.weekdays ?? []).includes(dow)
                        ? 'bg-accent text-white'
                        : 'bg-bg-border text-gray-400 hover:text-gray-200'
                    )}
                    onClick={() => toggleWeekday(dow)}
                  >
                    {getWeekdayLabel(dow)}
                  </button>
                ))}
              </div>
            )}

            {recurring.frequency === 'weekday-n-days' && (
              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm text-gray-400">平日</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  className="input w-16 text-center"
                  value={recurring.interval ?? 1}
                  onChange={(e) =>
                    setRecurring((r) => ({ ...r, interval: parseInt(e.target.value) || 1 }))
                  }
                />
                <span className="text-sm text-gray-400">日ごと</span>
              </div>
            )}

            {recurring.frequency !== 'none' && (
              <div className="mt-2">
                <label className="label">繰り返し終了日</label>
                <DatePicker
                  value={recurring.endDate ?? ''}
                  onChange={(v) => setRecurring((r) => ({ ...r, endDate: v || undefined }))}
                />
              </div>
            )}
          </div>

          {/* Memo */}
          <div>
            <label className="label">メモ</label>
            <textarea
              className="input h-20 resize-none"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="メモ..."
            />
          </div>

          {/* Attachments */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="label mb-0">添付 / URL</label>
              <button
                type="button"
                className="btn-ghost text-xs py-0.5"
                onClick={addAttachment}
              >
                <Plus size={12} /> 追加
              </button>
            </div>
            {attachments.map((att, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <input
                  className="input flex-1"
                  placeholder="表示名"
                  value={att.label}
                  onChange={(e) => updateAttachment(i, 'label', e.target.value)}
                />
                <input
                  className="input flex-2"
                  placeholder="パス / URL"
                  value={att.path}
                  onChange={(e) => updateAttachment(i, 'path', e.target.value)}
                />
                <button
                  type="button"
                  className="btn-ghost p-1 text-red-400"
                  onClick={() => removeAttachment(i)}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-4 py-3 border-t border-bg-border">
          <button type="button" className="btn-ghost" onClick={onClose}>
            キャンセル
          </button>
          <button type="submit" className="btn-primary">
            {isEdit ? '更新' : '作成'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
