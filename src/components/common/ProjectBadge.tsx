import { useProjectStore } from '../../store/projectStore';
import { EVENTS_PROJECT, EVENTS_PROJECT_ID } from '../../types';

interface ProjectBadgeProps {
  projectId: string;
  className?: string;
}

export function ProjectBadge({ projectId, className = '' }: ProjectBadgeProps) {
  const getProjectById = useProjectStore((s) => s.getProjectById);

  const project =
    projectId === EVENTS_PROJECT_ID ? EVENTS_PROJECT : getProjectById(projectId);

  if (!project) return null;

  return (
    <span
      className={`inline-flex items-center text-xs px-1.5 py-0.5 rounded font-medium ${className}`}
      style={{ backgroundColor: project.color + '33', color: project.color }}
    >
      {project.name}
    </span>
  );
}

export function useProjectColor(projectId: string): string {
  const getProjectById = useProjectStore((s) => s.getProjectById);
  if (projectId === EVENTS_PROJECT_ID) return EVENTS_PROJECT.color;
  return getProjectById(projectId)?.color ?? '#6b7280';
}
