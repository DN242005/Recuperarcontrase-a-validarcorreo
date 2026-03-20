import { readJsonArray, writeJsonArray } from "./file-store.service.js";

const LOGIN_ATTEMPTS_FILE = "login-attempts.json";

const normalizeEmail = (email) => (email || "").trim().toLowerCase();

const nowIso = () => new Date().toISOString();

export const getLoginAttemptState = async ({ email }) => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) {
    return { isLocked: false, remainingSeconds: 0, failureCount: 0, lockUntil: null };
  }

  const attempts = await readJsonArray(LOGIN_ATTEMPTS_FILE);
  const record = attempts.find((item) => item.email === normalizedEmail);

  if (!record?.lockUntil) {
    return {
      isLocked: false,
      remainingSeconds: 0,
      failureCount: record?.failureCount || 0,
      lockUntil: null
    };
  }

  const lockUntilMs = new Date(record.lockUntil).getTime();
  const remainingMs = lockUntilMs - Date.now();

  if (!Number.isFinite(lockUntilMs) || remainingMs <= 0) {
    return {
      isLocked: false,
      remainingSeconds: 0,
      failureCount: record?.failureCount || 0,
      lockUntil: null
    };
  }

  return {
    isLocked: true,
    remainingSeconds: Math.ceil(remainingMs / 1000),
    failureCount: record.failureCount || 0,
    lockUntil: record.lockUntil
  };
};

export const registerFailedLoginAttempt = async ({
  email,
  maxFailedAttempts,
  lockSeconds
}) => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) {
    return { isLocked: false, remainingSeconds: 0, failureCount: 0, attemptsLeft: 0 };
  }

  const attempts = await readJsonArray(LOGIN_ATTEMPTS_FILE);
  const index = attempts.findIndex((item) => item.email === normalizedEmail);

  const baseRecord =
    index >= 0
      ? attempts[index]
      : {
          email: normalizedEmail,
          failureCount: 0,
          lockUntil: null,
          createdAt: nowIso(),
          updatedAt: nowIso()
        };

  const nextFailureCount = (baseRecord.failureCount || 0) + 1;
  const shouldLock = nextFailureCount >= maxFailedAttempts;
  const nextLockUntil = shouldLock
    ? new Date(Date.now() + lockSeconds * 1000).toISOString()
    : null;

  const updatedRecord = {
    ...baseRecord,
    failureCount: shouldLock ? 0 : nextFailureCount,
    lockUntil: nextLockUntil,
    lastFailedAt: nowIso(),
    updatedAt: nowIso()
  };

  if (index >= 0) {
    attempts[index] = updatedRecord;
  } else {
    attempts.push(updatedRecord);
  }

  await writeJsonArray(LOGIN_ATTEMPTS_FILE, attempts);

  return {
    isLocked: shouldLock,
    remainingSeconds: shouldLock ? lockSeconds : 0,
    failureCount: updatedRecord.failureCount,
    attemptsLeft: shouldLock ? 0 : Math.max(maxFailedAttempts - nextFailureCount, 0),
    lockUntil: nextLockUntil
  };
};

export const clearFailedLoginAttempts = async ({ email }) => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) {
    return;
  }

  const attempts = await readJsonArray(LOGIN_ATTEMPTS_FILE);
  const index = attempts.findIndex((item) => item.email === normalizedEmail);

  if (index < 0) {
    return;
  }

  attempts[index] = {
    ...attempts[index],
    failureCount: 0,
    lockUntil: null,
    updatedAt: nowIso()
  };

  await writeJsonArray(LOGIN_ATTEMPTS_FILE, attempts);
};
