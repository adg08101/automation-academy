export function requestLogger(req, res, next) {
  const started = Date.now();
  res.on("finish", () => {
    const durationMs = Date.now() - started;
    if (process.env.LOG_LEVEL !== "silent") {
      console.log(
        `${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs}ms`,
      );
    }
  });
  next();
}
