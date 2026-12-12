const request = require('supertest');
const app = require('../src/index');

describe('SmartBee API', () => {
  let token;

  beforeAll(async () => {
    const email = `test-${Date.now()}@example.com`;
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email, password: 'password123', name: 'Test User' });
    token = res.body.data.token;
  });

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
  });

  it('GET /api/auth/me requires auth', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/me returns user when authenticated', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBeDefined();
  });

  it('CRUD modules', async () => {
    const create = await request(app)
      .post('/api/modules')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: 'CS101',
        name: 'Intro to CS',
        credits: '3',
        semester: 'Fall 2026',
        instructor: 'Dr. Smith',
      });
    expect(create.status).toBe(201);
    const id = create.body.data.id;

    const list = await request(app)
      .get('/api/modules')
      .set('Authorization', `Bearer ${token}`);
    expect(list.body.data.length).toBeGreaterThanOrEqual(1);

    await request(app)
      .delete(`/api/modules/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204);
  });

  it('records, updates, lists and deletes attendance', async () => {
    const auth = { Authorization: `Bearer ${token}` };
    const mod = await request(app)
      .post('/api/modules')
      .set(auth)
      .send({ code: 'CS202', name: 'Databases', credits: '3', semester: 'Fall 2026', instructor: 'Dr. Lee' });
    const moduleId = mod.body.data.id;

    const first = await request(app)
      .post('/api/attendance')
      .set(auth)
      .send({ moduleId, date: '2026-10-12', status: 'present' });
    expect(first.status).toBe(201);

    // Same module and date updates the existing record instead of adding one
    const again = await request(app)
      .post('/api/attendance')
      .set(auth)
      .send({ moduleId, date: '2026-10-12', status: 'late' });
    expect(again.body.data.id).toBe(first.body.data.id);
    expect(again.body.data.status).toBe('late');

    const list = await request(app).get(`/api/attendance?moduleId=${moduleId}`).set(auth);
    expect(list.body.data).toHaveLength(1);

    await request(app).delete(`/api/attendance/${first.body.data.id}`).set(auth).expect(204);
    await request(app).delete(`/api/attendance/${first.body.data.id}`).set(auth).expect(404);

    const after = await request(app).get(`/api/attendance?moduleId=${moduleId}`).set(auth);
    expect(after.body.data).toHaveLength(0);
  });

  it("cannot delete another user's attendance", async () => {
    const other = await request(app)
      .post('/api/auth/register')
      .send({ email: `other-${Date.now()}@example.com`, password: 'password123', name: 'Other' });
    const otherAuth = { Authorization: `Bearer ${other.body.data.token}` };
    const mod = await request(app)
      .post('/api/modules')
      .set(otherAuth)
      .send({ code: 'MA101', name: 'Maths', credits: '3', semester: 'Fall 2026', instructor: 'Dr. Kim' });
    const rec = await request(app)
      .post('/api/attendance')
      .set(otherAuth)
      .send({ moduleId: mod.body.data.id, date: '2026-10-12', status: 'present' });

    await request(app)
      .delete(`/api/attendance/${rec.body.data.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
  });
});
