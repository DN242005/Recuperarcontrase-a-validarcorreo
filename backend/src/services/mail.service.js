import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const hasSmtpConfig = Boolean(env.smtpUser && env.smtpPass && env.smtpFrom);

const getAccountLabel = ({ displayName, email }) => {
  if (displayName && typeof displayName === "string" && displayName.trim()) {
    return displayName.trim();
  }
  if (email && typeof email === "string") {
    return email.split("@")[0] || "tu cuenta";
  }
  return "tu cuenta";
};

const createTransport = () => {
  if (!hasSmtpConfig) return null;
  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: false,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass
    }
  });
};

// --- FUNCIÓN 1: RECUPERACIÓN DE CONTRASEÑA ---
export const sendResetEmail = async ({ to, resetLink, displayName }) => {
  const transporter = createTransport();
  const accountLabel = getAccountLabel({ displayName, email: to });
  const subject = `Acción requerida: recuperación de acceso (${accountLabel})`;

  const html = `
    <div style="margin:0;padding:24px;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;color:#1f2937;">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;">
        <div style="padding:18px 22px;background:#eef2ff;border-bottom:1px solid #e5e7eb;">
          <p style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#4338ca;font-weight:700;">Recuperación de acceso</p>
          <h1 style="margin:8px 0 0 0;font-size:24px;line-height:1.2;color:#111827;">Cuenta: ${accountLabel}</h1>
        </div>
        <div style="padding:24px 22px;">
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;">Recibimos una solicitud para cambiar tu contraseña.</p>
          <p style="margin:0 0 20px 0;font-size:15px;line-height:1.6;">Para continuar, confirma la operación desde el siguiente botón:</p>
          <p style="margin:0 0 20px 0;">
            <a href="${resetLink}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:700;font-size:14px;">
              Confirmar cambio de contraseña
            </a>
          </p>
          <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:12px 14px;margin:0 0 20px 0;">
            <p style="margin:0 0 8px 0;font-size:13px;color:#374151;"><strong>Enlace alternativo:</strong></p>
            <a href="${resetLink}" style="font-size:13px;word-break:break-all;color:#1d4ed8;">${resetLink}</a>
          </div>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#6b7280;">Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
        </div>
      </div>
    </div>
  `;

  if (!transporter) {
    console.log("[MAIL-LOCAL] Recuperación - Enlace:", resetLink);
    return;
  }
  await transporter.sendMail({ from: env.smtpFrom, to, subject, html });
};

// --- FUNCIÓN 2: CONFIRMACIÓN DE CAMBIO DE CORREO ---
export const sendChangeEmailConfirmation = async ({ to, resetLink, displayName }) => {
  const transporter = createTransport();
  const accountLabel = getAccountLabel({ displayName, email: to });
  const subject = `Confirmar cambio de correo electrónico (${accountLabel})`;

  const html = `
    <div style="margin:0;padding:24px;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;color:#1f2937;">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;">
        <div style="padding:18px 22px;background:#ecfdf5;border-bottom:1px solid #e5e7eb;">
          <p style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#059669;font-weight:700;">Seguridad de la cuenta</p>
          <h1 style="margin:8px 0 0 0;font-size:24px;line-height:1.2;color:#111827;">Hola, ${accountLabel}</h1>
        </div>
        <div style="padding:24px 22px;">
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;">Recibimos una solicitud para <strong>cambiar tu correo electrónico</strong>.</p>
          <p style="margin:0 0 20px 0;font-size:15px;line-height:1.6;">Para continuar con este cambio, confirma la operación haciendo clic en el siguiente botón:</p>
          <p style="margin:0 0 20px 0;">
            <a href="${resetLink}" style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:700;font-size:14px;">
              Confirmar cambio de correo
            </a>
          </p>
          <div style="background:#f0fdf4;border:1px dashed #10b981;border-radius:10px;padding:12px 14px;margin:0 0 20px 0;">
            <p style="margin:0 0 8px 0;font-size:13px;color:#374151;"><strong>Enlace de confirmación:</strong></p>
            <a href="${resetLink}" style="font-size:13px;word-break:break-all;color:#059669;">${resetLink}</a>
          </div>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#6b7280;">Si tú no solicitaste este cambio, por seguridad no hagas clic en el botón e ignora este correo.</p>
        </div>
      </div>
    </div>
  `;

  if (!transporter) {
    console.log("[MAIL-LOCAL] Cambio Email - Enlace:", resetLink);
    return;
  }
  await transporter.sendMail({ from: env.smtpFrom, to, subject, html });
};