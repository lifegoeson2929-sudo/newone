import { Task, CalendarEvent, Project, Member, DelegatedTask } from '../types';

interface ExportData {
  version: number;
  exportedAt: string;
  tasks: Task[];
  events: CalendarEvent[];
  projects: Project[];
  members: Member[];
  delegatedTasks: DelegatedTask[];
}

export function exportToJson(data: Omit<ExportData, 'version' | 'exportedAt'>): void {
  const exportData: ExportData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    ...data,
  };

  const json = JSON.stringify(exportData, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `anyware-tasks-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importFromJson(file: File): Promise<ExportData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const data = JSON.parse(text) as ExportData;

        if (!data.version || !data.tasks || !data.projects) {
          reject(new Error('無効なバックアップファイルです'));
          return;
        }

        resolve(data);
      } catch {
        reject(new Error('JSONの解析に失敗しました'));
      }
    };
    reader.onerror = () => reject(new Error('ファイルの読み込みに失敗しました'));
    reader.readAsText(file);
  });
}
