import { randomUUID } from "node:crypto";
import { readJsonArray, writeJsonArray } from "./file-store.service.js";

const EVENTS_FILE = "security-events.json";

export const logSecurityEvent = async ({ type, userId = null, metadata = {} }) => {
  const events = await readJsonArray(EVENTS_FILE);
  events.push({
    id: randomUUID(),
    type,
    userId,
    metadata,
    createdAt: new Date().toISOString()
  });
  await writeJsonArray(EVENTS_FILE, events);
};
