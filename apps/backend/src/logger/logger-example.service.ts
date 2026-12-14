import { Injectable } from "@nestjs/common";
import { ClsService } from "nestjs-cls";
import { CustomLoggerService } from "./custom-logger.service";

export type LoggerExampleResult = {
  readonly queryId: string | null;
  readonly context: string;
  readonly skipped: boolean;
  readonly wrote: readonly string[];
};

@Injectable()
export class LoggerExampleService {
  private readonly logger = new CustomLoggerService(LoggerExampleService.name);

  constructor(private readonly cls: ClsService) {}

  public run(skipLogs: boolean): LoggerExampleResult {
    if (skipLogs) {
      this.cls.set("skipLogs", true);
    }

    const queryId = this.cls.get<string>("queryId") ?? null;

    this.logger.log("info line");
    this.logger.warn("warning line");
    this.logger.error("error line", new Error("demo error").stack);
    this.logger.debug("debug line");
    this.logger.verbose("verbose line");
    this.logger.fatal("fatal line (demo only, the process keeps running)");
    this.logger.log({ event: "object", status: "ok" });

    const circular: { self?: unknown } = {};
    circular.self = circular;
    this.logger.warn("circular value", circular);

    return {
      queryId,
      context: LoggerExampleService.name,
      skipped: skipLogs,
      wrote: skipLogs
        ? []
        : [
            "log: info line",
            "warn: warning line",
            "error: error line",
            "debug: debug line",
            "verbose: verbose line",
            "fatal: fatal line",
            "log: { event, status } with reqId",
            "warn: circular value (must not throw)",
          ],
    };
  }

  public fail(): never {
    this.logger.error("about to throw a demo error");
    throw new Error("Logger example failure");
  }
}
