import { Router } from 'express';
import { config } from '../config.js';
import { asyncHandler, ok, optionalString, requireString } from '../lib/http.js';
import { chat, parseJSON } from '../lib/groq.js';
import { toText } from '../lib/normalize.js';
import { buildCoverLetterPrompt } from '../prompts.js';

const router = Router();

/** POST /api/cover-letter  body: { resume, jobDescription?, company?, role?, tone? } */
router.post(
  '/cover-letter',
  asyncHandler(async (req, res) => {
    const resume = requireString(req.body?.resume, 'resume', {
      max: config.maxTextLength,
    });
    const jobDescription = optionalString(req.body?.jobDescription, 'jobDescription', {
      max: config.maxTextLength,
    });
    const company = optionalString(req.body?.company, 'company', { max: 200 });
    const role = optionalString(req.body?.role, 'role', { max: 200 });
    const tone = optionalString(req.body?.tone, 'tone', { max: 40, fallback: 'professional' });

    const { system, user } = buildCoverLetterPrompt({
      resume,
      jobDescription,
      company,
      role,
      tone,
    });
    const raw = await chat({ system, user, json: true, temperature: 0.7, maxTokens: 1500 });
    const data = parseJSON(raw);

    ok(res, {
      coverLetter: toText(data.coverLetter ?? data.letter ?? data.text, ''),
    });
  }),
);

export default router;
