# Task Manager API

A Node.js and Express Task Manager API assignment with validation, tests, search, assignment support, and a simple frontend.

## What Is Included

- Source code in `src/`
- Frontend in `public/index.html`
- Test suite in `tests/tasks.test.js`
- Bug audit notes in `BUGS.md`
- Submission notes in `SUBMISSION.md`

## Features

- Create, list, view, update, complete, assign, search, and delete tasks
- Pagination on `GET /tasks`
- Filtering by `completed`, `assignee`, and `dueBefore`
- Case-insensitive search across title and description
- Validation for IDs, payloads, pagination, filters, and malformed JSON
- In-memory task storage for assignment purposes
- Vanilla JS frontend for listing, creating, completing, and assigning tasks

## Tech Stack

- Node.js
- Express
- Jest
- Supertest

## Project Structure

```text
.
|-- BUGS.md
|-- README.md
|-- SUBMISSION.md
|-- package.json
|-- public/
|   `-- index.html
|-- src/
|   |-- app.js
|   |-- server.js
|   |-- controllers/
|   |   `-- tasksController.js
|   |-- middleware/
|   |   `-- errorHandler.js
|   |-- routes/
|   |   `-- tasks.js
|   |-- services/
|   |   `-- taskService.js
|   `-- utils/
|       `-- validation.js
`-- tests/
    `-- tasks.test.js
```

## Setup

Open a terminal in:

`C:\Users\parth\Desktop\DevDesktop\Internship_Tasks\underpin_services_task`

Install dependencies:

```powershell
npm.cmd install
```

## Run The App

Start the app:

```powershell
npm.cmd start
```

The server runs on port `3000` by default.

If port `3000` is already in use, run it on another port:

```powershell
$env:PORT=3001
npm.cmd start
```

## Open In Browser

- Frontend: [http://localhost:3000/index.html](http://localhost:3000/index.html)
- Health check: [http://localhost:3000/health](http://localhost:3000/health)
- Tasks API: [http://localhost:3000/tasks](http://localhost:3000/tasks)

If you started on another port, replace `3000` with that port.

## Run Tests

```powershell
npm.cmd test
```

Current coverage from the latest run:

- Statements: `91.47%`
- Branches: `82.58%`
- Functions: `100%`
- Lines: `91.12%`

## API Endpoints

### Health

- `GET /health`

### Tasks

- `GET /tasks`
- `GET /tasks/:id`
- `POST /tasks`
- `PATCH /tasks/:id`
- `PATCH /tasks/:id/complete`
- `PATCH /tasks/:id/assign`
- `GET /tasks/search?q=keyword`
- `DELETE /tasks/:id`

## Request Examples

Create a task:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/tasks -ContentType "application/json" -Body '{"title":"Finish assignment","description":"Write tests and docs"}'
```

List tasks:

```powershell
Invoke-RestMethod -Method Get -Uri http://localhost:3000/tasks
```

Assign a task:

```powershell
Invoke-RestMethod -Method Patch -Uri http://localhost:3000/tasks/1/assign -ContentType "application/json" -Body '{"assignee":"Parth"}'
```

Search tasks:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:3000/tasks/search?q=assignment"
```

Mark complete:

```powershell
Invoke-RestMethod -Method Patch -Uri http://localhost:3000/tasks/1/complete
```

## Task Model

Example task object:

```json
{
  "id": 1,
  "title": "Finish assignment",
  "description": "Write tests and docs",
  "completed": false,
  "assignee": "Parth",
  "dueDate": "2026-05-01T12:00:00.000Z",
  "createdAt": "2026-04-14T10:00:00.000Z",
  "updatedAt": "2026-04-14T10:00:00.000Z"
}
```

## Notes

- Storage is in-memory, so restarting the server resets all tasks.
- The assignment directory was empty when implementation began, so the delivered project was built end to end in this repo.
- `BUGS.md` documents the bug classes addressed in the delivered implementation and notes the missing original source snapshot.
