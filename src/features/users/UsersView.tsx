import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Field,
  Icon,
  PageHead,
} from "../../shared/components/UI";
import { useAppStore } from "../../shared/context/AppStore";
import type { Role } from "../../shared/types/domain";

export function UsersView() {
  const { users, createUser, toggleUserActive } = useAppStore();
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<Role>("Personal");
  const [formError, setFormError] = useState<string | null>(null);
  const pendingUser = users.find((u) => u.id === pendingUserId);

  const openCreateModal = () => {
    setNewName("");
    setNewEmail("");
    setNewRole("Personal");
    setFormError(null);
    setCreateOpen(true);
  };

  return (
    <>
      <PageHead
        title="Usuarios y roles"
        subtitle="Control de acceso del equipo de Andino. Solo el Administrador puede crear cuentas."
        action={
          <Button primary onClick={openCreateModal}>
            + Agregar cuenta
          </Button>
        }
      />
      <Card>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <Badge>{u.role}</Badge>
                  </td>
                  <td>
                    <Badge tone={u.active ? "green" : "gray"}>
                      {u.active ? "Activo" : "Suspendido"}
                    </Badge>
                  </td>
                  <td>
                    <Button danger={u.active} onClick={() => setPendingUserId(u.id)}>
                      {u.active ? "Suspender" : "Activar"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {createOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-user-title"
          onClick={() => setCreateOpen(false)}
        >
          <form
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const res = createUser({ name: newName, email: newEmail, role: newRole });
              if (res.ok) {
                setCreateOpen(false);
              } else {
                setFormError(res.error ?? "No se pudo crear la cuenta.");
              }
            }}
          >
            <div className="modal-head">
              <div className="modal-icon">
                <Icon name="userPlus" size={18} />
              </div>
              <div>
                <h3 id="create-user-title">Nueva cuenta de equipo</h3>
                <p className="sub">
                  La cuenta quedará activa y habilitada para iniciar sesión con su correo.
                </p>
              </div>
            </div>

            <div className="stack">
              <Field
                label="Nombre completo"
                value={newName}
                onChange={(v) => {
                  setNewName(v);
                  setFormError(null);
                }}
                placeholder="Ej. Sofía Paredes"
              />
              <Field
                label="Correo corporativo"
                value={newEmail}
                onChange={(v) => {
                  setNewEmail(v);
                  setFormError(null);
                }}
                placeholder="sofia@andino.edu"
              />
              <label className="field">
                <span>Rol asignado</span>
                <select
                  className="select-input"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as Role)}
                >
                  <option value="Personal">Personal</option>
                  <option value="Encargado">Encargado</option>
                  <option value="Administrador">Administrador</option>
                </select>
              </label>
              {formError && (
                <p className="sub" style={{ color: "#b91c1c" }}>
                  {formError}
                </p>
              )}
            </div>

            <div className="modal-actions">
              <Button onClick={() => setCreateOpen(false)}>Cancelar</Button>
              <Button primary type="submit">
                Crear cuenta
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingUser)}
        danger={Boolean(pendingUser?.active)}
        title={
          pendingUser?.active
            ? `¿Suspender acceso de ${pendingUser.name}?`
            : `¿Reactivar acceso de ${pendingUser?.name ?? ""}?`
        }
        description={
          pendingUser?.active
            ? `El usuario (${pendingUser.role}) perderá acceso al sistema hasta que un Administrador vuelva a activarlo.`
            : `El usuario volverá a tener acceso al sistema con el rol ${pendingUser?.role ?? ""}.`
        }
        confirmLabel={pendingUser?.active ? "Sí, suspender" : "Sí, activar"}
        onCancel={() => setPendingUserId(null)}
        onConfirm={() => {
          if (pendingUser) toggleUserActive(pendingUser.id);
          setPendingUserId(null);
        }}
      />
    </>
  );
}
