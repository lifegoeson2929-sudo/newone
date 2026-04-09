export type TaskStatus = '未着手' | '進行中' | '待機' | '完了';

export type RecurringFrequency =
  | 'none'
  | 'daily'
  | 'weekly-same'
  | 'weekly-select'
  | 'monthly'
  | 'weekday-n-days';

export interface RecurringRule {
  frequency: RecurringFrequency;
  weekdays?: number[]; // 0=Sun..6=Sat
  interval?: number;   // for weekday-n-days
  endDate?: string;    // ISO date
}

export interface Attachment {
  label: string;
  path: string;
}

export interface Task {
  id: string;
  type: 'task';
  title: string;
  startDate: string;   // 'YYYY-MM-DD'
  startTime?: string;  // 'HH:mm'
  endDate?: string;
  endTime?: string;
  memo?: string;
  attachments: Attachment[];
  status: TaskStatus;
  projectId: string;
  blocker?: string;
  recurring: RecurringRule;
  occurrenceOverrides: Record<string, { status: TaskStatus }>;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  type: 'event';
  title: string;
  startDate: string;
  startTime?: string;
  endDate?: string;
  endTime?: string;
  memo?: string;
  attachments: Attachment[];
  recurring: RecurringRule;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type TaskOrEvent = Task | CalendarEvent;

export interface TaskOccurrence {
  taskId: string;
  type: 'task' | 'event';
  occurrenceDate: string;
  isRecurring: boolean;
  title: string;
  status: TaskStatus | undefined;
  projectId: string | undefined;
  startTime?: string;
  endTime?: string;
  endDate?: string;
  order: number;
  blocker?: string;
}

export const DEFAULT_RECURRING_RULE: RecurringRule = {
  frequency: 'none',
};
