// Return a consistent response for routes that do not exist.
export function notFound(_req, res) {
  res.status(404).json({ code: "NOT_FOUND", error: "Endpoint not found." });
}

// Log server errors and return a safe JSON error response.
export function errorHandler(error, _req, res, _next) {
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) {
    console.error(error);
  }
  res.status(status).json({
    code: status >= 500 ? "SERVER_ERROR" : "REQUEST_ERROR",
    error: status >= 500 ? "Something went wrong. Please try again." : error.message,
  });
}
