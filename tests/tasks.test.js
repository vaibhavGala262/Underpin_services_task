const request = require("supertest");
const app = require("../src/app");
const taskService = require("../src/services/taskService");

function buildTask(overrides = {}) {
  return {
    title: "Ship assignment",
    description: "Complete the API assignment",
    dueDate: "2026-05-01T12:00:00.000Z",
    ...overrides
  };
}

describe("Task Manager API", () => {
  beforeEach(() => {
    taskService.resetTasks();
  });

  describe("endpoint happy paths", () => {
    test("POST /tasks creates a task", async () => {
      const response = await request(app)
        .post("/tasks")
        .send(buildTask({ assignee: "Alex" }));

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        id: 1,
        title: "Ship assignment",
        description: "Complete the API assignment",
        completed: false,
        assignee: "Alex"
      });
      expect(response.body.createdAt).toBeDefined();
      expect(response.body.updatedAt).toBeDefined();
    });

    test("GET /tasks lists tasks with pagination metadata", async () => {
      taskService.createTask(buildTask());
      taskService.createTask(buildTask({ title: "Second task" }));

      const response = await request(app).get("/tasks?page=1&limit=10");

      expect(response.status).toBe(200);
      expect(response.body.total).toBe(2);
      expect(response.body.page).toBe(1);
      expect(response.body.limit).toBe(10);
      expect(response.body.tasks).toHaveLength(2);
    });

    test("GET /tasks/:id returns a single task", async () => {
      const created = taskService.createTask(buildTask());

      const response = await request(app).get(`/tasks/${created.id}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(created.id);
      expect(response.body.title).toBe(created.title);
    });

    test("PATCH /tasks/:id updates a task", async () => {
      const created = taskService.createTask(buildTask());

      const response = await request(app)
        .patch(`/tasks/${created.id}`)
        .send({ title: "Updated title", description: "Updated description" });

      expect(response.status).toBe(200);
      expect(response.body.title).toBe("Updated title");
      expect(response.body.description).toBe("Updated description");
    });

    test("PATCH /tasks/:id/complete marks a task complete", async () => {
      const created = taskService.createTask(buildTask());

      const response = await request(app).patch(`/tasks/${created.id}/complete`);

      expect(response.status).toBe(200);
      expect(response.body.completed).toBe(true);
    });

    test("PATCH /tasks/:id/assign assigns a user", async () => {
      const created = taskService.createTask(buildTask());

      const response = await request(app)
        .patch(`/tasks/${created.id}/assign`)
        .send({ assignee: "Morgan" });

      expect(response.status).toBe(200);
      expect(response.body.assignee).toBe("Morgan");
    });

    test("GET /tasks/search searches title and description case-insensitively", async () => {
      taskService.createTask(buildTask({ title: "Write docs" }));
      taskService.createTask(buildTask({ title: "Plan sprint", description: "Searchable KEYWORD here" }));

      const response = await request(app).get("/tasks/search?q=keyword");

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].title).toBe("Plan sprint");
    });

    test("DELETE /tasks/:id removes a task", async () => {
      const created = taskService.createTask(buildTask());

      const response = await request(app).delete(`/tasks/${created.id}`);

      expect(response.status).toBe(204);
      expect(taskService.getTaskById(created.id)).toBeNull();
    });
  });

  describe("endpoint edge cases", () => {
    test("rejects invalid task ids", async () => {
      const response = await request(app).get("/tasks/not-a-number");
      expect(response.status).toBe(400);
      expect(response.body.error).toMatch(/Invalid task id/);
    });

    test("rejects missing required fields on create", async () => {
      const response = await request(app).post("/tasks").send({ description: "Missing title" });
      expect(response.status).toBe(400);
      expect(response.body.errors).toContain("title is required.");
    });

    test("rejects empty create body", async () => {
      const response = await request(app).post("/tasks").send({});
      expect(response.status).toBe(400);
      expect(response.body.errors).toContain("title is required.");
    });

    test("rejects wrong field types", async () => {
      const response = await request(app).post("/tasks").send({
        title: 42,
        description: [],
        completed: "yes",
        dueDate: 123
      });

      expect(response.status).toBe(400);
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          "title must be a non-empty string.",
          "description must be a string.",
          "completed must be a boolean.",
          "dueDate must be an ISO 8601 date string."
        ])
      );
    });

    test("rejects malformed JSON", async () => {
      const response = await request(app)
        .post("/tasks")
        .set("Content-Type", "application/json")
        .send("{");

      expect(response.status).toBe(400);
      expect(response.body.error).toBe("Malformed JSON body.");
    });

    test("rejects empty patch body", async () => {
      const created = taskService.createTask(buildTask());
      const response = await request(app).patch(`/tasks/${created.id}`).send({});

      expect(response.status).toBe(400);
      expect(response.body.error).toBe("Request body cannot be empty.");
    });

    test("handles pagination boundaries", async () => {
      for (let index = 0; index < 3; index += 1) {
        taskService.createTask(buildTask({ title: `Task ${index}` }));
      }

      const valid = await request(app).get("/tasks?page=2&limit=2");
      expect(valid.status).toBe(200);
      expect(valid.body.tasks).toHaveLength(1);

      const invalidPage = await request(app).get("/tasks?page=0&limit=2");
      expect(invalidPage.status).toBe(400);

      const invalidLimit = await request(app).get("/tasks?page=1&limit=101");
      expect(invalidLimit.status).toBe(400);
    });

    test("returns empty array when search has no results", async () => {
      taskService.createTask(buildTask({ title: "Something else" }));

      const response = await request(app).get("/tasks/search?q=missing");

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    test("returns 404 when deleting a non-existent task", async () => {
      const response = await request(app).delete("/tasks/999");
      expect(response.status).toBe(404);
      expect(response.body.error).toBe("Task not found.");
    });

    test("returns 409 when completing an already-completed task", async () => {
      const created = taskService.createTask(buildTask());
      await request(app).patch(`/tasks/${created.id}/complete`);

      const secondResponse = await request(app).patch(`/tasks/${created.id}/complete`);

      expect(secondResponse.status).toBe(409);
      expect(secondResponse.body.error).toBe("Task is already completed.");
    });

    test("returns 404 when assigning a non-existent task", async () => {
      const response = await request(app)
        .patch("/tasks/999/assign")
        .send({ assignee: "Jordan" });

      expect(response.status).toBe(404);
    });

    test("returns 400 when assignee is missing or empty", async () => {
      const created = taskService.createTask(buildTask());

      const missing = await request(app).patch(`/tasks/${created.id}/assign`).send({});
      expect(missing.status).toBe(400);
      expect(missing.body.errors).toContain("assignee is required.");

      const empty = await request(app)
        .patch(`/tasks/${created.id}/assign`)
        .send({ assignee: "   " });
      expect(empty.status).toBe(400);
      expect(empty.body.errors).toContain("assignee must be a non-empty string.");
    });

    test("supports list filters for completed, assignee, and dueBefore", async () => {
      const openTask = taskService.createTask(buildTask({ title: "Open", assignee: "Lee" }));
      const closedTask = taskService.createTask(
        buildTask({ title: "Closed", assignee: "Sam", dueDate: "2026-04-20T10:00:00.000Z" })
      );
      taskService.completeTask(closedTask.id);

      const completedResponse = await request(app).get("/tasks?completed=true");
      expect(completedResponse.status).toBe(200);
      expect(completedResponse.body.tasks).toHaveLength(1);
      expect(completedResponse.body.tasks[0].id).toBe(closedTask.id);

      const assigneeResponse = await request(app).get("/tasks?assignee=Lee");
      expect(assigneeResponse.status).toBe(200);
      expect(assigneeResponse.body.tasks).toHaveLength(1);
      expect(assigneeResponse.body.tasks[0].id).toBe(openTask.id);

      const dueBeforeResponse = await request(app).get("/tasks?dueBefore=2026-04-21T00:00:00.000Z");
      expect(dueBeforeResponse.status).toBe(200);
      expect(dueBeforeResponse.body.tasks).toHaveLength(1);
      expect(dueBeforeResponse.body.tasks[0].id).toBe(closedTask.id);
    });

    test("rejects invalid filter query values", async () => {
      const completedResponse = await request(app).get("/tasks?completed=maybe");
      expect(completedResponse.status).toBe(400);

      const dueBeforeResponse = await request(app).get("/tasks?dueBefore=not-a-date");
      expect(dueBeforeResponse.status).toBe(400);

      const searchResponse = await request(app).get("/tasks/search?q=");
      expect(searchResponse.status).toBe(400);
    });

    test("serves the frontend and health endpoint", async () => {
      const homeResponse = await request(app).get("/index.html");
      expect(homeResponse.status).toBe(200);
      expect(homeResponse.text).toContain("Task Manager");

      const healthResponse = await request(app).get("/health");
      expect(healthResponse.status).toBe(200);
      expect(healthResponse.body.status).toBe("ok");
    });

    test("returns 404 for unknown routes", async () => {
      const response = await request(app).get("/missing-route");
      expect(response.status).toBe(404);
      expect(response.body.error).toBe("Route not found.");
    });
  });
});

describe("taskService", () => {
  beforeEach(() => {
    taskService.resetTasks();
  });

  test("createTask normalizes and stores a task", () => {
    const created = taskService.createTask({
      title: "  Write tests  ",
      description: "  With trimming  ",
      assignee: "  Pat  ",
      dueDate: "2026-06-01T00:00:00.000Z"
    });

    expect(created).toMatchObject({
      id: 1,
      title: "Write tests",
      description: "With trimming",
      assignee: "Pat",
      completed: false,
      dueDate: "2026-06-01T00:00:00.000Z"
    });
  });

  test("getTaskById returns null when task is missing", () => {
    expect(taskService.getTaskById(123)).toBeNull();
  });

  test("listTasks applies search and pagination", () => {
    taskService.createTask(buildTask({ title: "Alpha docs" }));
    taskService.createTask(buildTask({ title: "Beta docs" }));
    taskService.createTask(buildTask({ title: "Gamma note" }));

    const result = taskService.listTasks({ q: "docs", offset: 1, limit: 1 });

    expect(result.total).toBe(2);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toBe("Beta docs");
  });

  test("updateTask returns null when task is missing", () => {
    expect(taskService.updateTask(999, { title: "Nope" })).toBeNull();
  });

  test("updateTask updates mutable fields", () => {
    const created = taskService.createTask(buildTask());
    const updated = taskService.updateTask(created.id, {
      title: "Retitled",
      description: "Changed",
      completed: true,
      assignee: "Taylor",
      dueDate: "2026-07-01T00:00:00.000Z"
    });

    expect(updated).toMatchObject({
      title: "Retitled",
      description: "Changed",
      completed: true,
      assignee: "Taylor",
      dueDate: "2026-07-01T00:00:00.000Z"
    });
  });

  test("completeTask flags already completed tasks", () => {
    const created = taskService.createTask(buildTask());

    const first = taskService.completeTask(created.id);
    const second = taskService.completeTask(created.id);

    expect(first.alreadyCompleted).toBe(false);
    expect(second.alreadyCompleted).toBe(true);
  });

  test("assignTask and deleteTask handle missing tasks", () => {
    expect(taskService.assignTask(999, "Riley")).toBeNull();
    expect(taskService.deleteTask(999)).toBe(false);
  });

  test("deleteTask removes an existing task", () => {
    const created = taskService.createTask(buildTask());
    expect(taskService.deleteTask(created.id)).toBe(true);
    expect(taskService.getTaskById(created.id)).toBeNull();
  });

  test("resetTasks clears data and resets ids", () => {
    taskService.createTask(buildTask());
    taskService.resetTasks();

    const created = taskService.createTask(buildTask({ title: "Fresh start" }));
    expect(created.id).toBe(1);
  });
});
