import { useEffect } from 'react';
import { useTaskStore } from '../store/taskStore';
import { useProjectStore } from '../store/projectStore';
import { useMemberStore } from '../store/memberStore';

export function useStorageSync() {
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === 'todoapp_tasks') {
        useTaskStore.persist.rehydrate();
      } else if (e.key === 'todoapp_projects') {
        useProjectStore.persist.rehydrate();
      } else if (e.key === 'todoapp_members') {
        useMemberStore.persist.rehydrate();
      }
    };

    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);
}
