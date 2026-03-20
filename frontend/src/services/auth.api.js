import { backendBaseUrl } from "./env";

const REQUEST_TIMEOUT_MS = 12000;

const toJson = async (response) => {
  const payload = await response.json();
  if (!response.ok) {
    const errorData = {
      message: payload?.errors?.join(" ") || "No se pudo procesar la solicitud.",
      ...payload 
    };
    throw errorData; 
  }
  return payload;
};

const withTimeout = async (request) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await request(controller.signal);
  } finally {
    clearTimeout(timeoutId);
  }
};

const withNetworkError = (request) =>
  withTimeout(request).catch((error) => {
    if (error?.name === "AbortError") {
      throw { message: `La solicitud tardó demasiado (${backendBaseUrl}).` };
    }
    if (error instanceof TypeError) {
      throw { message: `No se pudo conectar al servidor. Verifica que el backend esté encendido.` };
    }
    throw error;
  });

// --- OBSERVACIÓN: Aquí ya NO ponemos /api porque backendBaseUrl YA LO TIENE ---

export const registerUser = async (payload) => {
  const response = await withNetworkError((signal) =>
    fetch(`${backendBaseUrl}/auth/register`, { // Antes decía /api/auth/register
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify(payload)
    })
  );
  return toJson(response);
};

export const loginUser = async (payload) => {
  const response = await withNetworkError((signal) =>
    fetch(`${backendBaseUrl}/auth/login`, { 
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify(payload)
    })
  );
  return toJson(response);
};

export const forgotPassword = async (payload) => {
  const response = await withNetworkError((signal) =>
    fetch(`${backendBaseUrl}/auth/forgot-password`, { 
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify(payload)
    })
  );
  return toJson(response);
};

export const validateResetToken = async (token) => {
  const response = await withNetworkError((signal) =>
    fetch(`${backendBaseUrl}/auth/validate-reset-token?token=${encodeURIComponent(token)}`, { 
      signal
    })
  );
  return toJson(response);
};

export const resetPassword = async (payload) => {
  const response = await withNetworkError((signal) =>
    fetch(`${backendBaseUrl}/auth/reset-password`, { 
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify(payload)
    })
  );
  return toJson(response);
};

export const requestEmailChange = async (payload) => {
  const response = await withNetworkError((signal) =>
    fetch(`${backendBaseUrl}/auth/change-email-request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify(payload)
    })
  );
  return toJson(response);
};

export const confirmEmailChange = async (token) => {
  const response = await withNetworkError((signal) =>
    fetch(`${backendBaseUrl}/auth/change-email-confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify({ token })
    })
  );
  return toJson(response);
};