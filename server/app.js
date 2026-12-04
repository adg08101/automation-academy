import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { serverConfig } from "./config/server.config.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { requestLogger } from "./middleware/request-logger.js";
import healthRoutes from "./routes/health.routes.js";
import modulesRoutes from "./routes/modules.routes.js";
import unitsRoutes from "./routes/units.routes.js";
import assessmentsRoutes from "./routes/assessments.routes.js";
import exercisesRoutes from "./routes/exercises.routes.js";
import progressRoutes from "./routes/progress.routes.js";
import playgroundRoutes from "./routes/playground.routes.js";
import { refreshCurriculumIndex } from "./services/curriculum.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const app = express();

app.use(express.json({ limit: serverConfig.requestBodyLimit }));
app.use(requestLogger);

app.get("/api/curriculum/refresh", async (req, res, next) => {
  try {
    const index = await refreshCurriculumIndex();
    res.json(index);
  } catch (error) {
    next(error);
  }
});

app.use("/api/health", healthRoutes);
app.use("/api/modules", modulesRoutes);
app.use("/api/units", unitsRoutes);
app.use("/api", assessmentsRoutes);
app.use("/api", exercisesRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/playground", playgroundRoutes);

if (serverConfig.nodeEnv === "production") {
  const distDir = path.resolve(rootDir, "dist");
  app.use(express.static(distDir));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) {
      return next();
    }
    res.sendFile(path.join(distDir, "index.html"));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
