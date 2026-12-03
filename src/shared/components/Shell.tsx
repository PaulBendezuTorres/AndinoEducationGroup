import { useState, type ReactNode } from "react";
import { SprintBar } from "../../features/sprintBar/SprintBar";
import { useAppStore } from "../context/AppStore";
import type { Page } from "../types/domain";
import { Badge, Brand, Icon, icons } from "./UI";

const navItems: { page: Page; label: string; icon: keyof typeof icons }[] = [
  { page: "home", label: "Inicio", icon: "home" },
  { page: "students", label: "Estudiantes", icon: "students" },
  { page: "documents", label: "Documentos", icon: "files" },
  { page: "alerts", label: "Alertas", icon: "bell" },
  { page: "integrations", label: "Integraciones", icon: "plug" },
  { page: "users", label: "Usuarios", icon: "shield" },
];

function Sidebar({ page, go }: { page: Page; go: (page: Page) => void }) {
  const { role, alerts, currentUser } = useAppStore();
  const openAlerts = alerts.filter((a) => a.status === "Abierta").length;
  const active =
    page === "validation" || page === "student"
      ? "students"
      : page === "review"
        ? "documents"
        : page;

  const visibleNav = navItems.filter((item) => {
    if (role !== "Administrador" && (item.page === "integrations" || item.page === "users")) {
      return false;
    }
    return true;
  });

  return (
    <aside className="sidebar">
      <Brand />
      <div className="side-label">GESTIÓN DOCUMENTAL</div>
      <nav>
        {visibleNav.map((item, index) => (
          <button
            type="button"
            key={`${item.label}-${index}`}
            className={active === item.page ? "active" : ""}
            onClick={() => go(item.page)}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
            {item.label === "Alertas" && openAlerts > 0 && (
              <Badge tone="amber">{openAlerts}</Badge>
            )}
          </button>
        ))}
      </nav>
      <div className="side-bottom">
        <div className="account">
          <span>{(currentUser?.name ?? role).slice(0, 2).toUpperCase()}</span>
          <div>
            <strong>{currentUser?.name ?? "Usuario"}</strong>
            <small>{role}</small>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function Shell({
  page,
  go,
  breadcrumb,
  children,
}: {
  page: Page;
  go: (page: Page) => void;
  breadcrumb: string;
  children: ReactNode;
}) {
  const { toast, clearToast, alerts, logout, currentUser, role } = useAppStore();
  const [openMenu, setOpenMenu] = useState<"none" | "notif" | "user">("none");
  const openAlerts = alerts.filter((a) => a.status === "Abierta");
  const firstName = (currentUser?.name ?? "Usuario").split(" ")[0];
  const initials = (currentUser?.name ?? role)
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <div className="app-shell">
      <Sidebar page={page} go={go} />
      <div className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Andino Education Group</span>
            <Icon name="chevron" size={14} />
            <strong>{breadcrumb}</strong>
          </div>
          <div className="topbar-actions">
            <div className="menu-anchor">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setOpenMenu(openMenu === "notif" ? "none" : "notif")}
                aria-label="Notificaciones"
              >
                <Icon name="bell" />
                {openAlerts.length > 0 && <span className="notif-dot" />}
              </button>
              {openMenu === "notif" && (
                <div className="dropdown-panel">
                  <div className="dropdown-head">
                    <span>Notificaciones</span>
                    <Badge tone={openAlerts.length > 0 ? "amber" : "green"}>
                      {openAlerts.length}
                    </Badge>
                  </div>
                  {openAlerts.length === 0 ? (
                    <p className="sub">No tienes notificaciones pendientes.</p>
                  ) : (
                    <div className="stack">
                      {openAlerts.slice(0, 3).map((a) => (
                        <button
                          type="button"
                          key={a.id}
                          className="dropdown-item"
                          onClick={() => {
                            setOpenMenu("none");
                            go("alerts");
                          }}
                        >
                          <div>
                            <strong>{a.title}</strong>
                            <div className="sub">{a.studentName}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    className="dropdown-item"
                    style={{ marginTop: 8, borderTop: "1px solid #f1f5f9", paddingTop: 10 }}
                    onClick={() => {
                      setOpenMenu("none");
                      go("alerts");
                    }}
                  >
                    <strong>Ver todas las alertas</strong>
                    <Icon name="chevron" size={14} />
                  </button>
                </div>
              )}
            </div>

            <span className="topbar-divider" />

            <div className="menu-anchor">
              <button
                type="button"
                className="user-trigger"
                onClick={() => setOpenMenu(openMenu === "user" ? "none" : "user")}
              >
                <div className="user-trigger-text">
                  <strong>Hola, {firstName}</strong>
                  <small>{role}</small>
                </div>
                <span className="avatar-circle">{initials}</span>
                <Icon name="down" size={14} />
              </button>
              {openMenu === "user" && (
                <div className="dropdown-panel narrow">
                  <div className="dropdown-head">
                    <div>
                      <div>{currentUser?.name}</div>
                      <small className="sub">{currentUser?.email}</small>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => {
                      setOpenMenu("none");
                    }}
                  >
                    Configuración de usuario
                  </button>
                  <button
                    type="button"
                    className="dropdown-item danger"
                    onClick={() => {
                      setOpenMenu("none");
                      logout();
                      go("login");
                    }}
                  >
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <SprintBar page={page} go={go} />
        <main className="page-body">{children}</main>
      </div>
      {toast && (
        <div className={`toast ${toast.tone}`}>
          <span>{toast.text}</span>
          <button type="button" onClick={clearToast}>
            Cerrar
          </button>
        </div>
      )}
    </div>
  );
}
