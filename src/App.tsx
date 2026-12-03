import { AlertsView } from "./features/alerts/AlertsView";
import { LoginView } from "./features/auth/LoginView";
import { HomeView } from "./features/dashboard/HomeView";
import { DocumentsView, ReviewView } from "./features/documents/DocumentsView";
import { IntegrationsView } from "./features/integrations/IntegrationsView";
import { StudentDetailView, StudentsView, ValidationView } from "./features/students/StudentsView";
import { UsersView } from "./features/users/UsersView";
import { Shell } from "./shared/components/Shell";
import { AppStoreProvider, useAppStore } from "./shared/context/AppStore";
import { useAppRouter } from "./shared/router/useAppRouter";
import type { Page } from "./shared/types/domain";

function AppContent() {
  const { currentUser, role } = useAppStore();
  const { page, go } = useAppRouter(Boolean(currentUser));

  if (!currentUser || page === "login") return <LoginView go={go} />;

  const activePage: Page =
    (role !== "Administrador" && (page === "integrations" || page === "users")) ||
    (role === "Personal" && page === "validation")
      ? "home"
      : page;

  const titles: Record<Page, string> = {
    login: "Acceso",
    home: "Inicio",
    students: "Estudiantes",
    validation: "Validar estudiante",
    student: "Ficha de estudiante",
    documents: "Documentos",
    review: "Revisión de documento",
    alerts: "Alertas",
    integrations: "Integraciones",
    users: "Usuarios",
  };

  return (
    <Shell page={activePage} go={go} breadcrumb={titles[activePage]}>
      {activePage === "home" && <HomeView go={go} />}
      {activePage === "students" && <StudentsView go={go} />}
      {activePage === "validation" && <ValidationView go={go} />}
      {activePage === "student" && <StudentDetailView go={go} />}
      {activePage === "documents" && <DocumentsView go={go} />}
      {activePage === "review" && <ReviewView go={go} />}
      {activePage === "alerts" && <AlertsView go={go} />}
      {activePage === "integrations" && <IntegrationsView />}
      {activePage === "users" && <UsersView />}
    </Shell>
  );
}

export default function App() {
  return (
    <AppStoreProvider>
      <AppContent />
    </AppStoreProvider>
  );
}
