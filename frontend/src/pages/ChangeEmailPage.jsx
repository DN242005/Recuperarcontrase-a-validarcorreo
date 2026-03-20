import { useState } from "react";

export default function ChangeEmailPage() {
  const [newEmail, setNewEmail] = useState("");
  const userId = localStorage.getItem("userId"); // Asegúrate de guardarlo al login

  const handleRequest = async (e) => {
    e.preventDefault();
    const resp = await fetch("/api/user/change-email-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, newEmail })
    });
    const data = await resp.json();
    alert(data.ok ? "Correo enviado" : data.errors[0]);
  };

  return (
    <section className="card">
      <h2>Cambiar Correo Electrónico</h2>
      <form onSubmit={handleRequest} className="form">
        <label>Nuevo Correo</label>
        <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} required />
        <button type="submit">Solicitar Cambio</button>
      </form>
    </section>
  );
}