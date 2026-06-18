const { v4: uuidv4 } = require('uuid');

/**
 * In-memory data store for tasks.
 * NOTE: This resets on cold start when deployed serverlessly (Vercel).
 * For production use, swap this for a persistent database (e.g. MongoDB, Postgres).
 */
let tasks = [];

const VALID_STATUSES = ['pending', 'in-progress', 'completed'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];

/**
 * ORIGINAL (pre-refactor) version of getAllTasks.
 * Kept here only as a comment for documentation of the "before" state.
 * Problems: no input validation, nested ifs, duplicate filtering logic,
 * mutates the caller's expectations by silently ignoring bad filters,
 * and uses == instead of === / unclear variable names.
 *
 * function getAllTasks(filters) {
 *   var result = tasks;
 *   if (filters) {
 *     if (filters.status) {
 *       var temp = [];
 *       for (var i = 0; i < result.length; i++) {
 *         if (result[i].status == filters.status) {
 *           temp.push(result[i]);
 *         }
 *       }
 *       result = temp;
 *     }
 *     if (filters.priority) {
 *       var temp2 = [];
 *       for (var j = 0; j < result.length; j++) {
 *         if (result[j].priority == filters.priority) {
 *           temp2.push(result[j]);
 *         }
 *       }
 *       result = temp2;
 *     }
 *     if (filters.search) {
 *       var temp3 = [];
 *       for (var k = 0; k < result.length; k++) {
 *         if (result[k].title.indexOf(filters.search) != -1) {
 *           temp3.push(result[k]);
 *         }
 *       }
 *       result = temp3;
 *     }
 *   }
 *   return result;
 * }
 */

/**
 * Returns tasks, optionally filtered by status, priority, and a case-insensitive
 * search term matched against the title and description.
 * REFACTORED VERSION — see AI refactor documentation.
 * @param {{status?: string, priority?: string, search?: string}} filters
 * @returns {Array<object>}
 */
function getAllTasks(filters = {}) {
  const { status, priority, search } = filters;

  return tasks.filter((task) => {
    if (status && task.status !== status) return false;
    if (priority && task.priority !== priority) return false;
    if (search) {
      const term = search.toLowerCase();
      const haystack = `${task.title} ${task.description || ''}`.toLowerCase();
      if (!haystack.includes(term)) return false;
    }
    return true;
  });
}

function getTaskById(id) {
  return tasks.find((task) => task.id === id) || null;
}

function createTask({ title, description = '', priority = 'medium', dueDate = null }) {
  const now = new Date().toISOString();
  const newTask = {
    id: uuidv4(),
    title,
    description,
    status: 'pending',
    priority,
    dueDate,
    createdAt: now,
    updatedAt: now,
  };
  tasks.push(newTask);
  return newTask;
}

function updateTask(id, updates) {
  const task = getTaskById(id);
  if (!task) return null;

  const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate'];
  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      task[field] = updates[field];
    }
  }
  task.updatedAt = new Date().toISOString();
  return task;
}

function deleteTask(id) {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
}

/** Test-only helper to reset state between test runs. */
function _resetTasks() {
  tasks = [];
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  _resetTasks,
  VALID_STATUSES,
  VALID_PRIORITIES,
};
