const taskModel = require('../models/taskModel');
const { validateCreateTask, validateUpdateTask } = require('../utils/validation');

function listTasks(req, res) {
  const { status, priority, search } = req.query;
  const tasks = taskModel.getAllTasks({ status, priority, search });
  res.status(200).json({ count: tasks.length, tasks });
}

function getTask(req, res) {
  const task = taskModel.getTaskById(req.params.id);
  if (!task) {
    return res.status(404).json({ error: `Task with id '${req.params.id}' not found.` });
  }
  res.status(200).json(task);
}

function createTask(req, res) {
  const { valid, errors } = validateCreateTask(req.body);
  if (!valid) {
    return res.status(400).json({ errors });
  }
  const task = taskModel.createTask(req.body);
  res.status(201).json(task);
}

function updateTask(req, res) {
  const { valid, errors } = validateUpdateTask(req.body);
  if (!valid) {
    return res.status(400).json({ errors });
  }
  const updated = taskModel.updateTask(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: `Task with id '${req.params.id}' not found.` });
  }
  res.status(200).json(updated);
}

function deleteTask(req, res) {
  const deleted = taskModel.deleteTask(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: `Task with id '${req.params.id}' not found.` });
  }
  res.status(204).send();
}

module.exports = { listTasks, getTask, createTask, updateTask, deleteTask };
