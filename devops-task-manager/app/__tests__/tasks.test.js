const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');
const Task = require('../models/task');

let mongoServer;

// --- Setup & Teardown ---
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Task.deleteMany({});
});

// --- Test Suite ---
describe('Task API', () => {

  // POST /api/tasks
  describe('POST /api/tasks', () => {
    it('should create a new task', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({ title: 'Test Task', description: 'A test task', priority: 'high' });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe('Test Task');
      expect(res.body.description).toBe('A test task');
      expect(res.body.priority).toBe('high');
      expect(res.body.status).toBe('pending');
      expect(res.body._id).toBeDefined();
    });

    it('should return 400 if title is missing', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({ description: 'No title' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Title is required');
    });

    it('should use default values for optional fields', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({ title: 'Minimal Task' });

      expect(res.status).toBe(201);
      expect(res.body.description).toBe('');
      expect(res.body.priority).toBe('medium');
      expect(res.body.status).toBe('pending');
    });
  });

  // GET /api/tasks
  describe('GET /api/tasks', () => {
    it('should return an empty array initially', async () => {
      const res = await request(app).get('/api/tasks');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('should return all tasks', async () => {
      await Task.create([
        { title: 'Task 1' },
        { title: 'Task 2' }
      ]);

      const res = await request(app).get('/api/tasks');

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(2);
    });

    it('should filter tasks by status', async () => {
      await Task.create([
        { title: 'Pending Task', status: 'pending' },
        { title: 'Done Task', status: 'completed' }
      ]);

      const res = await request(app).get('/api/tasks?status=completed');

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].title).toBe('Done Task');
    });
  });

  // PUT /api/tasks/:id
  describe('PUT /api/tasks/:id', () => {
    it('should update a task', async () => {
      const task = await Task.create({ title: 'Old Title' });

      const res = await request(app)
        .put(`/api/tasks/${task._id}`)
        .send({ title: 'New Title', status: 'completed' });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('New Title');
      expect(res.body.status).toBe('completed');
    });

    it('should return 404 for non-existent task', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/tasks/${fakeId}`)
        .send({ title: 'Updated' });

      expect(res.status).toBe(404);
    });
  });

  // DELETE /api/tasks/:id
  describe('DELETE /api/tasks/:id', () => {
    it('should delete a task', async () => {
      const task = await Task.create({ title: 'To Delete' });

      const res = await request(app).delete(`/api/tasks/${task._id}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Task deleted successfully');

      const found = await Task.findById(task._id);
      expect(found).toBeNull();
    });

    it('should return 404 for non-existent task', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app).delete(`/api/tasks/${fakeId}`);

      expect(res.status).toBe(404);
    });
  });

  // GET /api/health
  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/api/health');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('OK');
      expect(res.body.timestamp).toBeDefined();
      expect(res.body.uptime).toBeDefined();
    });
  });
});
