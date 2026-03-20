import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/auth.api";

const LOCK_KEY = "rf12-login-lockout";

function getLockoutState(identifier) {
  const raw = localStorage.getItem(LOCK_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed.identifier !== identifier) return null;
    const now = Date.now();
    const remaining = Math.max(0, Math.ceil((parsed.expiresAt - now) / 1000));
    if (remaining <= 0) {
      localStorage.removeItem(LOCK_KEY);
      return null;
    }
    return { ...parsed, remaining };
  } catch { return null; }
}

function setLockoutState(identifier, seconds) {
  const expiresAt = Date.now() + seconds * 1000;
  localStorage.setItem(LOCK_KEY, JSON.stringify({ identifier, expiresAt }));
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [lockout, setLockout] = useState(null);

  const navigate = useNavigate();
  const currentIdentifier = email;

  // --- CORRECCIÓN: CONTADOR DINÁMICO EN TIEMPO REAL ---
  useEffect(() => {
    const checkLockout = () => {
      const state = getLockoutState(currentIdentifier);
      setLockout(state);
      
      if (!state && lockout) {
        setError("");
      }
    };

    checkLockout(); 

    const interval = setInterval(checkLockout, 1000); 

    return () => clearInterval(interval);
  }, [currentIdentifier, lockout?.remaining]); 

  const handleSubmit = async (event) => {
    if (event) event.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim() || !password) {
      setError("Debes ingresar correo y contraseña.");
      return;
    }

    if (lockout && lockout.remaining > 0) return;

    setLoading(true);
    try {
      const payload = await loginUser({ email, password });
      
      console.log("Datos recibidos del servidor:", payload);

      // --- CORRECCIÓN CLAVE: Buscamos los datos en payload.user o en payload directamente ---
      const userData = payload?.user || payload;

      let fullName = "";

      if (userData) {
        const firstName = userData.firstName || "";
        const lastName = userData.lastName || "";
        fullName = `${firstName} ${lastName}`.trim();

        // --- CAPTURA DE DATOS PARA PERFIL (Celular y Correo) ---
        // Guardamos el correo que viene del servidor o el que ingresó el usuario
        localStorage.setItem("userEmail", userData.email || email);
        
        // Buscamos 'phone' tal cual aparece en tu archivo users.json
        const phoneValue = userData.phone || "No registrado";
        localStorage.setItem("userPhone", phoneValue);
      }

      if (!fullName) {
        fullName = "Usuario";
      }

      localStorage.setItem("userName", fullName);
      localStorage.removeItem(LOCK_KEY);
      
      setMessage("Inicio de sesión exitoso.");
      navigate("/welcome");

    } catch (requestError) {
      if (requestError.isLocked || requestError.remainingSeconds) {
        const seconds = requestError.remainingSeconds || 40;
        setLockoutState(currentIdentifier, seconds);
        setLockout(getLockoutState(currentIdentifier));
        setError(""); 
      } else {
        setError(requestError.message || "Error al iniciar sesión.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <h2>Inicio de sesión</h2>
      
      {lockout && lockout.remaining > 0 && (
        <div className="lockout-message" style={{ marginBottom: '1rem', background: 'rgba(239, 68, 68, 0.1)', padding: '10px', borderRadius: '5px' }}>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#fff' }}>
            Cuenta bloqueada. Espera <strong>{lockout.remaining}</strong> segundos.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form">
        <label htmlFor="email">Correo @gmail.com</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="usuario@gmail.com"
          required
          disabled={lockout && lockout.remaining > 0}
        />

        <label htmlFor="password">Contraseña</label>
        <div className="password-field">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={lockout && lockout.remaining > 0}
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            disabled={lockout && lockout.remaining > 0}
          >
            {showPassword ? "Ocultar" : "Ver"}
          </button>
        </div>

        <button 
          type="submit" 
          disabled={loading || (lockout && lockout.remaining > 0)}
          style={{ opacity: (loading || (lockout && lockout.remaining > 0)) ? 0.6 : 1 }}
        >
          {loading ? "Ingresando..." : "Ingresar"}
        </button>
      </form>

      {error && <p className="message-error" style={{ color: '#ef4444', marginTop: '10px' }}>{error}</p>}
      {message && <p className="message" style={{ color: '#10b981', marginTop: '10px' }}>{message}</p>}

      <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <Link className="link-button" to="/register">Crear cuenta</Link>
        <Link className="link-button" to="/forgot">Olvidé mi contraseña</Link>
      </div>
    </section>
  );
}