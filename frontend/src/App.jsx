import { Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import RegisterPage from "./pages/RegisterPage";
import WelcomePage from "./pages/WelcomePage"; // Importamos la nueva página
import ConfirmEmailPage from "./pages/ConfirmEmailPage"; // Importamos la página de confirmación

export default function App() {
  return (
    <main className="container">
      {/* El encabezado se mantiene fijo para todas las vistas según tu diseño */}
      <header className="header">
        <div>
          <h1>Universidad UV</h1>
          <p>Portal de acceso y recuperación de contraseña</p>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot" element={<ForgotPasswordPage />} />
        <Route path="/reset" element={<ResetPasswordPage />} />
        
        {/* Nueva ruta para la pantalla de bienvenida */}
        <Route path="/welcome" element={<WelcomePage />} />

        {/* Nueva ruta para procesar la confirmación del cambio de correo */}
        <Route path="/confirm-email" element={<ConfirmEmailPage />} />
      </Routes>
    </main>
  );
}