import { randomUUID } from "node:crypto";
import { readJsonArray, writeJsonArray } from "./file-store.service.js";

const USERS_FILE = "users.json";

export const findUserByEmail = async (email) => {
  const users = await readJsonArray(USERS_FILE);
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
};

export const createUser = async ({ firstName, lastName, email, passwordHash, phone }) => {
  const users = await readJsonArray(USERS_FILE);
  const newUser = {
    id: randomUUID(),
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim().toLowerCase(),
    passwordHash,
    phone: (phone || "").trim(),
    active: true,
    sessionVersion: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  users.push(newUser);
  await writeJsonArray(USERS_FILE, users);
  return newUser;
};

export const updateUserPassword = async ({ userId, passwordHash }) => {
  const users = await readJsonArray(USERS_FILE);
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex < 0) {
    return null;
  }

  users[userIndex] = {
    ...users[userIndex],
    passwordHash,
    sessionVersion: (users[userIndex].sessionVersion || 1) + 1,
    updatedAt: new Date().toISOString()
  };

  await writeJsonArray(USERS_FILE, users);
  return users[userIndex];
};

// --- NUEVA FUNCIÓN PARA CAMBIO DE CORREO ---
export const updateUserEmail = async ({ userId, newEmail }) => {
  const users = await readJsonArray(USERS_FILE);
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex < 0) {
    return null;
  }

  // Actualizamos solo el email y los metadatos de control
  users[userIndex] = {
    ...users[userIndex],
    email: newEmail.trim().toLowerCase(),
    sessionVersion: (users[userIndex].sessionVersion || 1) + 1,
    updatedAt: new Date().toISOString()
  };

  await writeJsonArray(USERS_FILE, users);
  return users[userIndex];
};