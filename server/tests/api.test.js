import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import app from '../src/app.js';
import { prisma } from '../src/db/prisma.js';

// Capture reset emails deterministically instead of relying on SMTP config.
const mailMock = vi.hoisted(() => ({ last: null }));
vi.mock('../src/utils/mailer.js', () => ({
  isMailConfigured: false,
  sendMail: vi.fn(async (msg) => {
    mailMock.last = msg;
  }),
}));

const RUN = Date.now().toString(36);
const USER_EMAIL = `suite.user.${RUN}@example.com`;
const ADMIN_EMAIL = `suite.admin.${RUN}@example.com`;
const PASSWORD = 'SuitePass!123';
const NEW_PASSWORD = 'SuitePass!456';

const api = () => request(app);
const auth = (token) => ({ Authorization: `Bearer ${token}` });

let user = null; // { id, accessToken, refreshToken }
let adminToken = null;
let toolSlug = null; // a seeded, approved tool
let secondSlug = null;
let categorySlug = null;
let createdToolId = null;

beforeAll(async () => {
  const reg = await api().post('/api/v1/auth/register').send({ name: 'Suite User', email: USER_EMAIL, password: PASSWORD });
  expect(reg.status).toBe(201);
  user = { id: reg.body.data.user.id, ...reg.body.data };

  const adminHash = await bcrypt.hash(PASSWORD, 12);
  await prisma.user.create({ data: { name: 'Suite Admin', email: ADMIN_EMAIL, passwordHash: adminHash, role: 'ADMIN' } });
  const adminLogin = await api().post('/api/v1/auth/login').send({ email: ADMIN_EMAIL, password: PASSWORD });
  expect(adminLogin.status).toBe(200);
  adminToken = adminLogin.body.data.accessToken;

  const list = await api().get('/api/v1/tools?limit=2');
  toolSlug = list.body.data.tools[0].slug;
  secondSlug = list.body.data.tools[1].slug;
  const cats = await api().get('/api/v1/categories');
  categorySlug = cats.body.data.categories[0].slug;
});

afterAll(async () => {
  // Self-cleaning: remove everything this run created, in FK-safe order.
  if (createdToolId) await prisma.tool.deleteMany({ where: { id: createdToolId } });
  await prisma.submission.deleteMany({ where: { user: { email: { in: [USER_EMAIL, ADMIN_EMAIL] } } } });
  await prisma.user.deleteMany({ where: { email: { in: [USER_EMAIL, ADMIN_EMAIL] } } });
  await prisma.$disconnect();
});

describe('envelope and basics', () => {
  it('health reports ok', async () => {
    const res = await api().get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });

  it('unknown route returns the JSON 404 envelope', async () => {
    const res = await api().get('/api/v1/definitely-not-a-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(typeof res.body.message).toBe('string');
  });

  it('malformed JSON body is a 400, not a crash', async () => {
    const res = await api().post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{bad json');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('security headers are present (helmet)', async () => {
    const res = await api().get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('auth', () => {
  it('register rejects a duplicate email with 409', async () => {
    const res = await api().post('/api/v1/auth/register').send({ name: 'Dup', email: USER_EMAIL, password: PASSWORD });
    expect(res.status).toBe(409);
  });

  it('register never exposes passwordHash', async () => {
    const res = await api().post('/api/v1/auth/register').send({ name: 'Peek', email: `peek.${RUN}@example.com`, password: PASSWORD });
    expect(res.status).toBe(201);
    expect(res.body.data.user.passwordHash).toBeUndefined();
    await prisma.user.delete({ where: { email: `peek.${RUN}@example.com` } });
  });

  it('wrong password and unknown email give the identical 401', async () => {
    const wrong = await api().post('/api/v1/auth/login').send({ email: USER_EMAIL, password: 'WrongPass!999' });
    const unknown = await api().post('/api/v1/auth/login').send({ email: `ghost.${RUN}@example.com`, password: PASSWORD });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  it('me works with a token and rejects without one', async () => {
    const ok = await api().get('/api/v1/auth/me').set(auth(user.accessToken));
    expect(ok.status).toBe(200);
    expect(ok.body.data.user.email).toBe(USER_EMAIL);
    const anon = await api().get('/api/v1/auth/me');
    expect(anon.status).toBe(401);
  });

  it('refresh rotates the token pair', async () => {
    const res = await api().post('/api/v1/auth/refresh').send({ refreshToken: user.refreshToken });
    expect(res.status).toBe(200);
    expect(res.body.data.refreshToken).not.toBe(user.refreshToken);
    user.oldRefresh = user.refreshToken;
    user.accessToken = res.body.data.accessToken;
    user.refreshToken = res.body.data.refreshToken;
  });

  it('replaying a rotated refresh token revokes the family (401)', async () => {
    const res = await api().post('/api/v1/auth/refresh').send({ refreshToken: user.oldRefresh });
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/reuse/i);
  });

  it('logout revokes the session; refresh afterwards is rejected', async () => {
    const login = await api().post('/api/v1/auth/login').send({ email: USER_EMAIL, password: PASSWORD });
    expect(login.status).toBe(200);
    const out = await api().post('/api/v1/auth/logout').send({ refreshToken: login.body.data.refreshToken });
    expect(out.status).toBe(200);
    const after = await api().post('/api/v1/auth/refresh').send({ refreshToken: login.body.data.refreshToken });
    expect(after.status).toBe(401);
  });

  it('fresh login restores a working session for later groups', async () => {
    const login = await api().post('/api/v1/auth/login').send({ email: USER_EMAIL, password: PASSWORD });
    expect(login.status).toBe(200);
    user.accessToken = login.body.data.accessToken;
    user.refreshToken = login.body.data.refreshToken;
  });
});

describe('catalog', () => {
  it('lists 10 categories and 30 tags', async () => {
    const cats = await api().get('/api/v1/categories');
    const tags = await api().get('/api/v1/tags');
    expect(cats.body.data.categories).toHaveLength(10);
    expect(tags.body.data.tags).toHaveLength(30);
  });

  it('tools list carries pagination metadata', async () => {
    const res = await api().get('/api/v1/tools?page=1&limit=5');
    expect(res.status).toBe(200);
    expect(res.body.data.tools.length).toBeLessThanOrEqual(5);
    expect(res.body.data.pagination).toMatchObject({ page: 1, limit: 5 });
    expect(res.body.data.pagination.total).toBeGreaterThan(0);
  });

  it('tool detail nests the tool at data.tool', async () => {
    const res = await api().get(`/api/v1/tools/${toolSlug}`);
    expect(res.status).toBe(200);
    expect(res.body.data.tool.slug).toBe(toolSlug);
  });

  it('unknown tool slug is a 404', async () => {
    const res = await api().get('/api/v1/tools/no-such-tool-ever');
    expect(res.status).toBe(404);
  });

  it('search finds notion; trending and compare return arrays', async () => {
    const search = await api().get('/api/v1/tools?q=notion');
    expect(search.body.data.pagination.total).toBeGreaterThanOrEqual(1);
    const trending = await api().get('/api/v1/tools/trending?limit=3');
    expect(Array.isArray(trending.body.data.tools)).toBe(true);
    const compare = await api().get(`/api/v1/tools/compare?slugs=${toolSlug},${secondSlug}`);
    expect(compare.status).toBe(200);
    expect(compare.body.data.tools).toHaveLength(2);
  });
});

describe('reviews and favorites', () => {
  let reviewId = null;
  let baselineCount = null;

  it('creates a review and updates the aggregate', async () => {
    const before = await api().get(`/api/v1/tools/${toolSlug}/reviews`);
    baselineCount = before.body.data.summary.reviewCount;
    const res = await api()
      .post(`/api/v1/tools/${toolSlug}/reviews`)
      .set(auth(user.accessToken))
      .send({ rating: 4, title: 'Solid', comment: 'A sufficiently long comment for validation.' });
    expect([200, 201]).toContain(res.status);
    reviewId = res.body.data.review.id;
    expect(res.body.data.summary.reviewCount).toBe(baselineCount + 1);
  });

  it('a second review on the same tool is a 409', async () => {
    const res = await api()
      .post(`/api/v1/tools/${toolSlug}/reviews`)
      .set(auth(user.accessToken))
      .send({ rating: 5, comment: 'Another sufficiently long comment here.' });
    expect(res.status).toBe(409);
  });

  it("a non-owner cannot edit someone else's review (403)", async () => {
    const res = await api().patch(`/api/v1/reviews/${reviewId}`).set(auth(adminToken)).send({ rating: 1 });
    expect(res.status).toBe(403);
  });

  it('deleting the review restores the aggregate', async () => {
    const res = await api().delete(`/api/v1/reviews/${reviewId}`).set(auth(user.accessToken));
    expect(res.status).toBe(200);
    const after = await api().get(`/api/v1/tools/${toolSlug}/reviews`);
    expect(after.body.data.summary.reviewCount).toBe(baselineCount);
  });

  it('favorite add, list and remove round-trip', async () => {
    const add = await api().post(`/api/v1/tools/${toolSlug}/favorite`).set(auth(user.accessToken));
    expect(add.status).toBe(201);
    const list = await api().get('/api/v1/users/me/favorites').set(auth(user.accessToken));
    expect(list.body.data.favorites.some((f) => f.tool?.slug === toolSlug || f.slug === toolSlug)).toBe(true);
    const del = await api().delete(`/api/v1/tools/${toolSlug}/favorite`).set(auth(user.accessToken));
    expect(del.status).toBe(200);
  });
});

describe('submission and moderation', () => {
  let submissionId = null;
  let submittedSlug = null;

  it('a user can submit a tool (201, PENDING)', async () => {
    const res = await api()
      .post('/api/v1/tools')
      .set(auth(user.accessToken))
      .send({
        name: `Suite Tool ${RUN}`,
        tagline: 'Created by the automated test suite',
        description: 'A description long enough to pass validation.',
        websiteUrl: 'https://example.com',
        categorySlug,
        pricingModel: 'FREE',
      });
    expect(res.status).toBe(201);
    expect(res.body.data.tool.status).toBe('PENDING');
    createdToolId = res.body.data.tool.id;
    submittedSlug = res.body.data.tool.slug;
  });

  it('non-admins are refused from the admin surface (403)', async () => {
    const res = await api().get('/api/v1/admin/stats').set(auth(user.accessToken));
    expect(res.status).toBe(403);
  });

  it('admin sees the submission in the queue and approves it', async () => {
    const queue = await api().get('/api/v1/admin/submissions?status=PENDING').set(auth(adminToken));
    expect(queue.status).toBe(200);
    const mine = queue.body.data.submissions.find((s) => s.toolName === `Suite Tool ${RUN}`);
    expect(mine).toBeTruthy();
    submissionId = mine.id;
    const approve = await api().post(`/api/v1/admin/submissions/${submissionId}/approve`).set(auth(adminToken));
    expect(approve.status).toBe(200);
    const detail = await api().get(`/api/v1/tools/${submittedSlug}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.tool.status).toBe('APPROVED');
  });
});

describe('password reset', () => {
  it('forgot-password answers identically for known and unknown emails', async () => {
    const known = await api().post('/api/v1/auth/forgot-password').send({ email: USER_EMAIL });
    const unknown = await api().post('/api/v1/auth/forgot-password').send({ email: `ghost.${RUN}@example.com` });
    expect(known.status).toBe(200);
    expect(unknown.status).toBe(200);
    expect(known.body.message).toBe(unknown.body.message);
  });

  it('the emailed token resets the password exactly once', async () => {
    expect(mailMock.last?.to).toBe(USER_EMAIL);
    const token = mailMock.last.text.match(/token=([a-f0-9]{64})/)?.[1];
    expect(token).toBeTruthy();

    const short = await api().post('/api/v1/auth/reset-password').send({ token, password: 'short' });
    expect(short.status).toBe(400);

    const ok = await api().post('/api/v1/auth/reset-password').send({ token, password: NEW_PASSWORD });
    expect(ok.status).toBe(200);

    const replay = await api().post('/api/v1/auth/reset-password').send({ token, password: NEW_PASSWORD });
    expect(replay.status).toBe(400);

    const oldLogin = await api().post('/api/v1/auth/login').send({ email: USER_EMAIL, password: PASSWORD });
    expect(oldLogin.status).toBe(401);
    const newLogin = await api().post('/api/v1/auth/login').send({ email: USER_EMAIL, password: NEW_PASSWORD });
    expect(newLogin.status).toBe(200);
  });

  it('a bogus reset token is refused', async () => {
    const res = await api().post('/api/v1/auth/reset-password').send({ token: 'f'.repeat(64), password: NEW_PASSWORD });
    expect(res.status).toBe(400);
  });
});

describe('validation', () => {
  it('short passwords are rejected with field details', async () => {
    const res = await api().post('/api/v1/auth/register').send({ name: 'X', email: `bad.${RUN}@example.com`, password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('invalid query params are rejected', async () => {
    const res = await api().get('/api/v1/tools?page=-1');
    expect(res.status).toBe(400);
  });
});