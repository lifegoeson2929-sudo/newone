import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { AppShell } from './components/layout/AppShell';
import { CalendarPage } from './pages/CalendarPage';
import { KanbanPage } from './pages/KanbanPage';
import { DayFocusPage } from './pages/DayFocusPage';
import { OverduePage } from './pages/OverduePage';
import { DelegatedPage } from './pages/DelegatedPage';
import { ProjectStatusPage } from './pages/ProjectStatusPage';
import { TaskModal } from './components/modals/TaskModal';
import { ProjectModal } from './components/modals/ProjectModal';
import { MemberModal } from './components/modals/MemberModal';
import { DelegatedTaskModal } from './components/modals/DelegatedTaskModal';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { useUiStore } from './store/uiStore';
import { useStorageSync } from './hooks/useStorageSync';

function ModalLayer() {
  const { activeModal, closeModal } = useUiStore();

  if (!activeModal) return null;

  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return null;

  let content: React.ReactNode = null;

  switch (activeModal.type) {
    case 'task-create':
    case 'task-edit':
    case 'event-create':
    case 'event-edit':
      content = <TaskModal modal={activeModal} onClose={closeModal} />;
      break;
    case 'project-create':
    case 'project-edit':
      content = <ProjectModal modal={activeModal} onClose={closeModal} />;
      break;
    case 'member-create':
    case 'member-edit':
      content = <MemberModal modal={activeModal} onClose={closeModal} />;
      break;
    case 'delegated-task-create':
    case 'delegated-task-edit':
      content = <DelegatedTaskModal modal={activeModal} onClose={closeModal} />;
      break;
    case 'confirm':
      content = (
        <ConfirmDialog
          title={activeModal.title}
          message={activeModal.message}
          onConfirm={() => {
            activeModal.onConfirm();
            closeModal();
          }}
          onCancel={closeModal}
        />
      );
      break;
  }

  return createPortal(content, modalRoot);
}

export default function App() {
  useStorageSync();

  // Close modal on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        useUiStore.getState().closeModal();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <>
      <AppShell>
        <Routes>
          <Route path="/" element={<Navigate to="/calendar" replace />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/kanban" element={<KanbanPage />} />
          <Route path="/day-focus" element={<DayFocusPage />} />
          <Route path="/overdue" element={<OverduePage />} />
          <Route path="/delegated" element={<DelegatedPage />} />
          <Route path="/project-status" element={<ProjectStatusPage />} />
        </Routes>
      </AppShell>
      <ModalLayer />
    </>
  );
}
