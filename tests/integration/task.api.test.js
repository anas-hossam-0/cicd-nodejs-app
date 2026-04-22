const request = require('supertest');
const app = require('../../src/app');
const Task = require('../../src/models/task.model');
const { connect, clearDatabase, closeDatabase } = require('../dbHandler');

// ─── DB LIFECYCLE (30s timeout for WSL/slow systems) ───
beforeAll(async () => await connect(), 30000);
afterEach(async () => await clearDatabase());
afterAll(async () => await closeDatabase());

describe('Task API Endpoints', () => {
  // ─── CREATE ──────────────────────────
  describe('POST /api/tasks', () => {
    it('should create a new task', async () => {
      const res = await request(app).post('/api/tasks').send({
        title: 'Integration Test Task',
        description: 'Created during testing',
        priority: 'high',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Integration Test Task');
      expect(res.body.data._id).toBeDefined();
    });

    it('should return 400 for missing title', async () => {
      const res = await request(app).post('/api/tasks').send({
        description: 'No title',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid status', async () => {
      const res = await request(app).post('/api/tasks').send({
        title: 'Bad Status Task',
        status: 'invalid',
      });

      expect(res.status).toBe(400);
    });
  });

  // ─── GET ALL ─────────────────────────
  describe('GET /api/tasks', () => {
    beforeEach(async () => {
      await Task.create([
        { title: 'Task 1', status: 'pending', priority: 'low' },
        { title: 'Task 2', status: 'completed', priority: 'high' },
        { title: 'Task 3', status: 'pending', priority: 'medium' },
      ]);
    });

    it('should return all tasks', async () => {
      const res = await request(app).get('/api/tasks');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBe(3);
      expect(res.body.total).toBe(3);
    });

    it('should filter by status', async () => {
      const res = await request(app).get('/api/tasks?status=pending');

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(2);
    });

    it('should filter by priority', async () => {
      const res = await request(app).get('/api/tasks?priority=high');

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(1);
    });

    it('should paginate results', async () => {
      const res = await request(app).get('/api/tasks?page=1&limit=2');

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(2);
      expect(res.body.totalPages).toBe(2);
    });
  });

  // ─── GET BY ID ───────────────────────
  describe('GET /api/tasks/:id', () => {
    it('should return a single task', async () => {
      const task = await Task.create({ title: 'Find Me' });
      const res = await request(app).get(`/api/tasks/${task._id}`);

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Find Me');
    });

    it('should return 404 for non-existent task', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app).get(`/api/tasks/${fakeId}`);

      expect(res.status).toBe(404);
    });

    it('should return 400 for invalid ID format', async () => {
      const res = await request(app).get('/api/tasks/invalid-id');

      expect(res.status).toBe(400);
    });
  });

  // ─── UPDATE ──────────────────────────
  describe('PUT /api/tasks/:id', () => {
    it('should update a task', async () => {
      const task = await Task.create({ title: 'Old Title' });

      const res = await request(app).put(`/api/tasks/${task._id}`).send({
        title: 'Updated Title',
        status: 'completed',
      });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Updated Title');
      expect(res.body.data.status).toBe('completed');
    });

    it('should return 404 for non-existent task', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app).put(`/api/tasks/${fakeId}`).send({
        title: 'Wont Work',
      });

      expect(res.status).toBe(404);
    });
  });

  // ─── DELETE ──────────────────────────
  describe('DELETE /api/tasks/:id', () => {
    it('should delete a task', async () => {
      const task = await Task.create({ title: 'Delete Me' });

      const res = await request(app).delete(`/api/tasks/${task._id}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Task deleted successfully');

      const found = await Task.findById(task._id);
      expect(found).toBeNull();
    });

    it('should return 404 for non-existent task', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app).delete(`/api/tasks/${fakeId}`);

      expect(res.status).toBe(404);
    });
  });

  // ─── STATS ───────────────────────────
  describe('GET /api/tasks/stats', () => {
    it('should return task statistics', async () => {
      await Task.create([
        { title: 'Task 1', status: 'pending' },
        { title: 'Task 2', status: 'completed' },
      ]);

      const res = await request(app).get('/api/tasks/stats');

      expect(res.status).toBe(200);
      expect(res.body.data.total).toBe(2);
      expect(res.body.data.byStatus).toBeDefined();
      expect(res.body.data.byPriority).toBeDefined();
    });
  });

  // ─── HEALTH ──────────────────────────
  describe('Health Endpoints', () => {
    it('GET /health/live should return ok', async () => {
      const res = await request(app).get('/health/live');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });

    it('GET /health/ready should return ok when DB connected', async () => {
      const res = await request(app).get('/health/ready');

      expect(res.status).toBe(200);
      expect(res.body.database).toBe('connected');
    });
  });

  // ─── ROOT & 404 ─────────────────────
  describe('Other Routes', () => {
    it('GET / should return welcome message', async () => {
      const res = await request(app).get('/');

      expect(res.status).toBe(200);
      expect(res.body.message).toContain('TaskFlow');
    });

    it('should return 404 for unknown routes', async () => {
      const res = await request(app).get('/unknown/route');

      expect(res.status).toBe(404);
    });
  });
});