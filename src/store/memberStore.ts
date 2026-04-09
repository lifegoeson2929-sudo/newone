import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { v4 as uuidv4 } from 'uuid';
import { Member, DelegatedTask } from '../types';

interface MemberState {
  members: Member[];
  delegatedTasks: DelegatedTask[];

  addMember: (data: Omit<Member, 'id' | 'createdAt'>) => string;
  updateMember: (id: string, patch: Partial<Omit<Member, 'id' | 'createdAt'>>) => void;
  deleteMember: (id: string) => void;

  addDelegatedTask: (data: Omit<DelegatedTask, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateDelegatedTask: (id: string, patch: Partial<Omit<DelegatedTask, 'id' | 'createdAt'>>) => void;
  deleteDelegatedTask: (id: string) => void;

  setAll: (members: Member[], delegatedTasks: DelegatedTask[]) => void;
}

export const useMemberStore = create<MemberState>()(
  persist(
    immer((set) => ({
      members: [],
      delegatedTasks: [],

      addMember: (data) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        set((state) => {
          state.members.push({ ...data, id, createdAt: now });
        });
        return id;
      },

      updateMember: (id, patch) => {
        set((state) => {
          const member = state.members.find((m) => m.id === id);
          if (member) Object.assign(member, patch);
        });
      },

      deleteMember: (id) => {
        set((state) => {
          state.members = state.members.filter((m) => m.id !== id);
          state.delegatedTasks = state.delegatedTasks.filter((t) => t.memberId !== id);
        });
      },

      addDelegatedTask: (data) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        set((state) => {
          state.delegatedTasks.push({ ...data, id, createdAt: now, updatedAt: now });
        });
        return id;
      },

      updateDelegatedTask: (id, patch) => {
        set((state) => {
          const task = state.delegatedTasks.find((t) => t.id === id);
          if (task) {
            Object.assign(task, patch, { updatedAt: new Date().toISOString() });
          }
        });
      },

      deleteDelegatedTask: (id) => {
        set((state) => {
          state.delegatedTasks = state.delegatedTasks.filter((t) => t.id !== id);
        });
      },

      setAll: (members, delegatedTasks) => {
        set((state) => {
          state.members = members;
          state.delegatedTasks = delegatedTasks;
        });
      },
    })),
    {
      name: 'todoapp_members',
    }
  )
);
