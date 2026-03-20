import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.resolve(__dirname, "../../data");

const ensureFile = async (fileName) => {
  const fullPath = path.join(dataDir, fileName);
  try {
    await fs.access(fullPath);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(fullPath, "[]\n", "utf8");
  }
  return fullPath;
};

export const readJsonArray = async (fileName) => {
  const fullPath = await ensureFile(fileName);
  const content = await fs.readFile(fullPath, "utf8");
  const parsed = JSON.parse(content || "[]");
  return Array.isArray(parsed) ? parsed : [];
};

export const writeJsonArray = async (fileName, data) => {
  const fullPath = await ensureFile(fileName);
  await fs.writeFile(fullPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
};
