import { Router } from 'express';
import { asyncHandler, ok, optionalString, requireString } from '../lib/http.js';
import { chat, parseJSON } from '../lib/groq.js';
import { toQnAArray, toStringArray } from '../lib/normalize.js';
import { buildInterviewPrompt } from '../prompts.js';

const router = Router();

/** POST /api/interview  body: { role, level? } */
router.post(
  '/interview',
  asyncHandler(async (req, res) => {
    const role = requireString(req.body?.role, 'role', { max: 200 });
    const level = optionalString(req.body?.level, 'level', {
      max: 60,
      fallback: 'mid-level',
    });

    const { system, user } = buildInterviewPrompt(role, level);
    const raw = await chat({ system, user, json: true, temperature: 0.5, maxTokens: 2500 });
    const data = parseJSON(raw);

    ok(res, {
      role,
      level,
      technical: toQnAArray(data.technical),
      behavioural: toQnAArray(data.behavioural ?? data.behavioral),
      tips: toStringArray(data.tips, { max: 8 }),
    });
  }),
);

export default router;
