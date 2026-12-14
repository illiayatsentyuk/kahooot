import { Utils } from '../common/services/utils.service';

export const LOGGER_LEVELS = Utils.parseLogLevel(process.env.APP_LOGGER_LEVEL);

export const LOGGER_EXCLUDED_CONTEXT = Utils.parseLoggerContext(
  process.env.APP_LOGGER_EXCLUDED_CONTEXT,
);

export const LOGGER_INCLUDED_CONTEXT = Utils.parseLoggerContext(
  process.env.APP_LOGGER_INCLUDED_CONTEXT,
);
