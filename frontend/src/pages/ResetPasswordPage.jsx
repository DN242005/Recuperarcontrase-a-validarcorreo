import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { resetPassword, validateResetToken } from "../services/auth.api";

const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = useMemo(() => searchParams.get("token") || "", [searchParams]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tokenValid, setTokenValid] = useState(false);

  useEffect(() => {
    const checkToken = async () => {
      if (!token) {
        setTokenValid(false);
        return;
      }

      try {
        await validateResetToken(token);
        setTokenValid(true);
      } catch (requestError) {
        setTokenValid(false);
        setError(requestError.message);
      }
    };

    checkToken();
  }, [token]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!tokenValid) {
      setError("El enlace no es válido o ya expiró.");
      return;
    }

    if (!strongPassword.test(password)) {
      setError(
        "La contraseña debe tener mínimo 8 caracteres, mayúscula, minúscula, número y símbolo."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("La confirmación no coincide con la nueva contraseña.");
      return;
    }

    setLoading(true);
    try {
      const payload = await resetPassword({ token, password, confirmPassword });
      setMessage(payload.message || "Contraseña actualizada correctamente.");
      setPassword("");
      setConfirmPassword("");
      setTokenValid(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <h2>Restablecer contraseña</h2>
      <p>Token detectado: {token ? (tokenValid ? "válido" : "inválido") : "faltante"}</p>
      <form onSubmit={handleSubmit} className="form">
        <label htmlFor="password">Nueva contraseña</label>
        <div className="password-field">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            required
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword((current) => !current)}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {showPassword ? "Ocultar" : "Ver"}
          </button>
        </div>
        <label htmlFor="confirmPassword">Confirmar contraseña</label>
        <div className="password-field">
          <input
            id="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            minLength={8}
            required
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowConfirmPassword((current) => !current)}
            aria-label={showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {showConfirmPassword ? "Ocultar" : "Ver"}
          </button>
        </div>
        <button type="submit" disabled={!tokenValid || loading}>
          {loading ? "Guardando..." : "Guardar contraseña"}
        </button>
      </form>
      {error ? <p className="message-error">{error}</p> : null}
      {message ? <p className="message">{message}</p> : null}
    </section>
  );
}
