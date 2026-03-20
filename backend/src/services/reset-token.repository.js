import { randomUUID } from "node:crypto";
import { readJsonArray, writeJsonArray } from "./file-store.service.js";

const TOKENS_FILE = "reset-tokens.json";

// Se agregó "metadata" a los parámetros (por defecto un objeto vacío)
export const createResetTokenRecord = async ({ userId, tokenHash, expiresAt, metadata = {} }) => {
  const tokens = await readJsonArray(TOKENS_FILE);
  const record = {
    id: randomUUID(),
    userId,
    tokenHash,
    status: "valid",
    expiresAt,
    metadata, // <--- Esta es la propiedad que faltaba para guardar el pendingEmail
    usedAt: null,
    createdAt: new Date().toISOString()
  };
  tokens.push(record);
  await writeJsonArray(TOKENS_FILE, tokens);
  return record;
};

export const findValidTokenRecord = async ({ tokenHash }) => {
  const tokens = await readJsonArray(TOKENS_FILE);
  const now = Date.now();

  return (
    tokens.find((record) => {
      const isExpired = new Date(record.expiresAt).getTime() < now;
      return record.tokenHash === tokenHash && record.status === "valid" && !isExpired;
    }) || null
  );
};

export const markTokenAsUsed = async ({ tokenRecordId }) => {
  const tokens = await readJsonArray(TOKENS_FILE);
  const tokenIndex = tokens.findIndex((record) => record.id === tokenRecordId);

  if (tokenIndex < 0) {
    return null;
  }

  tokens[tokenIndex] = {
    ...tokens[tokenIndex],
    status: "used",
    usedAt: new Date().toISOString()
  };

  await writeJsonArray(TOKENS_FILE, tokens);
  return tokens[tokenIndex];
};