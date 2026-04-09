import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { v4 as uuidv4 } from 'uuid';
import { Project, EVENTS_PROJECT_ID } from '../types';

const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'project-personal',
    name: '個人',
    color: '#6366f1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

interface ProjectState {
  projects: Project[];

  addProject: (data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateProject: (id: string, patch: Partial<Omit<Project, 'id' | 'createdAt'>>) => void;
  deleteProject: (id: string) => void;

  setAll: (projects: Project[]) => void;

  getProjectById: (id: string) => Project | undefined;
}

export const useProjectStore = create<ProjectState>()(
  persist(
    immer((set, get) => ({
      projects: DEFAULT_PROJECTS,

      addProject: (data) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        set((state) => {
          state.projects.push({ ...data, id, createdAt: now, updatedAt: now });
        });
        return id;
      },

      updateProject: (id, patch) => {
        set((state) => {
          const proj = state.projects.find((p) => p.id === id);
          if (proj) {
            Object.assign(proj, patch, { updatedAt: new Date().toISOString() });
          }
        });
      },

      deleteProject: (id) => {
        if (id === EVENTS_PROJECT_ID) return; // cannot delete
        set((state) => {
          state.projects = state.projects.filter((p) => p.id !== id);
        });
      },

      setAll: (projects) => {
        set((state) => {
          state.projects = projects;
        });
      },

      getProjectById: (id) => {
        return get().projects.find((p) => p.id === id);
      },
    })),
    {
      name: 'todoapp_projects',
    }
  )
);
