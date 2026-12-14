export type CustomLogger = {
  log(message: any, context?: string): void;
  log(message: any, ...optionalParams: [...any, string?]): void;

  error(message: any, stack?: string, context?: string): void;
  error(message: any, ...optionalParams: [...any, string?, string?]): void;

  warn(message: any, context?: string): void;
  warn(message: any, ...optionalParams: [...any, string?]): void;

  debug(message: any, context?: string): void;
  debug(message: any, ...optionalParams: [...any, string?]): void;

  verbose(message: any, context?: string): void;
  verbose(message: any, ...optionalParams: [...any, string?]): void;

  fatal(message: any, context?: string): void;
  fatal(message: any, ...optionalParams: [...any, string?]): void;
};
