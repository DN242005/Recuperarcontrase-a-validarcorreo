const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeBaseUrl = (value) => {
  if (!value || typeof value !== "string") {
    return "";
  }

  return value.trim().replace(/\/+$/, "");
};

const defaultBackendHost = () => {
  if (typeof window !== "undefined" && window.location?.hostname) {
    return window.location.hostname;
  }

  return "localhost";
};

export const appEnv = {
  apiUrl: normalizeBaseUrl(import.meta.env.VITE_API_URL),
  backendHost: import.meta.env.VITE_BACKEND_HOST || defaultBackendHost(),
  backendPort: toNumber(import.meta.env.VITE_BACKEND_PORT, 4000),
  backendProtocol: import.meta.env.VITE_BACKEND_PROTOCOL || "http"
};

// --- CORRECCIÓN AQUÍ ---
// Definimos la base y le concatenamos /api para que coincida con el backend
const base = appEnv.apiUrl || `${appEnv.backendProtocol}://${appEnv.backendHost}:${appEnv.backendPort}`;

export const backendBaseUrl = `${base}/api`;