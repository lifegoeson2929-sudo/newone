export type MemberType = 'internal' | 'external';
export type DelegatedTaskStatus = '未着手' | '進行中' | '待機' | '完了';

export interface Member {
  id: string;
  name: string;
  type: MemberType;
  email?: string;
  createdAt: string;
}

export interface DelegatedTask {
  id: string;
  memberId: string;
  title: string;
  deadline?: string; // ISO date
  status: DelegatedTaskStatus;
  memo?: string;
  createdAt: string;
  updatedAt: string;
}
