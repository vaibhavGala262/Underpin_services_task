const taskService = require("../services/taskService");
const {
  parsePagination,
  validateAssigneePayload,
  validateTaskPayload
} = require("../utils/validation");

function parseId(idParam) {
  const id = Number(idParam);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function listTasks(req, res) {
  const pagination = parsePagination(req.query);
  if (pagination.error) {
    return res.status(400).json({ error: pagination.error });
  }

  let completed;
  if (req.query.completed !== undefined) {
    if (req.query.completed !== "true" && req.query.completed !== "false") {
      return res.status(400).json({ error: "completed must be true or false." });
    }
    completed = req.query.completed === "true";
  }

  if (req.query.dueBefore !== undefined && Number.isNaN(new Date(req.query.dueBefore).getTime())) {
    return res.status(400).json({ error: "dueBefore must be a valid ISO 8601 date string." });
  }

  const { items, total } = taskService.listTasks({
    completed,
    assignee: req.query.assignee,
    dueBefore: req.query.dueBefore,
    offset: pagination.offset,
    limit: pagination.limit
  });

  return res.status(200).json({
    page: pagination.page,
    limit: pagination.limit,
    total,
    tasks: items
  });
}

function searchTasks(req, res) {
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (!query) {
    return res.status(400).json({ error: "q is required." });
  }

  const { items } = taskService.listTasks({ q: query });
  return res.status(200).json(items);
}

function getTask(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Invalid task id." });
  }

  const task = taskService.getTaskById(id);
  if (!task) {
    return res.status(404).json({ error: "Task not found." });
  }

  return res.status(200).json(task);
}

function createTask(req, res) {
  const errors = validateTaskPayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const task = taskService.createTask(req.body);
  return res.status(201).json(task);
}

function updateTask(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Invalid task id." });
  }

  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: "Request body cannot be empty." });
  }

  const errors = validateTaskPayload(req.body, { requireTitle: false });
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const task = taskService.updateTask(id, req.body);
  if (!task) {
    return res.status(404).json({ error: "Task not found." });
  }

  return res.status(200).json(task);
}

function completeTask(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Invalid task id." });
  }

  const result = taskService.completeTask(id);
  if (!result.task) {
    return res.status(404).json({ error: "Task not found." });
  }

  if (result.alreadyCompleted) {
    return res.status(409).json({ error: "Task is already completed.", task: result.task });
  }

  return res.status(200).json(result.task);
}

function assignTask(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Invalid task id." });
  }

  const errors = validateAssigneePayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const task = taskService.assignTask(id, req.body.assignee);
  if (!task) {
    return res.status(404).json({ error: "Task not found." });
  }

  return res.status(200).json(task);
}

function deleteTask(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Invalid task id." });
  }

  const deleted = taskService.deleteTask(id);
  if (!deleted) {
    return res.status(404).json({ error: "Task not found." });
  }

  return res.status(204).send();
}

module.exports = {
  assignTask,
  completeTask,
  createTask,
  deleteTask,
  getTask,
  listTasks,
  searchTasks,
  updateTask
};
