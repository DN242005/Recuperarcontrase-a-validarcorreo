import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function ConfirmEmailPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("verificando"); // verificando, success, error
  const navigate = useNavigate();
  const token = searchParams.get("token");

  useEffect(() => {
    const confirmChange = async () => {
      try {
        const response = await fetch("http://localhost:4000/api/auth/change-email-confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token })
        });
        const data = await response.json();

        if (data.ok) {
          setStatus("success");
          // Actualizamos el localStorage con el nuevo correo
          localStorage.setItem("userEmail", data.user.email);
          setTimeout(() => navigate("/welcome"), 3000);
        } else {
          setStatus("error");
        }
      } catch (err) {
        setStatus("error");
      }
    };

    if (token) confirmChange();
    else setStatus("error");
  }, [token, navigate]);

  return (
    <div className="container">
      <section className="card" style={{ textAlign: 'center' }}>
        {status === "verificando" && <h2>⏳ Confirmando tu nuevo correo...</h2>}
        
        {status === "success" && (
          <>
            <h2 style={{ color: '#dcfce7' }}>✅ ¡Correo actualizado!</h2>
            <p>Tu cuenta ahora está vinculada a tu nueva dirección.</p>
            <p>Redirigiendo al perfil...</p>
          </>
        )}

        {status === "error" && (
          <>
            <h2 style={{ color: '#fee2e2' }}>❌ Error de validación</h2>
            <p>El enlace es inválido, ya fue usado o ha expirado.</p>
            <button onClick={() => navigate("/welcome")}>Volver al inicio</button>
          </>
        )}
      </section>
    </div>
  );
}