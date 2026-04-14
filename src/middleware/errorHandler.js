function notFoundHandler(req, res) {
  return res.status(404).json({ error: "Route not found." });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Malformed JSON body." });
  }

  return res.status(500).json({
    error: "Internal server error."
  });
}

module.exports = {
  errorHandler,
  notFoundHandler
};
