export const EVENTS_PROJECT_ID = '予定';

export interface Project {
  id: string;
  name: string;
  color: string; // hex
  overview?: string;
  deadline?: string; // ISO date
  memo?: string;
  createdAt: string;
  updatedAt: string;
}

export const EVENTS_PROJECT: Project = {
  id: EVENTS_PROJECT_ID,
  name: '予定',
  color: '#10b981',
  createdAt: '',
  updatedAt: '',
};
