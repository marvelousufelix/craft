/**
 * Subscription routes
 *
 * GET    /api/subscription          – fetch current user's subscription
 * POST   /api/subscription/upgrade  – upgrade or downgrade plan
 * POST   /api/subscription/cancel   – cancel subscription
 */

import { Router, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { subscriptionService } from '../services/subscriptionService';
import { ApiResponse, Subscription, SubscriptionTier, BillingCycle } from '../types/subscription';

const router = Router();

// All subscription routes require authentication
router.use(authenticate);

// ---------------------------------------------------------------------------
// GET /api/subscription
// ---------------------------------------------------------------------------
router.get('/', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const subscription = subscriptionService.getByUserId(userId);
  const response: ApiResponse<Subscription> = { success: true, data: subscription };
  res.json(response);
});

// ---------------------------------------------------------------------------
// POST /api/subscription/change-plan
// ---------------------------------------------------------------------------
router.post(
  '/change-plan',
  [
    body('targetTier')
      .isIn(['free', 'pro', 'enterprise'])
      .withMessage('targetTier must be one of: free, pro, enterprise'),
    body('billingCycle')
      .optional()
      .isIn(['monthly', 'yearly'])
      .withMessage('billingCycle must be monthly or yearly'),
  ],
  (req: AuthenticatedRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, error: errors.array()[0].msg });
      return;
    }

    const userId = req.user!.id;
    const { targetTier, billingCycle } = req.body as {
      targetTier: SubscriptionTier;
      billingCycle?: BillingCycle;
    };

    try {
      // Capture current tier BEFORE mutation so isUpgrade comparison is correct
      const currentTier = subscriptionService.getByUserId(userId).tier;
      const updated = subscriptionService.changeTier(userId, targetTier, billingCycle);
      const isUpgrade = subscriptionService.isUpgrade(currentTier, targetTier);
      const response: ApiResponse<Subscription> = {
        success: true,
        data: updated,
        message: isUpgrade ? 'Plan upgraded successfully.' : 'Plan downgraded successfully.',
      };
      res.json(response);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to change plan';
      res.status(422).json({ success: false, error: message });
    }
  },
);

// ---------------------------------------------------------------------------
// POST /api/subscription/cancel
// ---------------------------------------------------------------------------
router.post(
  '/cancel',
  [body('reason').optional().isString().trim().isLength({ max: 500 })],
  (req: AuthenticatedRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, error: errors.array()[0].msg });
      return;
    }

    const userId = req.user!.id;
    try {
      const updated = subscriptionService.cancel(userId);
      const response: ApiResponse<Subscription> = {
        success: true,
        data: updated,
        message: 'Subscription cancelled. You will retain access until the end of your billing period.',
      };
      res.json(response);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to cancel subscription';
      res.status(500).json({ success: false, error: message });
    }
  },
);

export default router;
