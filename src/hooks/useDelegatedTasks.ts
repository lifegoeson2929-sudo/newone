import { useMemo } from 'react';
import { DelegatedTask } from '../types';
import { useMemberStore } from '../store/memberStore';

export function useDelegatedTasks(memberId?: string): DelegatedTask[] {
  const delegatedTasks = useMemberStore((s) => s.delegatedTasks);

  return useMemo(() => {
    const filtered = memberId
      ? delegatedTasks.filter((t) => t.memberId === memberId)
      : delegatedTasks.filter((t) => t.status !== '完了');

    return [...filtered].sort((a, b) => {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return a.deadline.localeCompare(b.deadline);
    });
  }, [delegatedTasks, memberId]);
}
