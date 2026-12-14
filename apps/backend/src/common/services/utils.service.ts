import { LogLevel } from '@nestjs/common';

export class Utils {
  /**
   * Fatal always prints - a list written as `log,error,warn` used to drop it,
   * and so did the default. `none` still silences everything.
   */
  static parseLogLevel(level: string | undefined): LogLevel[] {
    if (!level) {
      return ['fatal', 'log', 'error', 'warn', 'debug', 'verbose'];
    }

    if (level === 'none') {
      return [];
    }

    const levels: LogLevel[] = level
      .split(',')
      .map((item: string): LogLevel => item.trim() as LogLevel)
      .filter(Boolean);

    return levels.includes('fatal') ? levels : ['fatal', ...levels];
  }

  static parseLoggerContext(context?: string): string[] {
    if (!context) {
      return [];
    }

    return context.split(',');
  }

  static parseRawGameCategory(category: string): string {
    return category.replaceAll("'", '').toUpperCase();
  }

  static parseEnvArray(env?: string, defaultValue: string[] = []): string[] {
    if (!env) return defaultValue;

    return env.split(',');
  }
}
