import test from 'node:test';
import assert from 'node:assert/strict';
import { createSubscription } from '../src/api/subscriptions.mjs';

test('rejects unauthenticated subscription request', () => {
  const res = createSubscription({ body: { planId: 'monthly' } }, null);
  assert.equal(res.status, 401);
});

test('uses server-side authoritative price for yearly plan', () => {
  const res = createSubscription({ body: { planId: 'yearly', amountUsd: 1 } }, { id: 'u-1' });
  assert.equal(res.status, 201);
  assert.equal(res.body.amountUsd, 190);
});
