import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3
}

@Injectable({
  providedIn: 'root'
})
export class LoggerService {
  private currentLogLevel: LogLevel = environment.production ? LogLevel.ERROR : LogLevel.DEBUG;

  constructor() {}

  error(message: string, ...args: any[]): void {
    this.log(LogLevel.ERROR, message, args);
  }

  warn(message: string, ...args: any[]): void {
    this.log(LogLevel.WARN, message, args);
  }

  info(message: string, ...args: any[]): void {
    this.log(LogLevel.INFO, message, args);
  }

  debug(message: string, ...args: any[]): void {
    this.log(LogLevel.DEBUG, message, args);
  }

  private log(level: LogLevel, message: string, args: any[]): void {
    if (level <= this.currentLogLevel) {
      const timestamp = new Date().toISOString();
      const levelString = LogLevel[level];
      const formattedMessage = `[${timestamp}] [${levelString}] ${message}`;

      switch (level) {
        case LogLevel.ERROR:
          console.error(formattedMessage, ...args);
          break;
        case LogLevel.WARN:
          console.warn(formattedMessage, ...args);
          break;
        case LogLevel.INFO:
          console.info(formattedMessage, ...args);
          break;
        case LogLevel.DEBUG:
          break;
      }
    }
  }

  setLogLevel(level: LogLevel): void {
    this.currentLogLevel = level;
  }
}

