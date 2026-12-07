import { createApp } from './app.js';
import { config, isGroqConfigured } from './config.js';

const app = createApp();

// Bind to 0.0.0.0 so the server is reachable from outside the container (Replit,
// Docker, PaaS). The port comes from PORT (Replit sets this automatically).
const server = app.listen(config.port, '0.0.0.0', () => {
  const configured = isGroqConfigured() ? 'yes' : 'NO — set GROQ_API_KEY (Replit Secret / server/.env)';
  console.log('');
  console.log(`  ApplyPilot AI listening on 0.0.0.0:${config.port}`);
  console.log(`  Local URL:             http://localhost:${config.port}`);
  console.log(`  Health check:          http://localhost:${config.port}/api/health`);
  console.log(`  Allowed client origin: ${config.clientOrigin}`);
  console.log(`  Groq configured:       ${configured}`);
  console.log(`  Model:                 ${config.groqModel}`);
  console.log('');
});

// Socket-level timeouts (defence in depth alongside the per-request timeout).
server.requestTimeout = config.requestTimeoutMs; // whole request
server.headersTimeout = 20_000; // receiving request headers
server.keepAliveTimeout = 15_000; // idle keep-alive connections

// Fail fast on port conflicts instead of leaving a half-open server.
server.on('error', (error) => {
  if (error?.code === 'EADDRINUSE') {
    console.error(`\n  Port ${config.port} is already in use. Set PORT in server/.env to a free port.\n`);
    process.exit(1);
  }
  throw error;
});

// Graceful shutdown so `node --watch` restarts and deploys don't drop connections.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}

