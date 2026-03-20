import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";

const app = express();

// --- MIDDLEWARES ---
// Configuración de CORS para permitir peticiones desde el Frontend
app.use(cors({ origin: env.corsOrigin === "*" ? true : env.corsOrigin }));

// CRUCIAL: Permite que el servidor entienda el JSON que envías desde el Frontend (payload)
app.use(express.json());

// --- RUTAS ---
// CAMBIO REALIZADO: Ahora las rutas de auth.routes.js colgarán de /api/auth
// Esto resuelve el error 404 al registrarse.
app.use("/api/auth", authRoutes);

// Endpoint de salud del servicio
app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "rf12-backend",
    mode: env.nodeEnv
  });
});

// Endpoint de configuración de red
app.get("/config/network", (_req, res) => {
  res.json({
    appHost: env.appHost,
    backendPort: env.port,
    frontendPort: env.frontendPort,
    resetBaseUrl: `${env.appProtocol}://${env.appHost}:${env.frontendPort}`
  });
});

export default app;