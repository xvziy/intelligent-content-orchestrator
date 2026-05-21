export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

const LOG_LEVEL = (process.env.LOG_LEVEL || 'info').toUpperCase() as keyof typeof LogLevel;
const CURRENT_LEVEL = LogLevel[LOG_LEVEL] ?? LogLevel.INFO;

export function debug(...args: unknown[]): void {
  if (CURRENT_LEVEL <= LogLevel.DEBUG) console.debug('[DEBUG]', ...args);
}

export function info(...args: unknown[]): void {
  if (CURRENT_LEVEL <= LogLevel.INFO) console.info('[INFO]', ...args);
}

export function warn(...args: unknown[]): void {
  if (CURRENT_LEVEL <= LogLevel.WARN) console.warn('[WARN]', ...args);
}

export function error(...args: unknown[]): void {
  if (CURRENT_LEVEL <= LogLevel.ERROR) console.error('[ERROR]', ...args);
}
