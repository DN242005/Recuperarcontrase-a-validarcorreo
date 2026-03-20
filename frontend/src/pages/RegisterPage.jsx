import { useState } from "react";
import { Link } from "react-router-dom";
import { registerUser } from "../services/auth.api";

const gmailRegex = /^[^\s@]+@gmail\.com$/i;
const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export default function RegisterPage() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const validateForm = () => {
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim() || !form.phone.trim() || !form.password) {
      return "Todos los campos son obligatorios.";
    }

    if (!gmailRegex.test(form.email.trim())) {
      return "El correo debe ser válido y terminar en @gmail.com.";
    }

    if (!/^\d{10}$/.test(form.phone.trim())) {
      return "El teléfono debe tener exactamente 10 dígitos.";
    }

    if (!strongPassword.test(form.password)) {
      return "La contraseña debe tener mínimo 8 caracteres, mayúscula, minúscula, número y símbolo.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const payload = await registerUser({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        password: form.password
      });
      setMessage(payload.message || "Cuenta creada correctamente.");
      setForm({ firstName: "", lastName: "", email: "", password: "" });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <h2>Crear cuenta</h2>
      <p>Debes ingresar nombre, apellido, correo @gmail.com y contraseña segura.</p>
      <form onSubmit={handleSubmit} className="form">
        <label htmlFor="firstName">Nombre</label>
        <input
          id="firstName"
          value={form.firstName}
          onChange={(event) => updateField("firstName", event.target.value)}
          required
        />

        <label htmlFor="lastName">Apellido</label>
        <input
          id="lastName"
          value={form.lastName}
          onChange={(event) => updateField("lastName", event.target.value)}
          required
        />

        <label htmlFor="email">Correo @gmail.com</label>
        <input
          id="email"
          type="email"
          value={form.email}
          onChange={(event) => updateField("email", event.target.value)}
          placeholder="usuario@gmail.com"
          required
        />

        <label htmlFor="phone">Teléfono (10 dígitos)</label>
        <input
          id="phone"
          type="tel"
          value={form.phone}
          onChange={(event) => updateField("phone", event.target.value)}
          placeholder="2712431131"
          pattern="\d{10}"
          required
        />

        <label htmlFor="password">Contraseña</label>
        <div className="password-field">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={form.password}
            onChange={(event) => updateField("password", event.target.value)}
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

        <button type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Crear cuenta"}
        </button>
      </form>

      {error ? <p className="message-error">{error}</p> : null}
      {message ? <p className="message">{message}</p> : null}

      <Link className="link-button" to="/">
        Ya tengo cuenta
      </Link>
    </section>
  );
}
