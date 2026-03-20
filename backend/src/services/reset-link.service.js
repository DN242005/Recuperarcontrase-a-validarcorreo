import { env } from "../config/env.js";

const normalizeOrigin = (origin) => {
  if (!origin || typeof origin !== "string") {
    return null;
  }

  try {
    const parsed = new URL(origin);
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return null;
  }
};

const isLocalHostBase = (baseUrl) => {
  if (!baseUrl) {
    return false;
  }

  try {
    const { hostname } = new URL(baseUrl);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
};

const normalizeBaseUrl = (baseUrl) => {
  if (!baseUrl || typeof baseUrl !== "string") {
    return null;
  }

  try {
    const parsed = new URL(baseUrl);
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return null;
  }
};

export const buildResetLink = ({ token, requestOrigin }) => {
  const envBase = normalizeBaseUrl(env.appBaseUrl);
  const originBase = normalizeOrigin(requestOrigin);
  const fallbackBase = `${env.appProtocol}://${env.appHost}:${env.frontendPort}`;
  const safeOriginBase = isLocalHostBase(originBase) ? null : originBase;
  const base = safeOriginBase || envBase || fallbackBase;
  return `${base}/reset?token=${encodeURIComponent(token)}`;
};
