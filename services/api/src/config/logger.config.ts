import type { Params } from "nestjs-pino";
import type { AppConfig } from "./env.js";

/** pino level -> Cloud Logging severity, so logs are filterable by severity in GCP. */
const SEVERITY: Record<string, string> = {
  trace: "DEBUG",
  debug: "DEBUG",
  info: "INFO",
  warn: "WARNING",
  error: "ERROR",
  fatal: "CRITICAL",
};

export function loggerOptions(config: AppConfig): Params {
  return {
    pinoHttp: {
      level: config.LOG_LEVEL,
      messageKey: "message",
      formatters: {
        level: (label) => ({ severity: SEVERITY[label] ?? "DEFAULT" }),
      },
      // Never log credentials.
      redact: [
        "req.headers.authorization",
        "req.headers.cookie",
        'res.headers["set-cookie"]',
      ],
      // Assigned earlier by requestIdMiddleware (see main.ts).
      genReqId: (req) => req.id,
      // Bound to the request logger, so every log line inside a request carries it.
      customProps: (req) => ({ requestId: req.id }),
      customLogLevel: (_req, res, err) => {
        if (err !== undefined || res.statusCode >= 500) return "error";
        if (res.statusCode >= 400) return "warn";
        return "info";
      },
    },
  };
}
