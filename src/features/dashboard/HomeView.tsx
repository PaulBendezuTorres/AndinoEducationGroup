import { Badge, Button, Card, PageHead } from "../../shared/components/UI";
import { useAppStore } from "../../shared/context/AppStore";
import type { Page } from "../../shared/types/domain";
import { statusTone } from "../../shared/utils/statusTone";

export function HomeView({ go }: { go: (p: Page) => void }) {
  const { role, students, documents, alerts, setSelectedStudentId, setSelectedDocId } =
    useAppStore();
  const pendingDocs = documents.filter((d) => d.status === "Pendiente de revisión");
  const storedDocs = documents.filter((d) => d.status === "Almacenado");
  const excludedOrBlockedDocs = documents.filter(
    (d) => d.status === "Excluido de IA" || d.status === "Bloqueado (sin carpeta)",
  );
  const openAlerts = alerts.filter((a) => a.status === "Abierta");

  return (
    <>
      <PageHead
        title="Panel de control"
        subtitle="Resumen operativo de estudiantes, documentos y alertas activas."
        action={
          <Button primary onClick={() => go("students")}>
            Ver estudiantes
          </Button>
        }
      />
      <div className="metrics-grid">
        <Card className="metric">
          <small>Total estudiantes</small>
          <strong>{students.length}</strong>
          <span>
            {students.filter((s) => s.status === "Activo").length} activos ·{" "}
            {students.filter((s) => s.status === "Pendiente").length} pendientes
          </span>
        </Card>
        <Card className="metric">
          <small>Documentos almacenados</small>
          <strong>{storedDocs.length}</strong>
          <span>En Google Drive ({excludedOrBlockedDocs.length} excl./bloq.)</span>
        </Card>
        <Card className="metric">
          <small>Pendientes de revisión</small>
          <strong>{pendingDocs.length}</strong>
          <span>Requieren validación</span>
        </Card>
        <Card className="metric">
          <small>Alertas abiertas</small>
          <strong>{openAlerts.length}</strong>
          <span>Prioridad operativa</span>
        </Card>
      </div>

      <div className="home-grid">
        <Card>
          <div className="card-head">
            <h3>Estudiantes recientes</h3>
            <Button onClick={() => go("students")}>Ver todos</Button>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Estudiante</th>
                  <th>Estado</th>
                  <th>Carpeta Drive</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {students.slice(0, 5).map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.name}</strong>
                      <div className="sub">{s.phone}</div>
                    </td>
                    <td>
                      <Badge tone={statusTone(s.status)}>{s.status}</Badge>
                    </td>
                    <td>{s.driveFolder || "Sin vincular"}</td>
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
                          {s.status === "Pendiente" ? "Validar" : "Ver ficha"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <div className="card-head">
            <h3>Documentos por revisar</h3>
            <Button onClick={() => go("documents")}>Ir a documentos</Button>
          </div>
          {pendingDocs.length === 0 ? (
            <p className="sub">No hay documentos pendientes de revisión.</p>
          ) : (
            <div className="stack">
              {pendingDocs.map((d) => (
                <div key={d.id} className="row-item">
                  <div>
                    <strong>{d.fileName}</strong>
                    <div className="sub">
                      {d.studentName} · {d.category}
                    </div>
                  </div>
                  <Button
                    onClick={() => {
                      setSelectedDocId(d.id);
                      go("review");
                    }}
                  >
                    Revisar
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
