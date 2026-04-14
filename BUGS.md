# BUGS Audit

## Audit blocker

The requested directory `C:\Users\parth\Desktop\DevDesktop\Internship_Tasks\underpin_services_task` was empty when the work started, so there were no original source files to read line by line and no pre-existing bugs to catalogue against an inherited code snapshot.

## Bugs addressed in the delivered implementation

1. File: `src/utils/validation.js`
   Line: 79-87
   Expected behavior: Pagination should reject invalid `page` and `limit` values with a clear `400` response.
   Actual behavior avoided: Without validation, negative, zero, non-integer, `NaN`, or oversized values can cause inconsistent slices, empty result sets, or effectively unbounded reads.
   Root cause: Query params are strings by default and need explicit integer parsing plus boundaries.
   Proposed fix: Parse `page` and `limit` with `Number()`, require integers, and clamp valid range to `page >= 1` and `1 <= limit <= 100`.

2. File: `src/middleware/errorHandler.js`
   Line: 6-8
   Expected behavior: Malformed JSON should return `400 Bad Request`.
   Actual behavior avoided: Express body parsing errors can bubble into a generic `500` handler if not handled deliberately.
   Root cause: Missing special-case handling for `SyntaxError` thrown by `express.json()`.
   Proposed fix: Detect JSON parser `SyntaxError` with `status === 400` and return `400` with a helpful message.

3. File: `src/controllers/tasksController.js`
   Line: 18-26
   Expected behavior: `completed` and `dueBefore` query filters should validate type and date format before filtering.
   Actual behavior avoided: Invalid booleans or invalid date strings would otherwise produce incorrect filtering or silent no-match behavior.
   Root cause: Query strings arrive untyped and date parsing in JavaScript is permissive.
   Proposed fix: Explicitly allow only `"true"`/`"false"` for `completed` and reject invalid `dueBefore` values before calling the service layer.

4. File: `src/controllers/tasksController.js`
   Line: 75-93
   Expected behavior: PATCH requests should reject empty bodies and invalid field types.
   Actual behavior avoided: Empty patch payloads or wrong types could silently no-op or corrupt in-memory data shape.
   Root cause: Partial updates still require schema validation and empty-body checks.
   Proposed fix: Reject empty bodies with `400` and reuse payload validation with `requireTitle: false`.

5. File: `src/controllers/tasksController.js`
   Line: 109-128
   Expected behavior: `PATCH /tasks/:id/assign` should validate assignee, return `404` for missing tasks, and trim stored values.
   Actual behavior avoided: Missing or whitespace-only assignees could be accepted, and non-existent tasks could produce misleading responses.
   Root cause: Assignment needs dedicated validation distinct from generic patching.
   Proposed fix: Add a focused validator for `assignee` and only persist trimmed non-empty strings up to 100 chars.

6. File: `src/services/taskService.js`
   Line: 8-15, 48-61, 64-91
   Expected behavior: Stored tasks should have normalized strings, consistent timestamps, and ISO-formatted dates.
   Actual behavior avoided: Untrimmed text, mixed null/string states, and locale-dependent date serialization make filtering and tests flaky.
   Root cause: Task data needs normalization at create/update boundaries.
   Proposed fix: Normalize title, description, assignee, and due dates before storage, and maintain `createdAt`/`updatedAt` consistently.
