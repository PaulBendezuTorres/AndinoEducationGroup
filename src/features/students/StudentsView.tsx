import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Field,
  InfoBanner,
  PageHead,
} from "../../shared/components/UI";
import { useAppStore } from "../../shared/context/AppStore";
import type { Page, StudentStatus } from "../../shared/types/domain";
import { statusTone } from "../../shared/utils/statusTone";

export function StudentsView({ go }: { go: (p: Page) => void }) {
  const { role, students, setSelectedStudentId, simulateWhatsAppGroup } = useAppStore();
  const [filter, setFilter] = useState<"Todos" | StudentStatus>("Todos");
  const [query, setQuery] = useState("");
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newGroup, setNewGroup] = useState("");

  const filtered = students.filter((s) => {
    const matchesStatus = filter === "Todos" || s.status === filter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.phone.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <>
      <PageHead
        title="Estudiantes"
        subtitle="Listado de expedientes detectados desde WhatsApp Business."
        action={
          role !== "Personal" ? (
            <Button primary onClick={() => setShowNewForm((v) => !v)}>
              {showNewForm ? "Cancelar" : "+ Registrar estudiante"}
            </Button>
          ) : undefined
        }
      />
      {showNewForm && role !== "Personal" && (
        <Card className="mb-4">
          <div className="card-head">
            <h3>Registrar nuevo estudiante</h3>
          </div>
          <div className="two-col">
            <Field
              label="Nombre del estudiante"
              value={newName}
              onChange={setNewName}
              placeholder="Ej. Rodrigo Chávez (opcional: autogenerar)"
            />
            <Field
              label="Teléfono WhatsApp"
              value={newPhone}
              onChange={setNewPhone}
              placeholder="Ej. +51 988 123 456 (opcional)"
            />
            <Field
              label="Grupo de WhatsApp (origen)"
              value={newGroup}
              onChange={setNewGroup}
              placeholder="Ej. Andino | Rodrigo Chávez"
            />
          </div>
          <div className="head-action" style={{ marginTop: 12 }}>
            <Button
              primary
              onClick={() => {
                const res = simulateWhatsAppGroup({
                  name: newName,
                  phone: newPhone,
                  whatsappGroup: newGroup,
                });
                if (!res.ok) return;
                setNewName("");
                setNewPhone("");
                setNewGroup("");
                setShowNewForm(false);
                go("validation");
              }}
            >
              Crear y validar ahora
            </Button>
            <Button
              onClick={() => {
                const res = simulateWhatsAppGroup({
                  name: newName,
                  phone: newPhone,
                  whatsappGroup: newGroup,
                });
                if (!res.ok) return;
                setNewName("");
                setNewPhone("");
                setNewGroup("");
                setShowNewForm(false);
              }}
            >
              Solo agregar a Pendientes
            </Button>
          </div>
        </Card>
      )}
      <Card>
        <div className="toolbar">
          <div className="tabs">
            {(["Todos", "Pendiente", "Activo", "Inactivo"] as const).map((tab) => (
              <button
                type="button"
                key={tab}
                className={filter === tab ? "active" : ""}
                onClick={() => setFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <input
            className="search-input"
            placeholder="Buscar por nombre, teléfono o correo..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Grupo WhatsApp</th>
                <th>Destino / Programa</th>
                <th>Carpeta Drive</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.name}</strong>
                    <div className="sub">{s.phone}</div>
                  </td>
                  <td>{s.whatsappGroup}</td>
                  <td>{s.destination}</td>
                  <td>{s.driveFolder || "Sin vincular"}</td>
                  <td>
                    <Badge tone={statusTone(s.status)}>{s.status}</Badge>
                  </td>
                  <td>
                    {s.status === "Pendiente" && role === "Personal" ? (
                      <Badge tone="amber">Requiere Encargado</Badge>
                    ) : (
                      <Button
                        onClick={() => {
                          setSelectedStudentId(s.id);
                          go(s.status === "Pendiente" ? "validation" : "student");
                        }}
                      >
                        {s.status === "Pendiente" ? "Validar" : "Abrir ficha"}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

export function ValidationView({ go }: { go: (p: Page) => void }) {
  const { students, selectedStudentId, confirmAndActivateStudent } = useAppStore();
  const student = students.find((s) => s.id === selectedStudentId) ?? students[0];
  if (!student) return null;
  return (
    <ValidationForm
      key={student.id}
      student={student}
      go={go}
      confirm={confirmAndActivateStudent}
    />
  );
}

function ValidationForm({
  student,
  go,
  confirm,
}: {
  student: ReturnType<typeof useAppStore>["students"][number];
  go: (p: Page) => void;
  confirm: ReturnType<typeof useAppStore>["confirmAndActivateStudent"];
}) {
  const [name, setName] = useState(student.name);
  const [email, setEmail] = useState(student.email);
  const [phone, setPhone] = useState(student.phone);
  const [destination, setDestination] = useState(student.destination);
  const [driveFolder, setDriveFolder] = useState(student.driveFolder);
  const [participants, setParticipants] = useState(student.participants);

  return (
    <>
      <PageHead
        title={`Validar: ${student.name}`}
        subtitle="Confirma los datos del estudiante, etiqueta participantes y vincula su carpeta de Drive."
        back="Volver a Estudiantes"
        onBack={() => go("students")}
      />
      <InfoBanner>
        Mientras el estudiante esté en estado Pendiente o sin carpeta de Drive vinculada, ningún
        documento se almacenará automáticamente.
      </InfoBanner>
      <div className="two-col">
        <Card>
          <h3>Datos del estudiante</h3>
          <div className="form-grid">
            <Field label="Nombre completo" value={name} onChange={setName} />
            <Field
              label="Correo electrónico"
              value={email}
              onChange={setEmail}
              placeholder="correo@ejemplo.com"
            />
            <Field label="Teléfono" value={phone} onChange={setPhone} />
            <Field label="Destino / Programa" value={destination} onChange={setDestination} />
            <Field
              label="Carpeta de Google Drive"
              value={driveFolder}
              onChange={setDriveFolder}
              placeholder={`Andino Drive / Estudiantes / ${name}`}
            />
          </div>
          <div className="sticky-actions">
            <Button onClick={() => setDriveFolder(`Andino Drive / Estudiantes / ${name}`)}>
              Sugerir carpeta Drive
            </Button>
            <Button
              primary
              onClick={() => {
                const res = confirm(student.id, {
                  name,
                  email,
                  phone,
                  destination,
                  driveFolder,
                  participants,
                });
                if (res.ok) go("student");
              }}
            >
              Confirmar y activar
            </Button>
          </div>
        </Card>

        <Card>
          <h3>Participantes del grupo ({student.whatsappGroup})</h3>
          <div className="stack">
            {participants.map((p) => (
              <div key={p.id} className="row-item">
                <div>
                  <strong>{p.name}</strong>
                  <div className="sub">{p.phone}</div>
                </div>
                <select
                  className="select-input"
                  value={p.role}
                  onChange={(e) =>
                    setParticipants((prev) =>
                      prev.map((item) =>
                        item.id === p.id
                          ? { ...item, role: e.target.value as "Estudiante" | "Personal de Andino" }
                          : item,
                      ),
                    )
                  }
                >
                  <option value="Estudiante">Estudiante</option>
                  <option value="Personal de Andino">Personal de Andino</option>
                </select>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export function StudentDetailView({ go }: { go: (p: Page) => void }) {
  const {
    role,
    students,
    documents,
    selectedStudentId,
    deactivateStudent,
    reactivateStudent,
    simulateFileUpload,
    setSelectedDocId,
  } = useAppStore();
  const [pendingAction, setPendingAction] = useState<"deactivate" | "reactivate" | null>(null);
  const student = students.find((s) => s.id === selectedStudentId) ?? students[0];
  if (!student) return null;

  const studentDocs = documents.filter((d) => d.studentId === student.id);
  const storedCount = studentDocs.filter((d) => d.status === "Almacenado").length;
  const pendingCount = studentDocs.filter((d) => d.status === "Pendiente de revisión").length;

  return (
    <>
      <PageHead
        title={student.name}
        subtitle={`${student.destination} · ${student.phone}`}
        back="Volver a Estudiantes"
        onBack={() => go("students")}
        action={
          <div className="head-action">
            <Button onClick={() => simulateFileUpload(student.id, "Estudiante")}>
              + Recibir archivo
            </Button>
            {role !== "Personal" && student.status === "Activo" && (
              <Button danger onClick={() => setPendingAction("deactivate")}>
                Pasar a Inactivo
              </Button>
            )}
            {role !== "Personal" && student.status === "Inactivo" && (
              <Button primary onClick={() => setPendingAction("reactivate")}>
                Reactivar estudiante
              </Button>
            )}
          </div>
        }
      />

      <ConfirmDialog
        open={pendingAction !== null}
        danger={pendingAction === "deactivate"}
        title={
          pendingAction === "deactivate"
            ? `¿Pasar a ${student.name} a Inactivo?`
            : `¿Reactivar a ${student.name}?`
        }
        description={
          pendingAction === "deactivate"
            ? "Los nuevos documentos recibidos quedarán retenidos en revisión y generarán una alerta prioritaria hasta ser autorizados."
            : "El estudiante volverá a estado Activo y sus próximos documentos se clasificarán y guardarán automáticamente en Google Drive."
        }
        confirmLabel={pendingAction === "deactivate" ? "Sí, pasar a Inactivo" : "Sí, reactivar"}
        onCancel={() => setPendingAction(null)}
        onConfirm={() => {
          if (pendingAction === "deactivate") deactivateStudent(student.id);
          if (pendingAction === "reactivate") reactivateStudent(student.id);
          setPendingAction(null);
        }}
      />

      <div className="metrics-grid">
        <Card className="metric">
          <small>Estado del expediente</small>
          <div>
            <Badge tone={statusTone(student.status)}>{student.status}</Badge>
          </div>
          <span>Alta: {student.createdAt}</span>
        </Card>
        <Card className="metric">
          <small>Documentos recibidos</small>
          <strong>{studentDocs.length}</strong>
          <span>
            {storedCount} en Drive · {pendingCount} por revisar
          </span>
        </Card>
        <Card className="metric">
          <small>Grupo WhatsApp</small>
          <strong style={{ fontSize: 15 }}>{student.whatsappGroup}</strong>
          <span>{student.participants.length} participantes</span>
        </Card>
        <Card className="metric">
          <small>Carpeta Google Drive</small>
          <strong style={{ fontSize: 14 }}>{student.driveFolder || "Sin vincular"}</strong>
          <span>{student.email || "Correo sin registrar"}</span>
        </Card>
      </div>

      <div className="two-col">
        <div className="stack">
          <Card>
            <div className="card-head">
              <h3>Documentos del expediente ({studentDocs.length})</h3>
              <Badge tone={statusTone(student.status)}>{student.status}</Badge>
            </div>
            {studentDocs.length === 0 ? (
              <p className="sub">Aún no se han recibido documentos en este expediente.</p>
            ) : (
              <div className="stack">
                {studentDocs.map((d) => (
                  <div key={d.id} className="row-item">
                    <div>
                      <strong>{d.fileName}</strong>
                      <div className="sub">
                        {d.category} · {d.receivedAt}
                      </div>
                      {d.drivePath && <div className="sub">{d.drivePath}</div>}
                    </div>
                    <div className="head-action">
                      <Badge
                        tone={
                          d.status === "Almacenado"
                            ? "green"
                            : d.status === "Pendiente de revisión"
                              ? "amber"
                              : "gray"
                        }
                      >
                        {d.status}
                      </Badge>
                      {d.status === "Pendiente de revisión" && (
                        <Button
                          onClick={() => {
                            setSelectedDocId(d.id);
                            go("review");
                          }}
                        >
                          Revisar
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <div className="card-head">
              <h3>Participantes del grupo</h3>
              <Badge tone="blue">{student.participants.length}</Badge>
            </div>
            <div className="stack">
              {student.participants.map((p) => (
                <div key={p.id} className="row-item">
                  <div>
                    <strong>{p.name}</strong>
                    <div className="sub">{p.phone}</div>
                  </div>
                  <Badge tone={p.role === "Estudiante" ? "green" : "gray"}>{p.role}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card>
          <div className="card-head">
            <h3>Historial cronológico</h3>
            <Badge tone="gray">{student.timeline.length} eventos</Badge>
          </div>
          <div className="stack">
            {student.timeline.map((ev) => (
              <div
                key={ev.id}
                className="row-item"
                style={{ borderLeft: "3px solid #2b5bf5", paddingLeft: 12 }}
              >
                <div>
                  <strong>{ev.action}</strong>
                  <div className="sub">{ev.detail}</div>
                  <div className="sub">
                    {ev.timestamp} · {ev.actor}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
