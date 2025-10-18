/**
 * File-based logging system for MCP server
 * Handles request, response, error, and daily logging
 */

import { writeFileSync, appendFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const LOG_DIR = join(__dirname, '../logs');

class Logger {
  constructor() {
    this.ensureLogDirectories();
    this.sessionId = this.generateSessionId();
    this.logServerStart();
  }

  ensureLogDirectories() {
    const dirs = [
      join(LOG_DIR, 'requests'),
      join(LOG_DIR, 'responses'), 
      join(LOG_DIR, 'errors'),
      join(LOG_DIR, 'daily')
    ];
    
    dirs.forEach(dir => {
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
    });
  }

  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  getTimestamp() {
    return new Date().toISOString();
  }

  getDateString() {
    return new Date().toISOString().split('T')[0];
  }

  logServerStart() {
    const startLog = {
      type: 'server_start',
      timestamp: this.getTimestamp(),
      sessionId: this.sessionId,
      pid: process.pid,
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch
    };

    this.writeDailyLog('SERVER_START', startLog);
    console.error('📝 Session started:', this.sessionId);
  }

  logRequest(requestId, method, params) {
    const requestLog = {
      type: 'request',
      requestId,
      sessionId: this.sessionId,
      timestamp: this.getTimestamp(),
      method,
      params: JSON.stringify(params, null, 2)
    };

    // Write to individual request file
    const requestFile = join(LOG_DIR, 'requests', `request_${requestId}_${Date.now()}.json`);
    this.writeLogFile(requestFile, requestLog);

    // Write to daily log
    this.writeDailyLog('REQUEST', requestLog);

    console.error(`📥 [${requestId}] Request logged: ${method}`);
  }

  logResponse(requestId, method, response, duration) {
    const responseLog = {
      type: 'response',
      requestId,
      sessionId: this.sessionId,
      timestamp: this.getTimestamp(),
      method,
      duration: `${duration}ms`,
      response: JSON.stringify(response, null, 2)
    };

    // Write to individual response file
    const responseFile = join(LOG_DIR, 'responses', `response_${requestId}_${Date.now()}.json`);
    this.writeLogFile(responseFile, responseLog);

    // Write to daily log
    this.writeDailyLog('RESPONSE', responseLog);

    console.error(`📤 [${requestId}] Response logged (${duration}ms)`);
  }

  logError(requestId, method, error, context = {}) {
    const errorLog = {
      type: 'error',
      requestId,
      sessionId: this.sessionId,
      timestamp: this.getTimestamp(),
      method,
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name
      },
      context
    };

    // Write to individual error file
    const errorFile = join(LOG_DIR, 'errors', `error_${requestId}_${Date.now()}.json`);
    this.writeLogFile(errorFile, errorLog);

    // Write to daily log
    this.writeDailyLog('ERROR', errorLog);

    console.error(`❌ [${requestId}] Error logged: ${error.message}`);
  }

  logToolExecution(requestId, toolName, args, result, duration) {
    const toolLog = {
      type: 'tool_execution',
      requestId,
      sessionId: this.sessionId,
      timestamp: this.getTimestamp(),
      toolName,
      args: JSON.stringify(args, null, 2),
      result: JSON.stringify(result, null, 2),
      duration: `${duration}ms`,
      success: !result.isError
    };

    // Write to daily log
    this.writeDailyLog('TOOL_EXECUTION', toolLog);

    console.error(`🔧 [${requestId}] Tool execution logged: ${toolName} (${duration}ms)`);
  }

  writeLogFile(filePath, data) {
    try {
      writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
      console.error('Failed to write log file:', error.message);
    }
  }

  writeDailyLog(type, data) {
    try {
      const dateStr = this.getDateString();
      const dailyFile = join(LOG_DIR, 'daily', `${dateStr}.log`);
      
      const logLine = `[${data.timestamp}] ${type}: ${JSON.stringify(data)}\n`;
      appendFileSync(dailyFile, logLine, 'utf8');
    } catch (error) {
      console.error('Failed to write daily log:', error.message);
    }
  }

  getLogStats() {
    return {
      sessionId: this.sessionId,
      logDirectory: LOG_DIR,
      startTime: this.getTimestamp()
    };
  }
}

// Export singleton instance
export const logger = new Logger();