import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const VALID_REQUEST_ID = /^[\w-]{1,128}$/;

/**
 * Assigns req.id and the X-Request-Id response header. Registered in main.ts so it runs
 * before body parsing: even a request with a malformed body gets an id. Reuses a
 * well-formed incoming X-Request-Id (e.g. from the web app), otherwise mints a UUID.
 */
export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const incoming = req.header("x-request-id");
  const id =
    incoming !== undefined && VALID_REQUEST_ID.test(incoming)
      ? incoming
      : randomUUID();
  req.id = id;
  res.setHeader("X-Request-Id", id);
  next();
}
