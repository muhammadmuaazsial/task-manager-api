const request = require('supertest');
const app = require('../src/app');
const taskModel = require('../src/models/taskModel');

beforeEach(() => {
  taskModel._resetTasks();
});

describe('GET /health', () => {
  test('NORMAL: returns a healthy status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
  });
});

describe('POST /api/tasks', () => {
  test('NORMAL: creates a task and returns 201 with the created resource', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'Learn CI/CD' });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Learn CI/CD');
    expect(res.body.id).toBeDefined();
  });

  test('INVALID: returns 400 when title is missing', async () => {
    const res = await request(app).post('/api/tasks').send({ description: 'No title' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  test('INVALID: returns 400 for an unsupported priority', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'X', priority: 'urgent' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/tasks', () => {
  test('NORMAL: lists all created tasks', async () => {
    await request(app).post('/api/tasks').send({ title: 'A' });
    await request(app).post('/api/tasks').send({ title: 'B' });
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(2);
  });

  test('EDGE: returns an empty array when no tasks exist', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(200);
    expect(res.body.tasks).toEqual([]);
  });

  test('NORMAL: supports filtering by status via query string', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Filter me' });
    await request(app).put(`/api/tasks/${created.body.id}`).send({ status: 'completed' });
    const res = await request(app).get('/api/tasks?status=completed');
    expect(res.body.count).toBe(1);
  });
});

describe('GET /api/tasks/:id', () => {
  test('NORMAL: returns the task when it exists', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Findable' });
    const res = await request(app).get(`/api/tasks/${created.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Findable');
  });

  test('INVALID: returns 404 for a non-existent id', async () => {
    const res = await request(app).get('/api/tasks/does-not-exist');
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/tasks/:id', () => {
  test('NORMAL: updates an existing task', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Old title' });
    const res = await request(app)
      .put(`/api/tasks/${created.body.id}`)
      .send({ title: 'New title' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('New title');
  });

  test('INVALID: returns 404 when updating a non-existent task', async () => {
    const res = await request(app).put('/api/tasks/missing-id').send({ title: 'X' });
    expect(res.status).toBe(404);
  });

  test('INVALID: returns 400 when the update body is empty', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Has fields' });
    const res = await request(app).put(`/api/tasks/${created.body.id}`).send({});
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/tasks/:id', () => {
  test('NORMAL: deletes an existing task and returns 204', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Delete me' });
    const res = await request(app).delete(`/api/tasks/${created.body.id}`);
    expect(res.status).toBe(204);
  });

  test('INVALID: returns 404 when deleting a non-existent task', async () => {
    const res = await request(app).delete('/api/tasks/missing-id');
    expect(res.status).toBe(404);
  });
});

describe('Unknown routes', () => {
  test('EDGE: returns 404 with a descriptive error for an unmapped route', async () => {
    const res = await request(app).get('/api/not-a-real-route');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });
});
