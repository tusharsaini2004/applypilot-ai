import Groq from 'groq-sdk';
import { config, isGroqConfigured } from '../config.js';
import { serviceUnavailable, upstreamError } from './errors.js';

let client = null;

function getClient() {
  if (!isGroqConfigured()) {
    throw serviceUnavailable(
      'Groq is not configured. Add a real GROQ_API_KEY to server/.env and restart the server.',
    );
  }
  if (!client) {
    client = new Groq({
      apiKey: config.groqApiKey,
      // Abort a slow upstream call and retry once — keeps a single request
      // well inside the server's per-request timeout.
      timeout: config.aiTimeoutMs,
      maxRetries: 1,
    });
  }
  return client;
}

/**
 * Heuristic: does this error mean "the model is not usable on this account"?
 * Groq returns 400/404 with messages about decommissioned / not-found models.
 */
function isModelError(error) {
  const msg = String(error?.message || '').toLowerCase();
  const mentionsModel = msg.includes('model');
  const isUnusable =
    msg.includes('decommission') ||
    msg.includes('does not exist') ||
    msg.includes('not found') ||
    msg.includes('not supported') ||
    msg.includes('no longer') ||
    msg.includes('invalid model');
  return mentionsModel && isUnusable;
}

async function run({ model, system, user, temperature, maxTokens, json }) {
  const groq = getClient();

  const payload = {
    model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature,
    max_tokens: maxTokens,
  };

  // Ask for strict JSON when the caller wants structured output.
  if (json) {
    payload.response_format = { type: 'json_object' };
  }

  const completion = await groq.chat.completions.create(payload);
  return completion?.choices?.[0]?.message?.content ?? '';
}

/**
 * Send a chat completion to Groq and return the raw assistant text.
 * If the configured model is unavailable, retry once with the fallback model
 * and log a clear warning.
 */
export async function chat({
  system,
  user,
  temperature = 0.3,
  maxTokens = 2000,
  json = false,
}) {
  try {
    return await run({
      model: config.groqModel,
      system,
      user,
      temperature,
      maxTokens,
      json,
    });
  } catch (error) {
    // A missing key is a clear, actionable client-facing error — pass it through.
    if (error?.code === 'AI_NOT_CONFIGURED') throw error;

    if (isModelError(error) && config.groqModel !== config.fallbackModel) {
      console.warn(
        `[groq] Model "${config.groqModel}" is unavailable on this account; ` +
          `retrying with fallback "${config.fallbackModel}".`,
      );
      try {
        return await run({
          model: config.fallbackModel,
          system,
          user,
          temperature,
          maxTokens,
          json,
        });
      } catch (fallbackError) {
        throw upstreamError(`AI request failed: ${fallbackError.message}`);
      }
    }
    throw upstreamError(`AI request failed: ${error?.message || 'unknown error'}`);
  }
}

/**
 * Parse JSON out of an AI response, tolerating ```json fences and any
 * leading/trailing prose around the object.
 */
export function parseJSON(raw) {
  const text = String(raw ?? '').trim();
  const cleaned = text
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        /* fall through */
      }
    }
    throw upstreamError('The AI returned a response that could not be parsed.');
  }
}
