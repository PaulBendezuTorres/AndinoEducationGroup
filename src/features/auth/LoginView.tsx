import { useState } from "react";
import { Brand, Button } from "../../shared/components/UI";
import { useAppStore } from "../../shared/context/AppStore";
import type { Page } from "../../shared/types/domain";

export function LoginView({ go }: { go: (p: Page) => void }) {
  const { login, recoverPassword } = useAppStore();
  const [mode, setMode] = useState<"login" | "recover">("login");
  const [email, setEmail] = useState("carolina@andino.edu");
  const [password, setPassword] = useState("andino2026");
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  return (
    <div className="login">
      <section className="login-story">
        <Brand large />
        <div className="login-copy">
          <h1>Gestión documental automatizada para asesoría académica</h1>
          <p>
            Centraliza los expedientes de WhatsApp Business, clasifica documentos con IA y resguarda
            cada archivo en Google Drive con trazabilidad completa.
          </p>
        </div>
      </section>
      <section className="login-access">
        {mode === "login" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = login(email, password);
              if (res.ok) {
                setFeedback(null);
                go("home");
              } else {
                setFeedback({ text: res.error ?? "Error al iniciar sesión.", ok: false });
              }
            }}
          >
            <h2>Iniciar sesión</h2>
            <p className="login-sub">Accede a la gestión documental de Andino.</p>
            <label>
              Correo electrónico
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label>
              Contraseña
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {feedback && (
              <p className="sub" style={{ color: feedback.ok ? "#15803d" : "#b91c1c" }}>
                {feedback.text}
              </p>
            )}
            <Button primary type="submit">
              Ingresar al panel
            </Button>
            <div className="head-action" style={{ marginTop: 12 }}>
              <button
                type="button"
                className="back-link"
                onClick={() => {
                  setFeedback(null);
                  setMode("recover");
                }}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>
            <p className="sub" style={{ marginTop: 14 }}>
              Acceso exclusivo para cuentas autorizadas por el Administrador.
            </p>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = recoverPassword(email);
              setFeedback({ text: res.message, ok: res.ok });
            }}
          >
            <h2>Recuperar contraseña</h2>
            <p className="login-sub">Ingresa tu correo para restablecer tu acceso.</p>
            <label>
              Correo electrónico
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            {feedback && (
              <p className="sub" style={{ color: feedback.ok ? "#15803d" : "#b91c1c" }}>
                {feedback.text}
              </p>
            )}
            <Button primary type="submit">
              Enviar instrucciones
            </Button>
            <div className="head-action" style={{ marginTop: 12 }}>
              <button
                type="button"
                className="back-link"
                onClick={() => {
                  setFeedback(null);
                  setMode("login");
                }}
              >
                Volver a iniciar sesión
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
