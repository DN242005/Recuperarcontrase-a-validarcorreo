import dotenv from "dotenv";

dotenv.config();

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: toNumber(process.env.PORT, 4000),
  appBaseUrl: process.env.APP_BASE_URL || "",
  appHost: process.env.APP_HOST || "localhost",
  appProtocol: process.env.APP_PROTOCOL || "http",
  frontendPort: toNumber(process.env.FRONTEND_PORT, 5173),
  corsOrigin: process.env.CORS_ORIGIN || "*",
  resetTokenMinutes: toNumber(process.env.RESET_TOKEN_MINUTES, 15),
  smtpHost: process.env.SMTP_HOST || "smtp.gmail.com",
  smtpPort: toNumber(process.env.SMTP_PORT, 587),
  smtpUser: process.env.SMTP_USER || "",
  smtpPass: process.env.SMTP_PASS || "",
  smtpFrom: process.env.SMTP_FROM || "",
  loginMaxFailedAttempts: toNumber(process.env.LOGIN_MAX_FAILED_ATTEMPTS, 3),
  loginLockSeconds: toNumber(process.env.LOGIN_LOCK_SECONDS, 40)
};
