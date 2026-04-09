import { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { DatePicker } from '../common/DatePicker';
import { useMemberStore } from '../../store/memberStore';
import { useUiStore } from '../../store/uiStore';
import { DelegatedTaskStatus } from '../../types';
import { X, Trash2 } from 'lucide-react';

type ModalKindDelegated =
  | { type: 'delegated-task-create'; memberId: string }
  | { type: 'delegated-task-edit'; delegatedTaskId: string };

interface DelegatedTaskModalProps {
  modal: ModalKindDelegated;
  onClose: () => void;
}

const STATUS_OPTIONS: DelegatedTaskStatus[] = ['未着手', '進行中', '待機', '完了'];

export function DelegatedTaskModal({ modal, onClose }: DelegatedTaskModalProps) {
  const isEdit = modal.type === 'delegated-task-edit';
  const addDelegatedTask = useMemberStore((s) => s.addDelegatedTask);
  const updateDelegatedTask = useMemberStore((s) => s.updateDelegatedTask);
  const deleteDelegatedTask = useMemberStore((s) => s.deleteDelegatedTask);
  const delegatedTasks = useMemberStore((s) => s.delegatedTasks);
  const members = useMemberStore((s) => s.members);
  const openModal = useUiStore((s) => s.openModal);

  const [memberId, setMemberId] = useState(
    modal.type === 'delegated-task-create' ? modal.memberId : ''
  );
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState<DelegatedTaskStatus>('未着手');
  const [memo, setMemo] = useState('');

  useEffect(() => {
    if (isEdit && modal.type === 'delegated-task-edit') {
      const task = delegatedTasks.find((t) => t.id === modal.delegatedTaskId);
      if (task) {
        setMemberId(task.memberId);
        setTitle(task.title);
        setDeadline(task.deadline ?? '');
        setStatus(task.status);
        setMemo(task.memo ?? '');
      }
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !memberId) return;

    const data = {
      memberId,
      title: title.trim(),
      deadline: deadline || undefined,
      status,
      memo: memo || undefined,
    };

    if (isEdit && modal.type === 'delegated-task-edit') {
      updateDelegatedTask(modal.delegatedTaskId, data);
    } else {
      addDelegatedTask(data);
    }
    onClose();
  };

  const handleDelete = () => {
    openModal({
      type: 'confirm',
      title: '削除確認',
      message: `「${title}」を削除しますか？`,
      onConfirm: () => {
        if (modal.type === 'delegated-task-edit') deleteDelegatedTask(modal.delegatedTaskId);
        onClose();
      },
    });
  };

  return (
    <Modal onClose={onClose} maxWidth="max-w-lg">
      <form onSubmit={handleSubmit}>
        <div className="flex items-center justify-between p-4 border-b border-bg-border">
          <h2 className="font-semibold text-gray-100">
            {isEdit ? '依頼タスク編集' : '依頼タスク作成'}
          </h2>
          <div className="flex gap-2">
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

        <div className="p-4 space-y-4">
          <div>
            <label className="label">担当メンバー *</label>
            <select
              className="select"
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              required
            >
              <option value="">メンバーを選択...</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">タスク名 *</label>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="依頼タスク名..."
              autoFocus
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">期限</label>
              <DatePicker value={deadline} onChange={setDeadline} />
            </div>
            <div>
              <label className="label">ステータス</label>
              <select
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value as DelegatedTaskStatus)}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label">メモ</label>
            <textarea
              className="input h-20 resize-none"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="メモ..."
            />
          </div>
        </div>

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
