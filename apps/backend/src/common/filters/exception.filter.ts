import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import { Response } from "express";
import { CustomLoggerService } from "../../logger/custom-logger.service";

@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: CustomLoggerService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    // Game gateway handlers answer errors through acks; anything reaching
    // here from a socket is unexpected, so log it instead of writing an
    // HTTP response that does not exist.
    if (host.getType() !== "http") {
      const stack = exception instanceof Error ? exception.stack : undefined;
      this.logger.error(String(exception), stack, AppExceptionFilter.name);
      return;
    }

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 500000;
    let message = "Internal server error";
    let details: string | undefined;
    let extra: Record<string, unknown> = {};

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === "object" && res !== null) {
        const r = res as Record<string, unknown>;
        // your AppException shape
        code = typeof r.code === "number" ? r.code : status * 1000;
        message = (r.message as string) ?? exception.message;
        details = r.details as string | undefined;

        // pull out any extra fields (retryAfterSeconds, etc.) automatically
        const { code: _c, message: _m, details: _d, ...rest } = r;
        extra = rest;
      } else {
        // e.g. Nest's default string-based HttpException
        code = status * 1000;
        message = res as string;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const stack = exception instanceof Error ? exception.stack : undefined;

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(message, stack, AppExceptionFilter.name);
    } else {
      this.logger.warn(message, AppExceptionFilter.name);
    }

    response.status(status).json({
      success: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
        ...extra,
      },
    });
  }
}
