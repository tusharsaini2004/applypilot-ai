import { Router } from 'express';
import { config, isGroqConfigured } from '../config.js';
import { ok } from '../lib/http.js';

const router = Router();

/**
 * GET /api/health
 * Used by the frontend Topbar to show "API online" / "AI configured" badges.
 */
router.get('/health', (_req, res) => {
  ok(res, {
    status: 'ok',
    aiConfigured: isGroqConfigured(),
    model: config.groqModel,
    time: new Date().toISOString(),
  });
});

export default router;
