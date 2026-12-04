import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "../..");

export const serverConfig = {
  rootDir,
  host: process.env.HOST || "127.0.0.1",
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || "development",
  curriculumPath: process.env.CURRICULUM_PATH || "./curriculum",
  progressStorage: process.env.PROGRESS_STORAGE || "local",
  disableMutationsInProduction:
    (process.env.DISABLE_MUTATIONS_IN_PRODUCTION || "true") === "true",
  requestBodyLimit: "500kb",
  logLevel: process.env.LOG_LEVEL || "basic",
};

export function resolveFromRoot(...segments) {
  return path.resolve(rootDir, ...segments);
}
