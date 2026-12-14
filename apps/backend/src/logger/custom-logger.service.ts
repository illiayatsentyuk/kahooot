import { ConsoleLogger, Injectable, LogLevel } from "@nestjs/common";
import * as Sentry from "@sentry/nestjs";
import { ClsServiceManager } from "nestjs-cls";
import { LogLevelEnum } from "./enums/log-level.enum";
import {
  LOGGER_EXCLUDED_CONTEXT,
  LOGGER_INCLUDED_CONTEXT,
  LOGGER_LEVELS,
} from "./logger.const";
import { CustomLogger } from "./types/custom-logger.type";

const LEVEL_TO_SENTRY_LEVEL: Record<LogLevel, Sentry.Breadcrumb["level"]> = {
  [LogLevelEnum.FATAL]: "fatal",
  [LogLevelEnum.ERROR]: "error",
  [LogLevelEnum.WARN]: "warning",
  [LogLevelEnum.LOG]: "info",
  [LogLevelEnum.DEBUG]: "debug",
  [LogLevelEnum.VERBOSE]: "info",
};

// A breadcrumb param must never throw: this runs inside catch blocks, where a
// throw becomes an unhandled rejection and the process exits. ioredis cluster
// errors are circular (previousErrors), and JSON.stringify drops an Error's
// message anyway.
function toBreadcrumbParam(param: unknown): string {
  if (param instanceof Error) {
    return `${param.name}: ${param.message}`;
  }

  if (typeof param !== "object") {
    return String(param);
  }

  try {
    return JSON.stringify(param);
  } catch {
    return String(param);
  }
}

@Injectable()
export class CustomLoggerService extends ConsoleLogger implements CustomLogger {
  private readonly logLevels: LogLevel[] = LOGGER_LEVELS;
  private readonly excludedContexts: string[] = LOGGER_EXCLUDED_CONTEXT;
  private readonly includedContexts: string[] = LOGGER_INCLUDED_CONTEXT;

  constructor(readonly ctx?: string) {
    super(ctx ?? "", {
      timestamp: true,
      logLevels: LOGGER_LEVELS,
    });
  }

  private addBreadcrumb(
    level: LogLevel,
    message: any,
    ...optionalParams: any[]
  ): void {
    const breadcrumbData: Sentry.Breadcrumb = {
      category: this.ctx || "default",
      message: typeof message === "string" ? String(message) : "",
      ...(typeof message === "object" && { data: message }),
      level: LEVEL_TO_SENTRY_LEVEL[level],
      timestamp: Date.now() / 1000,
    };

    if (optionalParams && optionalParams.length > 0) {
      breadcrumbData.data = {
        params: optionalParams.map(toBreadcrumbParam),
      };
    }

    Sentry.addBreadcrumb(breadcrumbData);
  }

  private logWithBreadcrumb(
    level: LogLevel,
    message: unknown,
    ...optionalParams: [...any, string?]
  ): void {
    const formattedMessage = this.formatMessageWithRequestId(message);

    this.addBreadcrumb(level, formattedMessage, ...optionalParams);

    if (this.skipLogs()) return;

    if (!this.shouldLog(level)) return;

    switch (level) {
      case LogLevelEnum.LOG:
        super.log(formattedMessage, ...optionalParams);
        break;
      case LogLevelEnum.ERROR:
        super.error(formattedMessage, ...optionalParams);
        break;
      case LogLevelEnum.WARN:
        super.warn(formattedMessage, ...optionalParams);
        break;
      case LogLevelEnum.DEBUG:
        super.debug(formattedMessage, ...optionalParams);
        break;
      case LogLevelEnum.VERBOSE:
        super.verbose(formattedMessage, ...optionalParams);
        break;
      case LogLevelEnum.FATAL:
        super.fatal(formattedMessage, ...optionalParams);
        break;
    }
  }

  log(message: any, ...optionalParams: [...any, string?]): void {
    this.logWithBreadcrumb(LogLevelEnum.LOG, message, ...optionalParams);
  }

  error(message: any, ...optionalParams: [...any, string?, string?]): void {
    this.logWithBreadcrumb(LogLevelEnum.ERROR, message, ...optionalParams);
  }

  warn(message: any, ...optionalParams: [...any, string?]): void {
    this.logWithBreadcrumb(LogLevelEnum.WARN, message, ...optionalParams);
  }

  debug(message: any, ...optionalParams: [...any, string?]): void {
    this.logWithBreadcrumb(LogLevelEnum.DEBUG, message, ...optionalParams);
  }

  verbose(message: any, ...optionalParams: [...any, string?]): void {
    this.logWithBreadcrumb(LogLevelEnum.VERBOSE, message, ...optionalParams);
  }

  fatal(message: any, ...optionalParams: [...any, string?]): void {
    this.logWithBreadcrumb(LogLevelEnum.FATAL, message, ...optionalParams);
  }

  private shouldLog(level: LogLevel): boolean {
    if (this.includedContexts.length) {
      if (this.ctx && this.includedContexts.includes(this.ctx)) {
        return this.logLevels.includes(level);
      }

      return false;
    }

    if (this.ctx && this.excludedContexts.includes(this.ctx)) {
      return false;
    }

    return this.logLevels.includes(level);
  }

  private formatMessageWithRequestId(message: any): unknown {
    const queryId = ClsServiceManager.getClsService().get("queryId");

    if (!queryId) {
      return message;
    }

    if (typeof message === "string") {
      return `[${queryId}] ${message}`;
    }

    if (message instanceof Error) {
      return `[${queryId}] ${message.message}`;
    }

    if (
      typeof message === "object" &&
      message !== null &&
      !(message instanceof Error)
    ) {
      return {
        reqId: queryId,
        ...message,
      };
    }

    return message;
  }

  private skipLogs() {
    return !!ClsServiceManager.getClsService().get("skipLogs");
  }
}
