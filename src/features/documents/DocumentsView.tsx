import { useState } from "react";
import { Badge, Button, Card, Icon, InfoBanner, PageHead } from "../../shared/components/UI";
import { useAppStore } from "../../shared/context/AppStore";
import type { DocCategory, Page, StudentStatus } from "../../shared/types/domain";
import { statusTone } from "../../shared/utils/statusTone";

export function DocumentsView({ go }: { go: (p: Page) => void }) {
  const { documents, students, setSelectedDocId, setSelectedStudentId } = useAppStore();
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [categoryFilter, setCategoryFilter] = useState<"Todas" | DocCategory>("Todas");
  const [senderFilter, setSenderFilter] = useState<"Todos" | "Estudiante" | "Personal de Andino">(
    "Todos",
  );
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const filtered = documents.filter((d) => {
    const matchStatus = statusFilter === "Todos" || d.status === statusFilter;
    const matchCategory = categoryFilter === "Todas" || d.category === categoryFilter;
    const matchSender = senderFilter === "Todos" || d.senderRole === senderFilter;
    const matchQuery =
      !q ||
      d.fileName.toLowerCase().includes(q) ||
      d.studentName.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q);
    return matchStatus && matchCategory && matchSender && matchQuery;
  });

  const auditLogs = students
    .flatMap((s) =>
      s.timeline.map((ev) => ({
        ...ev,
        studentId: s.id,
        studentName: s.name,
      })),
    )
    .filter(
      (ev) =>
        !q ||
        ev.studentName.toLowerCase().includes(q) ||
        ev.action.toLowerCase().includes(q) ||
        ev.detail.toLowerCase().includes(q),
    )
    .slice(0, 12);

  return (
    <>
      <PageHead
        title="Documentos"
        subtitle="Trazabilidad completa de archivos recibidos, clasificados y almacenados."
      />
      <Card>
        <div className="toolbar">
          <div className="tabs">
            {[
              "Todos",
              "Almacenado",
              "Pendiente de revisión",
              "Excluido de IA",
              "Bloqueado (sin carpeta)",
            ].map((tab) => (
              <button
                type="button"
                key={tab}
                className={statusFilter === tab ? "active" : ""}
                onClick={() => setStatusFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="head-action">
            <input
              className="search-input"
              placeholder="Buscar archivo o estudiante..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="select-input"
              aria-label="Filtrar por categoría"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as "Todas" | DocCategory)}
            >
              <option value="Todas">Todas las categorías</option>
              <option value="Pasaporte">Pasaporte</option>
              <option value="DNI">DNI</option>
              <option value="Certificado de estudios">Certificado de estudios</option>
              <option value="Extracto bancario">Extracto bancario</option>
              <option value="Visa anterior">Visa anterior</option>
              <option value="Sin clasificar">Sin clasificar</option>
            </select>
            <select
              className="select-input"
              aria-label="Filtrar por remitente"
              value={senderFilter}
              onChange={(e) =>
                setSenderFilter(e.target.value as "Todos" | "Estudiante" | "Personal de Andino")
              }
            >
              <option value="Todos">Todos los remitentes</option>
              <option value="Estudiante">Estudiante</option>
              <option value="Personal de Andino">Personal de Andino</option>
            </select>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table table-docs">
            <thead>
              <tr>
                <th>Archivo</th>
                <th>Estudiante</th>
                <th>Remitente</th>
                <th>Categoría</th>
                <th>Estado</th>
                <th>Fecha y hora</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <span className="sub">
                      No hay documentos que coincidan con los filtros seleccionados.
                    </span>
                  </td>
                </tr>
              ) : (
                filtered.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <strong>{d.fileName}</strong>
                      {d.drivePath && <div className="sub">{d.drivePath}</div>}
                    </td>
                    <td>{d.studentName}</td>
                    <td>{d.senderRole}</td>
                    <td>
                      <div>{d.category}</div>
                      {(d.validationType || d.confidence !== undefined) && (
                        <div className="sub">
                          {d.validationType ?? "IA"}
                          {d.confidence !== undefined ? ` · ${d.confidence}%` : ""}
                        </div>
                      )}
                    </td>
                    <td>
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
                    </td>
                    <td>
                      <div>{d.receivedAt}</div>
                      {d.updatedAt !== d.receivedAt && (
                        <div className="sub">Act.: {d.updatedAt}</div>
                      )}
                    </td>
                    <td>
                      {d.status === "Pendiente de revisión" ? (
                        <Button
                          onClick={() => {
                            setSelectedDocId(d.id);
                            go("review");
                          }}
                        >
                          Revisar
                        </Button>
                      ) : (
                        <Button
                          onClick={() => {
                            setSelectedStudentId(d.studentId);
                            go("student");
                          }}
                        >
                          Ver ficha
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-4">
        <div className="card-head">
          <h3>Registro consolidado de auditoría</h3>
          <span className="sub">{auditLogs.length} eventos recientes</span>
        </div>
        <div className="table-wrap">
          <table className="table table-docs">
            <thead>
              <tr>
                <th>Fecha y hora</th>
                <th>Estudiante</th>
                <th>Acción</th>
                <th>Actor</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((ev) => (
                <tr key={`${ev.studentId}-${ev.id}`}>
                  <td>{ev.timestamp}</td>
                  <td>{ev.studentName}</td>
                  <td>
                    <strong>{ev.action}</strong>
                  </td>
                  <td>{ev.actor}</td>
                  <td>{ev.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

export function ReviewView({ go }: { go: (p: Page) => void }) {
  const { documents, students, selectedDocId, correctDocumentCategory } = useAppStore();
  const doc = documents.find((d) => d.id === selectedDocId) ?? documents[0];
  if (!doc) return null;
  const student = students.find((s) => s.id === doc.studentId);
  return (
    <ReviewForm
      key={doc.id}
      doc={doc}
      studentStatus={student?.status ?? "Activo"}
      driveFolder={student?.driveFolder ?? ""}
      go={go}
      onSave={correctDocumentCategory}
    />
  );
}

function ReviewForm({
  doc,
  studentStatus,
  driveFolder,
  go,
  onSave,
}: {
  doc: ReturnType<typeof useAppStore>["documents"][number];
  studentStatus: StudentStatus;
  driveFolder: string;
  go: (p: Page) => void;
  onSave: ReturnType<typeof useAppStore>["correctDocumentCategory"];
}) {
  const [category, setCategory] = useState<DocCategory>(doc.category);

  return (
    <>
      <PageHead
        title="Revisión de documento"
        subtitle="Confirma o corrige la categoría sugerida por la IA."
        back="Volver a Documentos"
        onBack={() => go("documents")}
      />
      {studentStatus === "Inactivo" && (
        <InfoBanner>
          Este estudiante está en estado Inactivo. Puedes corregir la categoría, pero el guardado en
          Drive requiere autorización desde Alertas por un Encargado o Administrador.
        </InfoBanner>
      )}
      {studentStatus === "Pendiente" && (
        <InfoBanner>
          Este estudiante está Pendiente de validación. El almacenamiento en Drive permanecerá
          bloqueado hasta vincular su carpeta.
        </InfoBanner>
      )}
      <div className="two-col review-grid">
        <Card>
          <div className="card-head">
            <h3>Vista previa del archivo</h3>
            <Badge tone={doc.status === "Almacenado" ? "green" : "amber"}>{doc.status}</Badge>
          </div>
          <div className="doc-preview-box">
            <div className="head-action">
              <Icon name="files" size={24} />
              <strong>{doc.fileName}</strong>
            </div>
            <div className="row-item">
              <span className="sub">Remitente</span>
              <strong>
                {doc.senderName} ({doc.senderRole})
              </strong>
            </div>
            <div className="row-item">
              <span className="sub">Fecha de recepción</span>
              <strong>{doc.receivedAt}</strong>
            </div>
            <div className="row-item">
              <span className="sub">Sugerencia IA</span>
              <Badge tone="blue">
                {doc.category} · {doc.confidence ?? 0}% confianza
              </Badge>
            </div>
          </div>
        </Card>

        <Card>
          <div className="card-head">
            <h3>Clasificación manual</h3>
            <Badge tone={statusTone(studentStatus)}>Estudiante: {studentStatus}</Badge>
          </div>
          <div className="stack">
            <div className="row-item">
              <span className="sub">Estudiante</span>
              <strong>{doc.studentName}</strong>
            </div>
            <div className="row-item">
              <span className="sub">Destino en Drive</span>
              <strong style={{ fontSize: 12.5 }}>
                {driveFolder ? `${driveFolder} / ${category}` : "Sin carpeta vinculada"}
              </strong>
            </div>
            <label className="field">
              <span>Categoría documental</span>
              <select
                className="select-input"
                value={category}
                onChange={(e) => setCategory(e.target.value as DocCategory)}
              >
                <option value="Pasaporte">Pasaporte</option>
                <option value="DNI">DNI</option>
                <option value="Certificado de estudios">Certificado de estudios</option>
                <option value="Extracto bancario">Extracto bancario</option>
                <option value="Visa anterior">Visa anterior</option>
              </select>
            </label>
            <div className="head-action">
              <Button onClick={() => go("documents")}>Cancelar</Button>
              <Button
                primary
                onClick={() => {
                  onSave(doc.id, category);
                  go("documents");
                }}
              >
                Guardar como Validación humana
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
