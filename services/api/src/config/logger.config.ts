import type { Params } from "nestjs-pino";
import { stdTimeFunctions } from "pino";
import {
  cloudLoggingLevel,
  errorReportingFields,
  traceFields,
} from "../modules/gcp/cloud-logging.js";
import type { AppConfig } from "./env.js";

export function loggerOptions(config: AppConfig): Params {
  return {
    pinoHttp: {
      level: config.LOG_LEVEL,
      messageKey: "message",
      // RFC 3339 "time", which Cloud Logging uses as the entry timestamp.
      timestamp: stdTimeFunctions.isoTime,
      formatters: {
        level: cloudLoggingLevel,
        log: errorReportingFields,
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
      customProps: (req) => ({
        requestId: req.id,
        ...traceFields(req, config.GCP_PROJECT_ID),
      }),
      customLogLevel: (_req, res, err) => {
        if (err !== undefined || res.statusCode >= 500) return "error";
        if (res.statusCode >= 400) return "warn";
        return "info";
      },
    },
  };
}
