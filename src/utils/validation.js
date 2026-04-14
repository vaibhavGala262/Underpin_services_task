function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validateTaskPayload(payload, options = {}) {
  const errors = [];
  const requireTitle = options.requireTitle !== false;

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return ["Request body must be a JSON object."];
  }

  if (requireTitle && !("title" in payload)) {
    errors.push("title is required.");
  }

  if ("title" in payload) {
    if (!isNonEmptyString(payload.title)) {
      errors.push("title must be a non-empty string.");
    } else if (payload.title.trim().length > 100) {
      errors.push("title must be at most 100 characters.");
    }
  }

  if ("description" in payload) {
    if (typeof payload.description !== "string") {
      errors.push("description must be a string.");
    } else if (payload.description.length > 500) {
      errors.push("description must be at most 500 characters.");
    }
  }

  if ("completed" in payload && typeof payload.completed !== "boolean") {
    errors.push("completed must be a boolean.");
  }

  if ("assignee" in payload) {
    if (!isNonEmptyString(payload.assignee)) {
      errors.push("assignee must be a non-empty string.");
    } else if (payload.assignee.trim().length > 100) {
      errors.push("assignee must be at most 100 characters.");
    }
  }

  if ("dueDate" in payload) {
    if (typeof payload.dueDate !== "string") {
      errors.push("dueDate must be an ISO 8601 date string.");
    } else {
      const parsedDate = new Date(payload.dueDate);
      if (Number.isNaN(parsedDate.getTime())) {
        errors.push("dueDate must be a valid ISO 8601 date string.");
      }
    }
  }

  return errors;
}

function validateAssigneePayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return ["Request body must be a JSON object."];
  }

  if (!("assignee" in payload)) {
    return ["assignee is required."];
  }

  if (!isNonEmptyString(payload.assignee)) {
    return ["assignee must be a non-empty string."];
  }

  if (payload.assignee.trim().length > 100) {
    return ["assignee must be at most 100 characters."];
  }

  return [];
}

function parsePagination(query) {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 10 : Number(query.limit);

  // This closes a high-impact production bug class where NaN, zero, negatives, or huge values
  // can silently produce empty slices or unbounded reads instead of a deterministic 400 response.
  if (!Number.isInteger(page) || page < 1) {
    return { error: "page must be a positive integer." };
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return { error: "limit must be an integer between 1 and 100." };
  }

  return {
    page,
    limit,
    offset: (page - 1) * limit
  };
}

module.exports = {
  isNonEmptyString,
  parsePagination,
  validateAssigneePayload,
  validateTaskPayload
};
