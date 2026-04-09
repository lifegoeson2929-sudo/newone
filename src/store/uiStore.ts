import { create } from 'zustand';
import { ModalKind, ViewId, KanbanTimeFilter } from '../types';
import { todayStr } from '../lib/dateUtils';

interface UiState {
  activeView: ViewId;
  selectedDate: string; // YYYY-MM-DD - for day focus view
  calendarYear: number;
  calendarMonth: number; // 1-indexed
  activeModal: ModalKind | null;
  kanbanTimeFilter: KanbanTimeFilter;
  kanbanProjectFilter: string; // '' = all
  activeDragData: any | null; // data for DragOverlay

  setActiveView: (view: ViewId) => void;
  setSelectedDate: (date: string) => void;
  setCalendarMonth: (year: number, month: number) => void;
  openModal: (modal: ModalKind) => void;
  closeModal: () => void;
  setKanbanTimeFilter: (filter: KanbanTimeFilter) => void;
  setKanbanProjectFilter: (projectId: string) => void;
  setActiveDragData: (data: any | null) => void;
}

const now = new Date();

export const useUiStore = create<UiState>()((set) => ({
  activeView: 'calendar',
  selectedDate: todayStr(),
  calendarYear: now.getFullYear(),
  calendarMonth: now.getMonth() + 1,
  activeModal: null,
  kanbanTimeFilter: 'all',
  kanbanProjectFilter: '',
  activeDragData: null,

  setActiveView: (view) => set({ activeView: view }),
  setSelectedDate: (date) => set({ selectedDate: date }),
  setCalendarMonth: (year, month) => set({ calendarYear: year, calendarMonth: month }),
  openModal: (modal) => set({ activeModal: modal }),
  closeModal: () => set({ activeModal: null }),
  setKanbanTimeFilter: (filter) => set({ kanbanTimeFilter: filter }),
  setKanbanProjectFilter: (projectId) => set({ kanbanProjectFilter: projectId }),
  setActiveDragData: (data) => set({ activeDragData: data }),
}));
