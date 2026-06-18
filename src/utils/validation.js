const { VALID_STATUSES, VALID_PRIORITIES } = require('../models/taskModel');

/**
 * Validates the payload for creating a new task.
 * @param {object} data
 * @returns {{valid: boolean, errors: string[]}}
 */
function validateCreateTask(data) {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Request body must be a JSON object.'] };
  }

  if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
    errors.push('Title is required and must be a non-empty string.');
  } else if (data.title.length > 200) {
    errors.push('Title must be 200 characters or fewer.');
  }

  if (data.description !== undefined && typeof data.description !== 'string') {
    errors.push('Description must be a string.');
  }

  if (data.priority !== undefined && !VALID_PRIORITIES.includes(data.priority)) {
    errors.push(`Priority must be one of: ${VALID_PRIORITIES.join(', ')}.`);
  }

  if (data.dueDate !== undefined && data.dueDate !== null) {
    const parsed = new Date(data.dueDate);
    if (Number.isNaN(parsed.getTime())) {
      errors.push('Due date must be a valid date string.');
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validates the payload for updating an existing task.
 * All fields are optional, but if present must be the correct type/value.
 * @param {object} data
 * @returns {{valid: boolean, errors: string[]}}
 */
function validateUpdateTask(data) {
  const errors = [];

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { valid: false, errors: ['Request body must be a JSON object.'] };
  }

  if (Object.keys(data).length === 0) {
    errors.push('At least one field must be provided to update.');
  }

  if (data.title !== undefined) {
    if (typeof data.title !== 'string' || data.title.trim().length === 0) {
      errors.push('Title must be a non-empty string.');
    }
  }

  if (data.status !== undefined && !VALID_STATUSES.includes(data.status)) {
    errors.push(`Status must be one of: ${VALID_STATUSES.join(', ')}.`);
  }

  if (data.priority !== undefined && !VALID_PRIORITIES.includes(data.priority)) {
    errors.push(`Priority must be one of: ${VALID_PRIORITIES.join(', ')}.`);
  }

  if (data.dueDate !== undefined && data.dueDate !== null) {
    const parsed = new Date(data.dueDate);
    if (Number.isNaN(parsed.getTime())) {
      errors.push('Due date must be a valid date string.');
    }
  }

  return { valid: errors.length === 0, errors };
}

module.exports = { validateCreateTask, validateUpdateTask };
