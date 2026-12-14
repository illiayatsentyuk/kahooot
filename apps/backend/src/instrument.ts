import * as Sentry from "@sentry/nestjs";
import { nodeProfilingIntegration } from "@sentry/profiling-node";

Sentry.init({
  dsn: process.env.BETTERSTACK_DSN,
  release: `${process.env.APP_NAME}@${process.env.APP_VERSION}`,
  environment: process.env.APP_ENV || "development",
  dataCollection: {
    userInfo: true,
    cookies: true,
    httpHeaders: true,
    urlQueryParams: true,
    httpBodies: [
      "incomingRequest",
      "outgoingRequest",
      "incomingResponse",
      "outgoingResponse",
    ],
    genAI: { inputs: true, outputs: true },
    databaseQueryData: true,
  },
  integrations: [nodeProfilingIntegration()],
  tracesSampleRate: 0.3,
  tracePropagationTargets: [process.env.FRONTEND_URL || "", /^\//],
  profileSessionSampleRate: 1.0,
  profileLifecycle: "trace",
});
