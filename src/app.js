const express = require("express");
const path = require("path");
const tasksRouter = require("./routes/tasks");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/tasks", tasksRouter);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
