import { PRICING_PLANS } from '../config/pricing.mjs';

export function createSubscription(req, currentUser) {
  if (!currentUser || !currentUser.id) {
    return { status: 401, body: { error: 'Authentication required' } };
  }
  const planId = String(req?.body?.planId || '');
  const plan = Object.hasOwn(PRICING_PLANS, planId) ? PRICING_PLANS[planId] : null;
  if (!plan) {
    return { status: 400, body: { error: 'Invalid subscription plan' } };
  }
  return {
    status: 201,
    body: {
      userId: currentUser.id,
      planId: plan.id,
      amountUsd: plan.amountUsd,
      interval: plan.interval
    }
  };
}
