import { Router } from "express";
import { generateResetToken, hashToken } from "../services/token.service.js";
import { createResetTokenRecord, findValidTokenRecord, markTokenAsUsed } from "../services/reset-token.repository.js";
import { buildResetLink } from "../services/reset-link.service.js";
import { findUserByEmail, updateUserPassword, updateUserEmail } from "../services/user.repository.js";
// SE ACTUALIZÓ ESTA IMPORTACIÓN PARA INCLUIR LA NUEVA FUNCIÓN
import { sendResetEmail, sendChangeEmailConfirmation } from "../services/mail.service.js";
import { logSecurityEvent } from "../services/security-event.repository.js";
import { buildSmsPinMessage, sendSms } from "../services/sms.service.js";
import { validateForgotPayload, validateResetPayload, validateChangeEmailPayload } from "../services/validation.service.js";

// --- IMPORTACIÓN PARA BLOQUEO DE INTENTOS ---
import * as attemptRepo from "../services/login-attempt.repository.js";

const router = Router();

// --- MIDDLEWARE PARA VERIFICAR BLOQUEO ---
const verifyLockout = async (req, res, next) => {
  const { email } = req.body || {};
  if (!email) return next();

  const state = await attemptRepo.getLoginAttemptState({ email });

  if (state.isLocked) {
    return res.status(403).json({
      ok: false,
      isLocked: true,
      remainingSeconds: state.remainingSeconds,
      errors: [`Cuenta bloqueada. Intenta de nuevo en ${state.remainingSeconds}s.`]
    });
  }
  next();
};

// --- NUEVO: ENDPOINT DE REGISTRO ---
router.post("/register", async (req, res) => {
  const { firstName, lastName, email, phone, password } = req.body || {};

  if (!firstName || !lastName || !email || !phone || !password) {
    return res.status(400).json({ ok: false, errors: ["Todos los campos son obligatorios."] });
  }

  try {
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ ok: false, errors: ["El correo ya está registrado."] });
    }

    const bcrypt = await import("bcryptjs");
    const passwordHash = await bcrypt.hash(password, 10);
    
    const fileStore = await import("../services/file-store.service.js");
    const users = await fileStore.readJsonArray("users.json");

    const newUser = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      firstName,
      lastName,
      email: email.trim().toLowerCase(),
      phone,
      passwordHash,
      active: true,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    await fileStore.writeJsonArray("users.json", users);

    await logSecurityEvent({
      type: "user_registered",
      userId: newUser.id,
      metadata: { email: newUser.email }
    });

    return res.status(201).json({ 
      ok: true, 
      message: "Usuario registrado con éxito.",
      user: { id: newUser.id, email: newUser.email }
    });
  } catch (error) {
    console.error("[REGISTER_ERROR]", error);
    return res.status(500).json({ ok: false, errors: ["Error al crear la cuenta."] });
  }
});

// --- ENDPOINT DE LOGIN ---
router.post("/login", verifyLockout, async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ ok: false, errors: ["Faltan email o contraseña."] });
  }

  const user = await findUserByEmail(email);
  if (!user || !user.active) {
    return res.status(401).json({ ok: false, errors: ["Usuario o contraseña inválidos."] });
  }

  const bcrypt = await import("bcryptjs");
  const valid = await bcrypt.compare(password, user.passwordHash);

  if (!valid) {
    const result = await attemptRepo.registerFailedLoginAttempt({
      email: email,
      maxFailedAttempts: 3,
      lockSeconds: 40
    });

    return res.status(401).json({
      ok: false,
      isLocked: result.isLocked,
      remainingSeconds: result.remainingSeconds || 0,
      attemptsLeft: result.attemptsLeft, 
      errors: [result.isLocked 
        ? "Demasiados intentos. Cuenta bloqueada por 40 segundos." 
        : `Contraseña incorrecta. Te quedan ${result.attemptsLeft} intentos.`]
    });
  }

  await attemptRepo.clearFailedLoginAttempts({ email: email });

  return res.json({
    ok: true,
    message: "Inicio de sesión exitoso.",
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone
    }
  });
});

// --- SOLICITAR CAMBIO DE CORREO ---
router.post("/change-email-request", async (req, res) => {
  const { currentEmail, newEmail } = req.body || {};
  const errors = validateChangeEmailPayload({ currentEmail, newEmail });
  if (errors.length > 0) return res.status(400).json({ ok: false, errors });

  try {
    const existingUser = await findUserByEmail(newEmail);
    if (existingUser) return res.status(400).json({ ok: false, errors: ["El nuevo correo ya está registrado."] });

    // CORRECCIÓN: Buscamos al usuario por correo para obtener su ID real y evitar que sea null
    const user = await findUserByEmail(currentEmail);
    if (!user) return res.status(404).json({ ok: false, errors: ["No se encontró el usuario actual."] });
    
    const displayName = `${user.firstName} ${user.lastName}`;

    const token = generateResetToken();
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    await createResetTokenRecord({
      userId: user.id, // Se usa el ID del usuario encontrado
      tokenHash,
      expiresAt,
      metadata: { pendingEmail: newEmail.trim().toLowerCase() }
    });

    const requestOrigin = req.headers.origin;
    const confirmLink = `${requestOrigin}/confirm-email?token=${token}`;

    // SE CAMBIÓ LA FUNCIÓN A sendChangeEmailConfirmation
    await sendChangeEmailConfirmation({ 
      to: newEmail, 
      resetLink: confirmLink, 
      displayName: displayName 
    });

    await logSecurityEvent({ type: "email_change_requested", userId: user.id, metadata: { oldEmail: currentEmail, newEmail } });
    return res.json({ ok: true, message: "Se ha enviado un enlace de confirmación a tu nuevo correo." });
  } catch (error) {
    return res.status(500).json({ ok: false, errors: ["Error al procesar la solicitud."] });
  }
});

// --- CONFIRMAR CAMBIO DE CORREO ---
router.post("/change-email-confirm", async (req, res) => {
  const { token } = req.body || {};
  if (!token) return res.status(400).json({ ok: false, errors: ["Token es requerido."] });

  try {
    const tokenRecord = await findValidTokenRecord({ tokenHash: hashToken(token) });
    if (!tokenRecord || !tokenRecord.metadata?.pendingEmail) {
      return res.status(400).json({ ok: false, errors: ["El enlace es inválido o ha expirado."] });
    }

    const updatedUser = await updateUserEmail({ userId: tokenRecord.userId, newEmail: tokenRecord.metadata.pendingEmail });
    if (!updatedUser) return res.status(404).json({ ok: false, errors: ["Usuario no encontrado."] });

    await markTokenAsUsed({ tokenRecordId: tokenRecord.id });
    await logSecurityEvent({ type: "email_change_success", userId: updatedUser.id, metadata: { newEmail: updatedUser.email } });

    return res.json({
      ok: true,
      message: "Correo electrónico actualizado correctamente.",
      user: { id: updatedUser.id, email: updatedUser.email, firstName: updatedUser.firstName, lastName: updatedUser.lastName, phone: updatedUser.phone }
    });
  } catch (error) {
    return res.status(500).json({ ok: false, errors: ["Error al confirmar el cambio de correo."] });
  }
});

// --- RECUPERACIÓN DE CONTRASEÑA ---
router.post("/forgot-password", async (req, res) => {
  const genericResponse = { ok: true, message: "Si el medio corresponde a una cuenta activa, recibirás instrucciones." };
  try {
    const { email, phone, method } = req.body || {};
    let user = null;

    if (method === "sms") {
      const users = await (await import("../services/file-store.service.js")).readJsonArray("users.json");
      user = users.find((u) => u.phone === phone && u.active);
    } else {
      user = await findUserByEmail(email);
      if (user && !user.active) user = null;
    }

    if (!user) return res.json(genericResponse);

    if (method === "sms") {
      const pin = Math.floor(100000 + Math.random() * 900000).toString();
      user._lastRecoveryPin = pin;
      await sendSms({ to: user.phone, message: buildSmsPinMessage({ firstName: user.firstName, pin }) });
      return res.json({ ok: true, message: `Se envió un PIN por SMS.` });
    } else {
      const token = generateResetToken();
      await createResetTokenRecord({ userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString() });
      const resetLink = buildResetLink({ token, requestOrigin: req.headers.origin });
      // AQUÍ SE SIGUE USANDO sendResetEmail PORQUE ES PARA CONTRASEÑA
      await sendResetEmail({ to: user.email, resetLink, displayName: user.firstName });
      return res.json(genericResponse);
    }
  } catch (error) {
    return res.status(500).json({ ok: false, errors: ["Error en la solicitud."] });
  }
});

router.get("/validate-reset-token", async (req, res) => {
  const token = req.query.token;
  const tokenRecord = await findValidTokenRecord({ tokenHash: hashToken(token) });
  if (!tokenRecord) return res.status(400).json({ ok: false, errors: ["Token inválido."] });
  return res.json({ ok: true, message: "Token válido." });
});

router.post("/reset-password", async (req, res) => {
  const { token, password } = req.body || {};
  const tokenRecord = await findValidTokenRecord({ tokenHash: hashToken(token) });
  if (!tokenRecord) return res.status(400).json({ ok: false, errors: ["Token inválido."] });

  const bcrypt = await import("bcryptjs");
  const user = await updateUserPassword({ userId: tokenRecord.userId, passwordHash: await bcrypt.hash(password, 10) });
  await markTokenAsUsed({ tokenRecordId: tokenRecord.id });
  return res.json({ ok: true, message: "Contraseña cambiada." });
});

router.post("/verify-pin", async (req, res) => {
  const { phone, pin, password } = req.body || {};
  try {
    const users = await (await import("../services/file-store.service.js")).readJsonArray("users.json");
    const user = users.find((u) => u.phone === phone && u.active);
    if (!user || user._lastRecoveryPin !== pin) return res.status(400).json({ ok: false, errors: ["PIN incorrecto."] });

    const bcrypt = await import("bcryptjs");
    await updateUserPassword({ userId: user.id, passwordHash: await bcrypt.hash(password, 10) });
    delete user._lastRecoveryPin;
    return res.json({ ok: true, message: "Éxito." });
  } catch (error) {
    return res.status(500).json({ ok: false, errors: ["Error."] });
  }
});

export default router;