import crypto from "node:crypto";

export const generateResetToken = () => crypto.randomBytes(32).toString("hex");

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token.trim()).digest("hex");
