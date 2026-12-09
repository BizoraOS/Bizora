import type { IncomingMessage } from "node:http";

/**
 * Formats pino output for Cloud Logging and Error Reporting. Cloud Run forwards stdout
 * JSON lines to Cloud Logging, which reads these special fields:
 * https://cloud.google.com/logging/docs/structured-logging
 */

/** pino level -> Cloud Logging severity, so logs are filterable by severity in GCP. */
const SEVERITY: Record<string, string> = {
  trace: "DEBUG",
  debug: "DEBUG",
  info: "INFO",
  warn: "WARNING",
  error: "ERROR",
  fatal: "CRITICAL",
};

export function cloudLoggingLevel(label: string): { severity: string } {
  return { severity: SEVERITY[label] ?? "DEFAULT" };
}

/**
 * Error Reporting groups every ERROR or CRITICAL entry that carries a stack trace in
 * `stack_trace`. pino nests the stack under `err`, so copy it to the top level.
 */
export function errorReportingFields(
  object: Record<string, unknown>,
): Record<string, unknown> {
  const { err } = object;
  if (err instanceof Error && err.stack !== undefined) {
    return { ...object, stack_trace: err.stack };
  }
  return object;
}

// W3C "00-<32 hex trace>-<16 hex span>-<2 hex flags>", sent by Cloud Run and browsers.
const TRACEPARENT = /^[\da-f]{2}-([\da-f]{32})-([\da-f]{16})-([\da-f]{2})$/;
// Legacy "TRACE_ID/SPAN_ID;o=1"; the span id is decimal, so only the trace is used.
const CLOUD_TRACE_CONTEXT = /^([\da-f]{32})(?:\/\d+)?(?:;o=([01]))?$/;

/**
 * Links each request's log lines to its Cloud Trace trace, so the Logs Explorer groups
 * them under the request entry. Empty when the request carries no trace header.
 */
export function traceFields(
  req: IncomingMessage,
  projectId: string,
): Record<string, string | boolean> {
  const parent = header(req, "traceparent")?.match(TRACEPARENT);
  if (parent?.[1] !== undefined && parent[2] !== undefined) {
    return {
      "logging.googleapis.com/trace": `projects/${projectId}/traces/${parent[1]}`,
      "logging.googleapis.com/spanId": parent[2],
      "logging.googleapis.com/trace_sampled":
        (Number.parseInt(parent[3] ?? "0", 16) & 1) === 1,
    };
  }

  const legacy = header(req, "x-cloud-trace-context")?.match(
    CLOUD_TRACE_CONTEXT,
  );
  if (legacy?.[1] !== undefined) {
    return {
      "logging.googleapis.com/trace": `projects/${projectId}/traces/${legacy[1]}`,
      "logging.googleapis.com/trace_sampled": legacy[2] === "1",
    };
  }
  return {};
}

function header(req: IncomingMessage, name: string): string | undefined {
  const value = req.headers[name];
  return typeof value === "string" ? value : undefined;
}
