# Submission Notes

## What I would test next

- Load and concurrency behavior once storage moves from in-memory arrays to a real database.
- Contract tests for malformed JSON, very large payloads, and unusual Unicode input.
- Browser checks for the frontend across Chrome, Edge, and a mobile viewport.
- Persistence, migrations, and timezone handling if due dates become business-critical.

## What surprised me

- The requested working directory was empty, so there was no inherited codebase to audit despite the assignment instructions asking for a source review first.
- The most fragile area for a small API like this is not the happy path, but the shape of query parameters and partial update payloads.

## Questions before shipping to production

- Should already-completed tasks return `409 Conflict` or be treated as idempotent and return `200`?
- Should assignment support unassigning with `null`, or must every assignment always be a non-empty string?
- Do due dates need strict UTC-only storage and comparison semantics across clients?
- What are the expected auth, rate limiting, and persistence requirements beyond this in-memory assignment scope?
