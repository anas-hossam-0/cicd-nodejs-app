const mongoose = require('mongoose');
const Task = require('../../src/models/task.model');
const { connect, clearDatabase, closeDatabase } = require('../dbHandler');

// ─── DB LIFECYCLE (30s timeout for WSL/slow systems) ───
beforeAll(async () => await connect(), 30000);
afterEach(async () => await clearDatabase());
afterAll(async () => await closeDatabase());

describe('Task Model', () => {
  it('should create a task with valid fields', async () => {
    const taskData = {
      title: 'Test Task',
      description: 'Test description',
      status: 'pending',
      priority: 'high',
    };

    const task = await Task.create(taskData);

    expect(task.title).toBe('Test Task');
    expect(task.description).toBe('Test description');
    expect(task.status).toBe('pending');
    expect(task.priority).toBe('high');
    expect(task._id).toBeDefined();
    expect(task.createdAt).toBeDefined();
    expect(task.updatedAt).toBeDefined();
  });

  it('should apply default values', async () => {
    const task = await Task.create({ title: 'Minimal Task' });

    expect(task.status).toBe('pending');
    expect(task.priority).toBe('medium');
    expect(task.description).toBe('');
  });

  it('should fail without title', async () => {
    await expect(Task.create({})).rejects.toThrow(/Title is required/);
  });

  it('should fail with short title', async () => {
    await expect(Task.create({ title: 'ab' })).rejects.toThrow(
      /at least 3 characters/,
    );
  });

  it('should fail with invalid status', async () => {
    await expect(
      Task.create({ title: 'Test Task', status: 'invalid' }),
    ).rejects.toThrow();
  });

  it('should fail with invalid priority', async () => {
    await expect(
      Task.create({ title: 'Test Task', priority: 'urgent' }),
    ).rejects.toThrow();
  });

  it('should trim title and description', async () => {
    const task = await Task.create({
      title: '  Spaced Task  ',
      description: '  Spaced Desc  ',
    });

    expect(task.title).toBe('Spaced Task');
    expect(task.description).toBe('Spaced Desc');
  });
});