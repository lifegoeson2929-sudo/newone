import { useState, useRef, useEffect } from 'react';
import { TaskStatus } from '../../types';
import clsx from 'clsx';

const STATUS_OPTIONS: TaskStatus[] = ['未着手', '進行中', '待機', '完了'];

const STATUS_COLORS: Record<TaskStatus, string> = {
  '未着手': 'bg-status-todo',
  '進行中': 'bg-status-inprogress',
  '待機': 'bg-status-waiting',
  '完了': 'bg-status-done',
};

const STATUS_TEXT_COLORS: Record<TaskStatus, string> = {
  '未着手': 'text-gray-400',
  '進行中': 'text-blue-400',
  '待機': 'text-amber-400',
  '完了': 'text-emerald-400',
};

interface StatusDotProps {
  status: TaskStatus;
  onChange: (status: TaskStatus) => void;
  size?: 'sm' | 'md';
}

export function StatusDot({ status, onChange, size = 'sm' }: StatusDotProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div className="relative flex-shrink-0" ref={ref}>
      <button
        className={clsx(
          'status-dot',
          STATUS_COLORS[status],
          size === 'md' ? 'w-4 h-4' : 'w-3 h-3'
        )}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        title={`ステータス: ${status}`}
      />
      {open && (
        <div className="absolute left-0 top-5 z-50 bg-bg-secondary border border-bg-border rounded-lg shadow-xl py-1 min-w-[120px]">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              className={clsx(
                'flex items-center gap-2 w-full px-3 py-1.5 text-xs hover:bg-bg-hover transition-colors',
                STATUS_TEXT_COLORS[s]
              )}
              onClick={(e) => {
                e.stopPropagation();
                onChange(s);
                setOpen(false);
              }}
            >
              <span className={clsx('w-2 h-2 rounded-full', STATUS_COLORS[s])} />
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export { STATUS_COLORS, STATUS_TEXT_COLORS };
