import { Router } from 'express';
import health from './health.js';
import analyze from './analyze.js';
import match from './match.js';
import coverLetter from './coverLetter.js';
import interview from './interview.js';

const api = Router();

api.use(health);
api.use(analyze);
api.use(match);
api.use(coverLetter);
api.use(interview);

export default api;
