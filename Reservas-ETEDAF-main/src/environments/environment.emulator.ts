export const environment = {
  production: false,
  // Use localhost in the WebView so auth cookies remain same-site. The emulator
  // must expose the host backend through `adb reverse tcp:5000 tcp:5000`.
  apiUrl: 'http://localhost:5000/api',
  sentryDsn:
    'https://a2614fa65665200854c83f069cf11128@o4512613291982848.ingest.de.sentry.io/4512613316034640',
  sentryTracesSampleRate: 1.0,
};
