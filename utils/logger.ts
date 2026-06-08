import * as fs from 'fs';
import * as path from 'path';

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' | 'PASS' | 'FAIL';

export class Logger {
  private static logFile: string = path.join('reports', 'test-execution.log');

  private static ensureLogDir(): void {
    const dir = path.dirname(Logger.logFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private static formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level.padEnd(5)}] ${message}`;
  }

  static log(level: LogLevel, message: string): void {
    Logger.ensureLogDir();
    const formatted = Logger.formatMessage(level, message);
    console.log(formatted);
    fs.appendFileSync(Logger.logFile, formatted + '\n', 'utf8');
  }

  static info(message: string): void    { Logger.log('INFO',  message); }
  static warn(message: string): void    { Logger.log('WARN',  message); }
  static error(message: string): void   { Logger.log('ERROR', message); }
  static debug(message: string): void   { Logger.log('DEBUG', message); }
  static pass(message: string): void    { Logger.log('PASS',  message); }
  static fail(message: string): void    { Logger.log('FAIL',  message); }

  static testStart(testName: string): void {
    Logger.info(`════════════════════════════════════════`);
    Logger.info(`TEST START: ${testName}`);
    Logger.info(`════════════════════════════════════════`);
  }

  static testEnd(testName: string, status: 'passed' | 'failed'): void {
    const level = status === 'passed' ? 'PASS' : 'FAIL';
    Logger.log(level, `TEST END: ${testName} — ${status.toUpperCase()}`);
    Logger.info(`────────────────────────────────────────`);
  }
}
