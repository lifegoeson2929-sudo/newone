import { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { DatePicker } from '../common/DatePicker';
import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import { X, Trash2 } from 'lucide-react';

type ModalKindProject =
  | { type: 'project-create' }
  | { type: 'project-edit'; projectId: string };

interface ProjectModalProps {
  modal: ModalKindProject;
  onClose: () => void;
}

const PRESET_COLORS = [
  '#6366f1', '#7c3aed', '#db2777', '#dc2626', '#ea580c',
  '#ca8a04', '#16a34a', '#10b981', '#0891b2', '#2563eb',
];

export function ProjectModal({ modal, onClose }: ProjectModalProps) {
  const isEdit = modal.type === 'project-edit';
  const addProject = useProjectStore((s) => s.addProject);
  const updateProject = useProjectStore((s) => s.updateProject);
  const deleteProject = useProjectStore((s) => s.deleteProject);
  const getProjectById = useProjectStore((s) => s.getProjectById);
  const openModal = useUiStore((s) => s.openModal);

  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [overview, setOverview] = useState('');
  const [deadline, setDeadline] = useState('');
  const [memo, setMemo] = useState('');

  useEffect(() => {
    if (isEdit && modal.type === 'project-edit') {
      const project = getProjectById(modal.projectId);
      if (project) {
        setName(project.name);
        setColor(project.color);
        setOverview(project.overview ?? '');
        setDeadline(project.deadline ?? '');
        setMemo(project.memo ?? '');
      }
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const data = {
      name: name.trim(),
      color,
      overview: overview || undefined,
      deadline: deadline || undefined,
      memo: memo || undefined,
    };

    if (isEdit && modal.type === 'project-edit') {
      updateProject(modal.projectId, data);
    } else {
      addProject(data);
    }
    onClose();
  };

  const handleDelete = () => {
    openModal({
      type: 'confirm',
      title: '削除確認',
      message: `プロジェクト「${name}」を削除しますか？`,
      onConfirm: () => {
        if (modal.type === 'project-edit') deleteProject(modal.projectId);
        onClose();
      },
    });
  };

  return (
    <Modal onClose={onClose} maxWidth="max-w-lg">
      <form onSubmit={handleSubmit}>
        <div className="flex items-center justify-between p-4 border-b border-bg-border">
          <h2 className="font-semibold text-gray-100">
            {isEdit ? 'プロジェクト編集' : 'プロジェクト作成'}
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
            <label className="label">プロジェクト名 *</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="プロジェクト名..."
              autoFocus
              required
            />
          </div>

          <div>
            <label className="label">カラー</label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${
                    color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-bg-secondary' : ''
                  }`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-8 h-8 rounded-full cursor-pointer border-0 p-0 bg-transparent"
                title="カスタムカラー"
              />
            </div>
          </div>

          <div>
            <label className="label">全体期限</label>
            <DatePicker value={deadline} onChange={setDeadline} />
          </div>

          <div>
            <label className="label">概要</label>
            <textarea
              className="input h-16 resize-none"
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              placeholder="プロジェクトの概要..."
            />
          </div>

          <div>
            <label className="label">メモ</label>
            <textarea
              className="input h-16 resize-none"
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
