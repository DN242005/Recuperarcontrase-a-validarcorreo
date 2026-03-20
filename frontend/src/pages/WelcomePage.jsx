import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function WelcomePage() {
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPhone, setUserPhone] = useState("");
  
  // Estados para el cambio de correo
  const [newEmail, setNewEmail] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ text: "", isError: false });
  
  const navigate = useNavigate();

  useEffect(() => {
    // Leemos los datos que guardamos en LoginPage
    const name = localStorage.getItem("userName");
    const email = localStorage.getItem("userEmail");
    const phone = localStorage.getItem("userPhone");

    if (!name) {
      navigate("/"); 
    } else {
      setUserName(name);
      setUserEmail(email || "No registrado");
      setUserPhone(phone || "No registrado");
    }
  }, [navigate]);

  const handleRequestChange = async () => {
    setMessage({ text: "", isError: false });
    
    try {
      const userId = localStorage.getItem("userId");
      const response = await fetch("http://localhost:4000/api/auth/change-email-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          userId, 
          currentEmail: userEmail, 
          newEmail 
        })
      });

      const data = await response.json();

      if (data.ok) {
        setMessage({ text: "✅ Enlace enviado a tu nuevo correo.", isError: false });
        setNewEmail("");
        setTimeout(() => setIsEditing(false), 3000);
      } else {
        setMessage({ text: `❌ ${data.errors[0]}`, isError: true });
      }
    } catch (err) {
      setMessage({ text: "❌ Error de conexión con el servidor.", isError: true });
    }
  };

  // Extraemos la inicial para el Avatar Dinámico
  const inicial = userName.charAt(0).toUpperCase();

  return (
    <section className="card" style={{ width: 'min(520px, 95%)', margin: '0 auto' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '20px' }}>
        {/* Avatar Dinámico */}
        <div style={{
          width: '60px',
          height: '60px',
          backgroundColor: '#ffffff20',
          borderRadius: '50%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: '#fff',
          border: '2px solid #fff',
          marginBottom: '10px'
        }}>
          {inicial}
        </div>
        
        <h2 style={{ fontSize: 'clamp(1.5rem, 5vw, 2rem)', textAlign: 'center' }}>Bienvenido</h2>
        <p style={{ textAlign: 'center', fontSize: '0.95rem' }}>
          Hola, <strong>{userName}</strong>. Has iniciado sesión correctamente.
        </p>
      </div>

      {/* Sección de Perfil corregida para ser responsiva */}
      <div style={{ 
        textAlign: 'left', 
        width: '100%', 
        padding: '15px 0', 
        borderTop: '1px solid #ffffff30',
        marginBottom: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        <p style={{ margin: '0', fontSize: '0.9rem', lineHeight: '1.4' }}>
          <strong style={{ display: 'block', opacity: 0.8, fontSize: '0.75rem', textTransform: 'uppercase' }}>Nombre completo:</strong> 
          {userName}
        </p>
        <p style={{ margin: '0', fontSize: '0.9rem', lineHeight: '1.4' }}>
          <strong style={{ display: 'block', opacity: 0.8, fontSize: '0.75rem', textTransform: 'uppercase' }}>Número de celular:</strong> 
          {userPhone}
        </p>
        <p style={{ 
          margin: '0', 
          fontSize: '0.9rem', 
          lineHeight: '1.4',
          wordBreak: 'break-all' 
        }}>
          <strong style={{ display: 'block', opacity: 0.8, fontSize: '0.75rem', textTransform: 'uppercase' }}>Correo:</strong> 
          {userEmail}
        </p>
      </div>

      {/* --- SECCIÓN DE CAMBIO DE CORREO --- */}
      <div style={{ marginBottom: '20px', padding: '15px', background: '#ffffff10', borderRadius: '15px', border: '1px solid #ffffff20' }}>
        {!isEditing ? (
          <div style={{ textAlign: 'center' }}>
            <button 
              onClick={() => setIsEditing(true)} 
              style={{ background: 'transparent', border: '1px solid #ffffff60', color: '#fff', fontSize: '0.8rem', padding: '8px 15px' }}
            >
              🔄 Cambiar correo electrónico
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <label style={{ fontSize: '0.8rem', color: '#ffffffb0' }}>Nuevo correo @gmail.com:</label>
            <input 
              type="email" 
              placeholder="ejemplo@gmail.com" 
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              style={{ padding: '10px', borderRadius: '999px', border: '1px solid #ffffff40', background: '#ffffff15', color: '#fff' }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={handleRequestChange} style={{ flex: 1, fontSize: '0.8rem', padding: '10px' }}>Enviar Verificación</button>
              <button 
                onClick={() => { setIsEditing(false); setMessage({ text: "", isError: false }); }} 
                style={{ flex: 1, background: '#ff4444', color: '#fff', fontSize: '0.8rem', border: 'none', padding: '10px' }}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
        {message.text && (
          <p style={{ 
            fontSize: '0.85rem', 
            marginTop: '12px', 
            textAlign: 'center', 
            color: message.isError ? '#fee2e2' : '#dcfce7',
            fontWeight: '600'
          }}>
            {message.text}
          </p>
        )}
      </div>

      {/* Botón original con centrado manual */}
      <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
        <button 
          onClick={() => { localStorage.clear(); navigate("/"); }}
          style={{ width: 'auto', padding: '12px 30px' }}
        >
          Cerrar sesión
        </button>
      </div>
    </section>
  );
}