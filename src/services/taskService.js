const tasks = [];
let nextId = 1;

function cloneTask(task) {
  return { ...task };
}

function normalizeTask(task) {
  return {
    ...task,
    title: task.title.trim(),
    description: typeof task.description === "string" ? task.description.trim() : "",
    assignee: typeof task.assignee === "string" ? task.assignee.trim() : null,
    dueDate: task.dueDate ? new Date(task.dueDate).toISOString() : null
  };
}

function listTasks({ completed, assignee, dueBefore, q, offset = 0, limit = tasks.length || 10 } = {}) {
  let filtered = [...tasks];

  if (completed !== undefined) {
    filtered = filtered.filter((task) => task.completed === completed);
  }

  if (assignee !== undefined) {
    filtered = filtered.filter((task) => task.assignee === assignee);
  }

  if (dueBefore !== undefined) {
    const dueBeforeDate = new Date(dueBefore);
    filtered = filtered.filter((task) => task.dueDate && new Date(task.dueDate) <= dueBeforeDate);
  }

  if (q !== undefined) {
    const searchTerm = q.trim().toLowerCase();
    filtered = filtered.filter((task) => {
      const haystacks = [task.title, task.description || ""];
      return haystacks.some((value) => value.toLowerCase().includes(searchTerm));
    });
  }

  const total = filtered.length;
  const items = filtered.slice(offset, offset + limit).map(cloneTask);

  return { total, items };
}

function getTaskById(id) {
  const task = tasks.find((item) => item.id === id);
  return task ? cloneTask(task) : null;
}

function createTask(payload) {
  const timestamp = new Date().toISOString();
  const task = normalizeTask({
    id: nextId++,
    title: payload.title,
    description: payload.description ?? "",
    completed: false,
    assignee: payload.assignee ?? null,
    dueDate: payload.dueDate ?? null,
    createdAt: timestamp,
    updatedAt: timestamp
  });

  tasks.push(task);
  return cloneTask(task);
}

function updateTask(id, payload) {
  const task = tasks.find((item) => item.id === id);
  if (!task) {
    return null;
  }

  if (payload.title !== undefined) {
    task.title = payload.title.trim();
  }

  if (payload.description !== undefined) {
    task.description = payload.description.trim();
  }

  if (payload.completed !== undefined) {
    task.completed = payload.completed;
  }

  if (payload.assignee !== undefined) {
    task.assignee = payload.assignee === null ? null : payload.assignee.trim();
  }

  if (payload.dueDate !== undefined) {
    task.dueDate = payload.dueDate === null ? null : new Date(payload.dueDate).toISOString();
  }

  task.updatedAt = new Date().toISOString();
  return cloneTask(task);
}

function deleteTask(id) {
  const taskIndex = tasks.findIndex((item) => item.id === id);
  if (taskIndex === -1) {
    return false;
  }

  tasks.splice(taskIndex, 1);
  return true;
}

function completeTask(id) {
  const task = tasks.find((item) => item.id === id);
  if (!task) {
    return { task: null, alreadyCompleted: false };
  }

  if (task.completed) {
    return { task: cloneTask(task), alreadyCompleted: true };
  }

  task.completed = true;
  task.updatedAt = new Date().toISOString();
  return { task: cloneTask(task), alreadyCompleted: false };
}

function assignTask(id, assignee) {
  const task = tasks.find((item) => item.id === id);
  if (!task) {
    return null;
  }

  task.assignee = assignee.trim();
  task.updatedAt = new Date().toISOString();
  return cloneTask(task);
}

function resetTasks() {
  tasks.splice(0, tasks.length);
  nextId = 1;
}

module.exports = {
  assignTask,
  completeTask,
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  resetTasks,
  updateTask
};
