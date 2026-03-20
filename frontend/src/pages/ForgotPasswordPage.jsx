import { useState } from "react";
import { forgotPassword } from "../services/auth.api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    // Verificación solo para el correo
    if (!email.trim()) {
      setError("Debes ingresar el correo.");
      return;
    }

    setLoading(true);
    try {
      // Forzamos el método a "email" en la llamada a la API
      const payload = await forgotPassword({ email, method: "email" });
      setMessage(payload.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <h2>Recuperar contraseña</h2>
      <form onSubmit={handleSubmit} className="form">
        
        {/* Sección de radio buttons (la de la imagen) eliminada */}
        
        {/* Mostramos solo el campo de correo directamente */}
        <>
          <label htmlFor="email">Correo @gmail.com</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="usuario@gmail.com"
            required
          />
        </>
        
        <button type="submit" disabled={loading}>
          {loading ? "Enviando..." : "Enviar enlace"}
        </button>
      </form>
      {error ? <p className="message-error">{error}</p> : null}
      {message ? <p className="message">{message}</p> : null}
    </section>
  );
}