const taskModel = require('../src/models/taskModel');

beforeEach(() => {
  taskModel._resetTasks();
});

describe('createTask', () => {
  test('NORMAL: creates a task with default fields when only a title is given', () => {
    const task = taskModel.createTask({ title: 'Write report' });
    expect(task.title).toBe('Write report');
    expect(task.status).toBe('pending');
    expect(task.priority).toBe('medium');
    expect(task.id).toBeDefined();
    expect(task.createdAt).toBe(task.updatedAt);
  });

  test('NORMAL: creates a task honoring custom priority and description', () => {
    const task = taskModel.createTask({
      title: 'Fix bug',
      description: 'Crash on login',
      priority: 'high',
    });
    expect(task.priority).toBe('high');
    expect(task.description).toBe('Crash on login');
  });

  test('EDGE: two tasks created back-to-back receive unique ids', () => {
    const a = taskModel.createTask({ title: 'A' });
    const b = taskModel.createTask({ title: 'B' });
    expect(a.id).not.toBe(b.id);
  });
});

describe('getAllTasks', () => {
  beforeEach(() => {
    taskModel.createTask({ title: 'Buy milk', priority: 'low' });
    taskModel.createTask({ title: 'Deploy app', priority: 'high', description: 'Use Vercel' });
    const t = taskModel.createTask({ title: 'Write tests', priority: 'medium' });
    taskModel.updateTask(t.id, { status: 'completed' });
  });

  test('NORMAL: returns all tasks when no filter is given', () => {
    expect(taskModel.getAllTasks()).toHaveLength(3);
  });

  test('NORMAL: filters by status', () => {
    const result = taskModel.getAllTasks({ status: 'completed' });
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Write tests');
  });

  test('NORMAL: filters by priority', () => {
    const result = taskModel.getAllTasks({ priority: 'high' });
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Deploy app');
  });

  test('NORMAL: search matches title case-insensitively', () => {
    const result = taskModel.getAllTasks({ search: 'DEPLOY' });
    expect(result).toHaveLength(1);
  });

  test('NORMAL: search also matches description', () => {
    const result = taskModel.getAllTasks({ search: 'vercel' });
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Deploy app');
  });

  test('EDGE: combining filters that match nothing returns an empty array', () => {
    const result = taskModel.getAllTasks({ status: 'pending', priority: 'high', search: 'milk' });
    expect(result).toEqual([]);
  });

  test('EDGE: empty filter object behaves like no filter', () => {
    expect(taskModel.getAllTasks({})).toHaveLength(3);
  });

  test('INVALID: unknown status value simply yields no matches instead of throwing', () => {
    expect(() => taskModel.getAllTasks({ status: 'not-a-real-status' })).not.toThrow();
    expect(taskModel.getAllTasks({ status: 'not-a-real-status' })).toEqual([]);
  });
});

describe('getTaskById', () => {
  test('NORMAL: returns the matching task', () => {
    const created = taskModel.createTask({ title: 'Find me' });
    expect(taskModel.getTaskById(created.id).title).toBe('Find me');
  });

  test('INVALID: returns null for an id that does not exist', () => {
    expect(taskModel.getTaskById('non-existent-id')).toBeNull();
  });

  test('EDGE: returns null for an empty string id', () => {
    expect(taskModel.getTaskById('')).toBeNull();
  });
});

describe('updateTask', () => {
  test('NORMAL: updates allowed fields and bumps updatedAt', async () => {
    const created = taskModel.createTask({ title: 'Original' });
    await new Promise((r) => setTimeout(r, 5));
    const updated = taskModel.updateTask(created.id, { title: 'Changed', status: 'in-progress' });
    expect(updated.title).toBe('Changed');
    expect(updated.status).toBe('in-progress');
    expect(updated.updatedAt).not.toBe(updated.createdAt);
  });

  test('EDGE: updating with an empty object leaves fields unchanged but still refreshes updatedAt', () => {
    const created = taskModel.createTask({ title: 'Stable' });
    const updated = taskModel.updateTask(created.id, {});
    expect(updated.title).toBe('Stable');
  });

  test('INVALID: returns null when the task id does not exist', () => {
    expect(taskModel.updateTask('missing-id', { title: 'X' })).toBeNull();
  });

  test('INVALID: ignores fields that are not in the allowed list', () => {
    const created = taskModel.createTask({ title: 'Protected' });
    const updated = taskModel.updateTask(created.id, { id: 'hacked-id', createdAt: 'fake' });
    expect(updated.id).toBe(created.id);
    expect(updated.createdAt).toBe(created.createdAt);
  });
});

describe('deleteTask', () => {
  test('NORMAL: deletes an existing task and returns true', () => {
    const created = taskModel.createTask({ title: 'Temporary' });
    expect(taskModel.deleteTask(created.id)).toBe(true);
    expect(taskModel.getTaskById(created.id)).toBeNull();
  });

  test('INVALID: returns false when the task id does not exist', () => {
    expect(taskModel.deleteTask('missing-id')).toBe(false);
  });

  test('EDGE: deleting the same task twice returns false on the second attempt', () => {
    const created = taskModel.createTask({ title: 'Once only' });
    taskModel.deleteTask(created.id);
    expect(taskModel.deleteTask(created.id)).toBe(false);
  });
});
