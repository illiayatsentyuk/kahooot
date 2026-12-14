import * as Sentry from "@sentry/nuxt";

Sentry.init({
  dsn: process.env.VUE_APP_SENTRY_DSN,
  release: `${process.env.VUE_APP_NAME}@${process.env.VUE_APP_VERSION}`,
  dataCollection: {
    userInfo: true,
    cookies: true,
    httpHeaders: true,
    urlQueryParams: true,
    httpBodies: ["incomingRequest", "outgoingRequest", "incomingResponse", "outgoingResponse"],
    genAI: { inputs: true, outputs: true },
    databaseQueryData: true,
  },
  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration({
      maskAllText: false,
      blockAllMedia: false,
    }),
  ],
  tracesSampleRate: 0.3,
  tracePropagationTargets: [process.env.VUE_APP_URL || "", /^\//],
  environment: process.env.VUE_APP_ENV || "development",
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
});
