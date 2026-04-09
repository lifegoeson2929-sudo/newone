import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { v4 as uuidv4 } from 'uuid';
import { Task, CalendarEvent, TaskStatus, DEFAULT_RECURRING_RULE } from '../types';

interface TaskState {
  tasks: Task[];
  events: CalendarEvent[];

  // Task actions
  addTask: (data: Omit<Task, 'id' | 'type' | 'createdAt' | 'updatedAt' | 'occurrenceOverrides'>) => string;
  updateTask: (id: string, patch: Partial<Omit<Task, 'id' | 'type' | 'createdAt'>>) => void;
  deleteTask: (id: string) => void;
  setOccurrenceStatus: (taskId: string, date: string, status: TaskStatus) => void;
  moveTaskDate: (taskId: string, newDate: string) => void;
  reorderDayTasks: (date: string, orderedTaskIds: string[]) => void;

  // Event actions
  addEvent: (data: Omit<CalendarEvent, 'id' | 'type' | 'createdAt' | 'updatedAt'>) => string;
  updateEvent: (id: string, patch: Partial<Omit<CalendarEvent, 'id' | 'type' | 'createdAt'>>) => void;
  deleteEvent: (id: string) => void;

  // Bulk (for import)
  setAll: (tasks: Task[], events: CalendarEvent[]) => void;
}

export const useTaskStore = create<TaskState>()(
  persist(
    immer((set) => ({
      tasks: [],
      events: [],

      addTask: (data) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        set((state) => {
          state.tasks.push({
            ...data,
            id,
            type: 'task',
            occurrenceOverrides: {},
            createdAt: now,
            updatedAt: now,
          });
        });
        return id;
      },

      updateTask: (id, patch) => {
        set((state) => {
          const task = state.tasks.find((t) => t.id === id);
          if (task) {
            Object.assign(task, patch, { updatedAt: new Date().toISOString() });
          }
        });
      },

      deleteTask: (id) => {
        set((state) => {
          state.tasks = state.tasks.filter((t) => t.id !== id);
        });
      },

      setOccurrenceStatus: (taskId, date, status) => {
        set((state) => {
          const task = state.tasks.find((t) => t.id === taskId);
          if (task) {
            task.occurrenceOverrides[date] = { status };
            task.updatedAt = new Date().toISOString();
          }
        });
      },

      moveTaskDate: (taskId, newDate) => {
        set((state) => {
          const task = state.tasks.find((t) => t.id === taskId);
          if (task && task.recurring.frequency === 'none') {
            task.startDate = newDate;
            task.updatedAt = new Date().toISOString();
          }
        });
      },

      reorderDayTasks: (date, orderedTaskIds) => {
        set((state) => {
          orderedTaskIds.forEach((id, index) => {
            const task = state.tasks.find((t) => t.id === id);
            if (task) {
              task.order = index * 1000;
              task.updatedAt = new Date().toISOString();
            }
            const event = state.events.find((e) => e.id === id);
            if (event) {
              event.order = index * 1000;
              event.updatedAt = new Date().toISOString();
            }
          });
        });
      },

      addEvent: (data) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        set((state) => {
          state.events.push({
            ...data,
            id,
            type: 'event',
            createdAt: now,
            updatedAt: now,
          });
        });
        return id;
      },

      updateEvent: (id, patch) => {
        set((state) => {
          const event = state.events.find((e) => e.id === id);
          if (event) {
            Object.assign(event, patch, { updatedAt: new Date().toISOString() });
          }
        });
      },

      deleteEvent: (id) => {
        set((state) => {
          state.events = state.events.filter((e) => e.id !== id);
        });
      },

      setAll: (tasks, events) => {
        set((state) => {
          state.tasks = tasks;
          state.events = events;
        });
      },
    })),
    {
      name: 'todoapp_tasks',
    }
  )
);
