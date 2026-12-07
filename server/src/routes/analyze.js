import { Router } from 'express';
import { config } from '../config.js';
import { asyncHandler, ok, requireString } from '../lib/http.js';
import { chat, parseJSON } from '../lib/groq.js';
import { clampScore, toText, toStringArray } from '../lib/normalize.js';
import { buildAnalyzePrompt } from '../prompts.js';

const router = Router();

/** POST /api/analyze  body: { resume } */
router.post(
  '/analyze',
  asyncHandler(async (req, res) => {
    const resume = requireString(req.body?.resume, 'resume', {
      max: config.maxTextLength,
    });

    const { system, user } = buildAnalyzePrompt(resume);
    const raw = await chat({ system, user, json: true, temperature: 0.2, maxTokens: 1800 });
    const data = parseJSON(raw);

    ok(res, {
      score: clampScore(data.score),
      summary: toText(data.summary, 'No summary was provided.'),
      strengths: toStringArray(data.strengths),
      weaknesses: toStringArray(data.weaknesses),
      missingSkills: toStringArray(data.missingSkills),
      suggestions: toStringArray(data.suggestions),
      keywords: toStringArray(data.keywords, { max: 16 }),
    });
  }),
);

export default router;
