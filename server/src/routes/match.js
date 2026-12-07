import { Router } from 'express';
import { config } from '../config.js';
import { asyncHandler, ok, requireString } from '../lib/http.js';
import { chat, parseJSON } from '../lib/groq.js';
import { clampScore, toText, toStringArray } from '../lib/normalize.js';
import { buildMatchPrompt } from '../prompts.js';

const router = Router();

/** POST /api/match  body: { resume, jobDescription } */
router.post(
  '/match',
  asyncHandler(async (req, res) => {
    const resume = requireString(req.body?.resume, 'resume', {
      max: config.maxTextLength,
    });
    const jobDescription = requireString(req.body?.jobDescription, 'jobDescription', {
      max: config.maxTextLength,
    });

    const { system, user } = buildMatchPrompt(resume, jobDescription);
    const raw = await chat({ system, user, json: true, temperature: 0.2, maxTokens: 1800 });
    const data = parseJSON(raw);

    ok(res, {
      score: clampScore(data.score),
      summary: toText(data.summary, 'No summary was provided.'),
      matchingSkills: toStringArray(data.matchingSkills),
      missingSkills: toStringArray(data.missingSkills),
      recommendations: toStringArray(data.recommendations),
    });
  }),
);

export default router;
