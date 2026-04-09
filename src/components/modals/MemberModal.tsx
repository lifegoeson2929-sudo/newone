import { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { useMemberStore } from '../../store/memberStore';
import { useUiStore } from '../../store/uiStore';
import { MemberType } from '../../types';
import { X, Trash2 } from 'lucide-react';

type ModalKindMember =
  | { type: 'member-create' }
  | { type: 'member-edit'; memberId: string };

interface MemberModalProps {
  modal: ModalKindMember;
  onClose: () => void;
}

export function MemberModal({ modal, onClose }: MemberModalProps) {
  const isEdit = modal.type === 'member-edit';
  const addMember = useMemberStore((s) => s.addMember);
  const updateMember = useMemberStore((s) => s.updateMember);
  const deleteMember = useMemberStore((s) => s.deleteMember);
  const members = useMemberStore((s) => s.members);
  const openModal = useUiStore((s) => s.openModal);

  const [name, setName] = useState('');
  const [type, setType] = useState<MemberType>('internal');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (isEdit && modal.type === 'member-edit') {
      const member = members.find((m) => m.id === modal.memberId);
      if (member) {
        setName(member.name);
        setType(member.type);
        setEmail(member.email ?? '');
      }
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const data = {
      name: name.trim(),
      type,
      email: email || undefined,
    };

    if (isEdit && modal.type === 'member-edit') {
      updateMember(modal.memberId, data);
    } else {
      addMember(data);
    }
    onClose();
  };

  const handleDelete = () => {
    openModal({
      type: 'confirm',
      title: '削除確認',
      message: `メンバー「${name}」を削除しますか？関連する依頼タスクも削除されます。`,
      onConfirm: () => {
        if (modal.type === 'member-edit') deleteMember(modal.memberId);
        onClose();
      },
    });
  };

  return (
    <Modal onClose={onClose} maxWidth="max-w-md">
      <form onSubmit={handleSubmit}>
        <div className="flex items-center justify-between p-4 border-b border-bg-border">
          <h2 className="font-semibold text-gray-100">
            {isEdit ? 'メンバー編集' : 'メンバー追加'}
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
            <label className="label">名前 *</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="メンバー名..."
              autoFocus
              required
            />
          </div>

          <div>
            <label className="label">種別</label>
            <select
              className="select"
              value={type}
              onChange={(e) => setType(e.target.value as MemberType)}
            >
              <option value="internal">社内</option>
              <option value="external">社外</option>
            </select>
          </div>

          <div>
            <label className="label">メール（任意）</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 px-4 py-3 border-t border-bg-border">
          <button type="button" className="btn-ghost" onClick={onClose}>
            キャンセル
          </button>
          <button type="submit" className="btn-primary">
            {isEdit ? '更新' : '追加'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
