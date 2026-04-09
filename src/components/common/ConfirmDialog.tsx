import { Modal } from './Modal';

interface ConfirmDialogProps {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ title, message, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal onClose={onCancel} maxWidth="max-w-sm">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-100 mb-2">{title}</h2>
        <p className="text-sm text-gray-400 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button className="btn-ghost" onClick={onCancel}>
            キャンセル
          </button>
          <button className="btn-danger" onClick={onConfirm}>
            削除
          </button>
        </div>
      </div>
    </Modal>
  );
}
