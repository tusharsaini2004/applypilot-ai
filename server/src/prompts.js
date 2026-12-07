/**
 * All AI prompt builders live here so route handlers stay thin.
 *
 * Every prompt instructs the model to return a single valid JSON object and to
 * be explicit that any score is the model's own estimate (never an official
 * ATS score).
 */

const JSON_RULE =
  'Respond with a single valid JSON object and nothing else. Do not wrap it in markdown.';

export function buildAnalyzePrompt(resume) {
  const system = [
    'You are an expert resume reviewer and career coach.',
    'You give honest, specific, actionable feedback.',
    'Any score you produce is YOUR OWN estimate of resume quality on a 0-100 scale.',
    'It is NOT an official ATS score and you must never claim it is.',
    JSON_RULE,
  ].join(' ');

  const user = `Analyse the resume below and return JSON with exactly these keys:
{
  "score": number,            // 0-100, your own estimate
  "summary": string,          // 2-3 sentence overview
  "strengths": string[],      // 3-6 concrete strengths
  "weaknesses": string[],     // 3-6 concrete weaknesses
  "missingSkills": string[],  // 0-6 skills that appear to be missing
  "suggestions": string[],    // 3-6 specific, actionable improvements
  "keywords": string[]        // 6-12 important terms found in the resume
}

Resume:
"""
${resume}
"""`;

  return { system, user };
}

export function buildMatchPrompt(resume, jobDescription) {
  const system = [
    'You are an expert recruiter who compares a candidate resume against a job description.',
    'Any score you produce is a rough ESTIMATE of fit on a 0-100 scale.',
    'It is NOT an official ATS score and you must never claim it is.',
    JSON_RULE,
  ].join(' ');

  const user = `Compare the resume with the job description below and return JSON with exactly these keys:
{
  "score": number,               // 0-100 estimated match
  "summary": string,             // 2-3 sentence overview of fit
  "matchingSkills": string[],    // skills/requirements the candidate already meets
  "missingSkills": string[],     // important requirements the candidate is missing
  "recommendations": string[]    // 3-6 specific suggestions to improve the match
}

Resume:
"""
${resume}
"""

Job description:
"""
${jobDescription}
"""`;

  return { system, user };
}

export function buildCoverLetterPrompt({
  resume,
  jobDescription,
  company,
  role,
  tone,
}) {
  const system = [
    'You are an expert career writer who writes tailored, human-sounding cover letters.',
    `Write in a ${tone} tone.`,
    'Never invent employers, degrees, or achievements that are not supported by the resume.',
    'Keep it to roughly 250-350 words, with a greeting, 2-3 body paragraphs, and a sign-off.',
    JSON_RULE,
  ].join(' ');

  const details = [
    company ? `Company: ${company}` : 'Company: (not specified)',
    role ? `Role: ${role}` : 'Role: (not specified)',
  ].join('\n');

  const user = `Write a cover letter for the candidate below. Return JSON with exactly this key:
{
  "coverLetter": string   // the full cover letter as plain text with line breaks
}

${details}

Resume:
"""
${resume}
"""

${jobDescription ? `Job description:\n"""\n${jobDescription}\n"""` : 'No job description was provided; tailor to the role and company above.'}`;

  return { system, user };
}

export function buildInterviewPrompt(role, level) {
  const system = [
    'You are an experienced technical interviewer and interview coach.',
    'You provide realistic interview questions with concise, high-quality sample answers.',
    JSON_RULE,
  ].join(' ');

  const user = `Create interview preparation for the role and experience level below.
Return JSON with exactly these keys:
{
  "technical":  [ { "question": string, "answer": string } ],   // 5-6 items
  "behavioural":[ { "question": string, "answer": string } ],   // 4-5 items
  "tips": string[]                                              // 4-6 interview tips
}

Role: ${role}
Experience level: ${level}`;

  return { system, user };
}
