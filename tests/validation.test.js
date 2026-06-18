const { validateCreateTask, validateUpdateTask } = require('../src/utils/validation');

describe('validateCreateTask', () => {
  test('NORMAL: passes with only a valid title', () => {
    const { valid, errors } = validateCreateTask({ title: 'Ship feature' });
    expect(valid).toBe(true);
    expect(errors).toHaveLength(0);
  });

  test('NORMAL: passes with all optional fields filled correctly', () => {
    const { valid } = validateCreateTask({
      title: 'Ship feature',
      description: 'Final QA pass',
      priority: 'high',
      dueDate: '2026-07-01',
    });
    expect(valid).toBe(true);
  });

  test('INVALID: fails when title is missing', () => {
    const { valid, errors } = validateCreateTask({});
    expect(valid).toBe(false);
    expect(errors.some((e) => e.toLowerCase().includes('title'))).toBe(true);
  });

  test('INVALID: fails when title is only whitespace', () => {
    const { valid } = validateCreateTask({ title: '   ' });
    expect(valid).toBe(false);
  });

  test('EDGE: fails when title exceeds 200 characters', () => {
    const { valid, errors } = validateCreateTask({ title: 'a'.repeat(201) });
    expect(valid).toBe(false);
    expect(errors.some((e) => e.includes('200'))).toBe(true);
  });

  test('EDGE: a title of exactly 200 characters is accepted', () => {
    const { valid } = validateCreateTask({ title: 'a'.repeat(200) });
    expect(valid).toBe(true);
  });

  test('INVALID: rejects an unsupported priority value', () => {
    const { valid, errors } = validateCreateTask({ title: 'X', priority: 'urgent' });
    expect(valid).toBe(false);
    expect(errors.some((e) => e.toLowerCase().includes('priority'))).toBe(true);
  });

  test('INVALID: rejects a malformed due date', () => {
    const { valid } = validateCreateTask({ title: 'X', dueDate: 'not-a-date' });
    expect(valid).toBe(false);
  });

  test('INVALID: request body that is not an object is rejected', () => {
    const { valid, errors } = validateCreateTask(null);
    expect(valid).toBe(false);
    expect(errors[0]).toMatch(/JSON object/);
  });
});

describe('validateUpdateTask', () => {
  test('NORMAL: passes when updating a single valid field', () => {
    const { valid } = validateUpdateTask({ status: 'completed' });
    expect(valid).toBe(true);
  });

  test('EDGE: fails when the update body is an empty object', () => {
    const { valid, errors } = validateUpdateTask({});
    expect(valid).toBe(false);
    expect(errors.some((e) => e.toLowerCase().includes('at least one field'))).toBe(true);
  });

  test('INVALID: fails when status is not a recognized value', () => {
    const { valid } = validateUpdateTask({ status: 'archived' });
    expect(valid).toBe(false);
  });

  test('INVALID: request body that is an array is rejected', () => {
    const { valid } = validateUpdateTask([]);
    expect(valid).toBe(false);
  });

  test('EDGE: an empty-string title is rejected even though the key is present', () => {
    const { valid } = validateUpdateTask({ title: '' });
    expect(valid).toBe(false);
  });
});
