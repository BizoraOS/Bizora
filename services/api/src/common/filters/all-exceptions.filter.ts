import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { HttpAdapterHost } from "@nestjs/core";
import type { Request } from "express";
import { z } from "zod";

/** The only error shape the API returns. */
export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
    requestId: string;
  };
}

interface NormalizedError {
  status: number;
  code: string;
  message: string;
  details?: unknown;
}

// Nest's built-in exceptions use { message, error, statusCode }; ours add code/details.
const httpExceptionBody = z.object({
  code: z.string().optional(),
  message: z.union([z.string(), z.array(z.string())]).optional(),
  details: z.unknown().optional(),
});

// Errors from Express middleware (e.g. malformed JSON) follow the http-errors convention.
const exposedHttpError = z.object({
  status: z.number().int().min(400).max(499),
  expose: z.literal(true),
  message: z.string(),
});

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const { status, code, message, details } = normalize(exception);

    if (status >= 500) {
      this.logger.error({ err: exception }, message);
    }

    const body: ErrorResponse = {
      error: {
        code,
        message,
        ...(details === undefined ? {} : { details }),
        requestId: typeof request.id === "string" ? request.id : "unknown",
      },
    };
    this.adapterHost.httpAdapter.reply(ctx.getResponse(), body, status);
  }
}

function normalize(exception: unknown): NormalizedError {
  if (exception instanceof HttpException) {
    const status = exception.getStatus();
    const response = exception.getResponse();
    const parsed = httpExceptionBody.safeParse(response);
    const rawMessage =
      typeof response === "string" ? response : parsed.data?.message;
    return {
      status,
      code: parsed.data?.code ?? statusCode(status),
      message: Array.isArray(rawMessage)
        ? rawMessage.join("; ")
        : (rawMessage ?? exception.message),
      details: parsed.data?.details,
    };
  }

  const httpError = exposedHttpError.safeParse(exception);
  if (httpError.success) {
    return {
      status: httpError.data.status,
      code: statusCode(httpError.data.status),
      message: httpError.data.message,
    };
  }

  // Unknown errors never leak internals to the client; details go to the logs.
  return {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    code: "INTERNAL_ERROR",
    message: "Internal server error",
  };
}

/** 404 -> "NOT_FOUND", 429 -> "TOO_MANY_REQUESTS", ... */
function statusCode(status: number): string {
  const name: string | undefined = HttpStatus[status];
  return name ?? "HTTP_ERROR";
}
