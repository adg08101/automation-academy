export function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    },
  });
}

export function errorHandler(error, req, res, next) {
  const status = error.status || 500;
  const payload = {
    error: {
      code: status >= 500 ? "INTERNAL_ERROR" : "BAD_REQUEST",
      message: error.message || "Unexpected error",
    },
  };

  if (error.details) {
    payload.error.details = error.details;
  }

  if (status >= 500 && process.env.NODE_ENV !== "test") {
    console.error(error);
  }

  res.status(status).json(payload);
}
