import http from "node:http";
import app from "./app.js";
import { serverConfig } from "./config/server.config.js";
import { refreshCurriculumIndex } from "./services/curriculum.service.js";

const server = http.createServer(app);

async function bootstrap() {
  await refreshCurriculumIndex();
  server.listen(serverConfig.port, serverConfig.host, () => {
    console.log(
      `QA Automation Academy server running on http://${serverConfig.host}:${serverConfig.port}`,
    );
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});

function gracefulShutdown(signal) {
  console.log(`Received ${signal}, shutting down...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
