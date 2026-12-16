const Sentry = require('@sentry/node');
const { nodeProfilingIntegration } = require('@sentry/profiling-node');

const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';
const dsn = process.env.SENTRY_DSN || '';

if (dsn && !isTest) {
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV || 'development',
    release: process.env.RENDER_GIT_COMMIT || process.env.npm_package_version || '1.0.0',
    integrations: [nodeProfilingIntegration()],
    tracesSampleRate: isProduction ? 0.1 : 1.0,
    profileSessionSampleRate: isProduction ? 0.1 : 1.0,
    profileLifecycle: 'trace',
    enableLogs: true,
    sendDefaultPii: false,
  });
}

module.exports = Sentry;
