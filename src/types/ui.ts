export type ViewId =
  | 'calendar'
  | 'kanban'
  | 'day-focus'
  | 'overdue'
  | 'delegated'
  | 'project-status';

export type ModalKind =
  | { type: 'task-create'; date?: string }
  | { type: 'task-edit'; taskId: string }
  | { type: 'event-create'; date?: string }
  | { type: 'event-edit'; taskId: string }
  | { type: 'project-create' }
  | { type: 'project-edit'; projectId: string }
  | { type: 'member-create' }
  | { type: 'member-edit'; memberId: string }
  | { type: 'delegated-task-create'; memberId: string }
  | { type: 'delegated-task-edit'; delegatedTaskId: string }
  | { type: 'confirm'; title: string; message: string; onConfirm: () => void };

export type KanbanTimeFilter = 'all' | 'today' | 'overdue' | 'this-week' | 'this-month';
