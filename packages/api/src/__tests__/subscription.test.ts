/**
 * Integration tests for subscription API routes.
 * Uses supertest to exercise the full Express middleware stack.
 */

import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../index';
import { subscriptionService } from '../services/subscriptionService';

const JWT_SECRET = 'dev-secret-change-in-production';

function makeToken(userId = 'user_test') {
  return jwt.sign({ id: userId, email: 'test@example.com' }, JWT_SECRET, { expiresIn: '1h' });
}

const AUTH = `Bearer ${makeToken()}`;

// Reset store state between tests by re-seeding
beforeEach(() => {
  // Force a fresh seed by accessing a new userId per test suite run
  // The in-memory store seeds on first access, so we use a fixed userId
  // and rely on the service's seed logic.
});

// ---------------------------------------------------------------------------
// GET /api/subscription
// ---------------------------------------------------------------------------
describe('GET /api/subscription', () => {
  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/subscription');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('returns 401 with a malformed token', async () => {
    const res = await request(app)
      .get('/api/subscription')
      .set('Authorization', 'Bearer bad.token.here');
    expect(res.status).toBe(401);
  });

  it('returns subscription data for authenticated user', async () => {
    const res = await request(app)
      .get('/api/subscription')
      .set('Authorization', AUTH);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      tier: expect.any(String),
      status: expect.any(String),
      billingCycle: expect.any(String),
      limits: expect.any(Object),
      usage: expect.any(Object),
    });
  });
});

// ---------------------------------------------------------------------------
// POST /api/subscription/change-plan
// ---------------------------------------------------------------------------
describe('POST /api/subscription/change-plan', () => {
  it('returns 401 without auth', async () => {
    const res = await request(app)
      .post('/api/subscription/change-plan')
      .send({ targetTier: 'enterprise' });
    expect(res.status).toBe(401);
  });

  it('returns 400 for invalid targetTier', async () => {
    const res = await request(app)
      .post('/api/subscription/change-plan')
      .set('Authorization', AUTH)
      .send({ targetTier: 'ultra' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 for invalid billingCycle', async () => {
    const res = await request(app)
      .post('/api/subscription/change-plan')
      .set('Authorization', AUTH)
      .send({ targetTier: 'pro', billingCycle: 'weekly' });
    expect(res.status).toBe(400);
  });

  it('upgrades plan successfully', async () => {
    // Use a dedicated user so shared in-memory state doesn't affect this test
    const userId = 'user_upgrade_test';
    const token = `Bearer ${makeToken(userId)}`;
    // Seed the user on free tier so upgrade to enterprise is valid
    await request(app).get('/api/subscription').set('Authorization', token);

    const res = await request(app)
      .post('/api/subscription/change-plan')
      .set('Authorization', token)
      .send({ targetTier: 'enterprise', billingCycle: 'yearly' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tier).toBe('enterprise');
    expect(res.body.data.billingCycle).toBe('yearly');
    expect(res.body.message).toMatch(/upgraded/i);
  });

  it('rejects downgrade when usage exceeds new tier limits', async () => {
    // Seed a user with high usage then try to downgrade to free
    const userId = 'user_high_usage';
    const token = `Bearer ${makeToken(userId)}`;

    // First call seeds the user with pro defaults (42300 API calls > free limit of 1000)
    await request(app).get('/api/subscription').set('Authorization', token);

    const res = await request(app)
      .post('/api/subscription/change-plan')
      .set('Authorization', token)
      .send({ targetTier: 'free' });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/API call usage/i);
  });
});

// ---------------------------------------------------------------------------
// POST /api/subscription/cancel
// ---------------------------------------------------------------------------
describe('POST /api/subscription/cancel', () => {
  it('returns 401 without auth', async () => {
    const res = await request(app).post('/api/subscription/cancel');
    expect(res.status).toBe(401);
  });

  it('cancels subscription successfully', async () => {
    const userId = 'user_cancel';
    const token = `Bearer ${makeToken(userId)}`;

    const res = await request(app)
      .post('/api/subscription/cancel')
      .set('Authorization', token)
      .send({ reason: 'Too expensive' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('cancelled');
    expect(res.body.data.nextPaymentDate).toBeNull();
    expect(res.body.message).toMatch(/cancelled/i);
  });

  it('rejects reason longer than 500 chars', async () => {
    const res = await request(app)
      .post('/api/subscription/cancel')
      .set('Authorization', AUTH)
      .send({ reason: 'x'.repeat(501) });
    expect(res.status).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// Unit tests for SubscriptionService
// ---------------------------------------------------------------------------
describe('SubscriptionService', () => {
  it('seeds a default subscription on first access', () => {
    const sub = subscriptionService.getByUserId('brand_new_user');
    expect(sub.tier).toBe('pro');
    expect(sub.status).toBe('active');
  });

  it('correctly identifies upgrades vs downgrades', () => {
    expect(subscriptionService.isUpgrade('free', 'pro')).toBe(true);
    expect(subscriptionService.isUpgrade('pro', 'enterprise')).toBe(true);
    expect(subscriptionService.isUpgrade('pro', 'free')).toBe(false);
    expect(subscriptionService.isUpgrade('enterprise', 'pro')).toBe(false);
  });

  it('throws on downgrade when seats exceed new limit', () => {
    const userId = 'user_seats_test';
    const sub = subscriptionService.getByUserId(userId);
    // Manually set usage above free tier seat limit
    (sub.usage as { seats: number }).seats = 5;

    expect(() => subscriptionService.changeTier(userId, 'free')).toThrow(/seat count/i);
  });
});
