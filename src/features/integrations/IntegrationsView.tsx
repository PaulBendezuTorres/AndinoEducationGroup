import { useState } from "react";
import { Badge, Button, Card, ConfirmDialog, PageHead } from "../../shared/components/UI";

export function IntegrationsView() {
  const [waActive, setWaActive] = useState(true);
  const [driveVerified, setDriveVerified] = useState(true);
  const [aiThreshold, setAiThreshold] = useState("80");
  const [confirmPauseWa, setConfirmPauseWa] = useState(false);
  const [pendingThreshold, setPendingThreshold] = useState<string | null>(null);

  return (
    <>
      <PageHead
        title="Integraciones"
        subtitle="Configuración y estado operativo de WhatsApp Business, Google Drive y Gemini API."
      />
      <div className="three-col">
        <Card>
          <div className="card-head">
            <h3>WhatsApp Business</h3>
            <Badge tone={waActive ? "green" : "amber"}>
              {waActive ? "Conectado" : "Pausado"}
            </Badge>
          </div>
          <div className="stack">
            <p className="sub">Escucha en tiempo real de grupos y remitentes.</p>
            <div className="row-item">
              <span className="sub">Línea oficial</span>
              <strong>+51 999 100 200</strong>
            </div>
            <div className="row-item">
              <span className="sub">Webhook</span>
              <strong>Activo (&lt; 5 s)</strong>
            </div>
            <div className="head-action">
              <Button
                onClick={() => {
                  if (waActive) setConfirmPauseWa(true);
                  else setWaActive(true);
                }}
              >
                {waActive ? "Pausar escucha" : "Reanudar escucha"}
              </Button>
            </div>
          </div>
        </Card>

        <Card>
          <div className="card-head">
            <h3>Google Drive</h3>
            <Badge tone={driveVerified ? "green" : "amber"}>
              {driveVerified ? "Conectado" : "Pendiente"}
            </Badge>
          </div>
          <div className="stack">
            <p className="sub">Almacenamiento directo en carpetas de estudiantes.</p>
            <div className="row-item">
              <span className="sub">Cuenta</span>
              <strong>documentos@andino.edu</strong>
            </div>
            <div className="row-item">
              <span className="sub">Carpeta raíz</span>
              <strong>Andino Drive / Estudiantes</strong>
            </div>
            <div className="head-action">
              <Button onClick={() => setDriveVerified(true)}>Verificar permisos</Button>
            </div>
          </div>
        </Card>

        <Card>
          <div className="card-head">
            <h3>Clasificador IA (Gemini)</h3>
            <Badge tone="green">Activo</Badge>
          </div>
          <div className="stack">
            <p className="sub">Clasificación automática en 5 categorías documentales.</p>
            <div className="row-item">
              <span className="sub">Tiempo promedio</span>
              <strong>&lt; 10 segundos</strong>
            </div>
            <label className="field">
              <span>Umbral de confianza automática</span>
              <select
                className="select-input"
                value={aiThreshold}
                onChange={(e) => setPendingThreshold(e.target.value)}
              >
                <option value="75">75% o superior</option>
                <option value="80">80% o superior (Recomendado)</option>
                <option value="90">90% o superior (Estricto)</option>
              </select>
            </label>
          </div>
        </Card>
      </div>

      <Card>
        <div className="card-head">
          <h3>Políticas automáticas activas</h3>
          <Badge tone="blue">Seguridad documental</Badge>
        </div>
        <div className="stack">
          <div className="row-item">
            <div>
              <strong>Bloqueo sin carpeta Drive</strong>
              <div className="sub">
                Estudiantes en estado Pendiente o sin carpeta vinculada no almacenan archivos.
              </div>
            </div>
            <Badge tone="green">Activo</Badge>
          </div>
          <div className="row-item">
            <div>
              <strong>Exclusión de Personal de Andino</strong>
              <div className="sub">
                Guías o folletos enviados por asesores se marcan como Excluido de IA.
              </div>
            </div>
            <Badge tone="green">Activo</Badge>
          </div>
          <div className="row-item">
            <div>
              <strong>Retención preventiva de Inactivos</strong>
              <div className="sub">
                Documentos de estudiantes inactivos quedan en revisión y generan alerta prioritaria.
              </div>
            </div>
            <Badge tone="green">Activo</Badge>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmPauseWa}
        danger
        title="¿Pausar escucha de WhatsApp Business?"
        description="Mientras la integración esté pausada, no se recibirán ni clasificarán automáticamente nuevos archivos de grupos."
        confirmLabel="Sí, pausar escucha"
        onCancel={() => setConfirmPauseWa(false)}
        onConfirm={() => {
          setWaActive(false);
          setConfirmPauseWa(false);
        }}
      />

      <ConfirmDialog
        open={pendingThreshold !== null}
        title="¿Cambiar umbral de confianza IA?"
        description={`Se actualizará el umbral automático de Gemini a ${pendingThreshold ?? aiThreshold}% para las próximas clasificaciones.`}
        confirmLabel="Sí, actualizar umbral"
        onCancel={() => setPendingThreshold(null)}
        onConfirm={() => {
          if (pendingThreshold) setAiThreshold(pendingThreshold);
          setPendingThreshold(null);
        }}
      />
    </>
  );
}
