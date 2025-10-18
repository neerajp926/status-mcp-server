#!/usr/bin/env node

/**
 * Status MCP Server - Modular MCP server with service monitoring tools
 * 
 * This server provides tools for monitoring service status and can be extended
 * with additional tools through the modular architecture.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, InitializeRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { getAllToolDefinitions, executeTool } from './tools/index.js';
import { logger } from './logger.js';

class StatusMCPServer {
  constructor() {
    this.startTime = new Date();
    this.requestCount = 0;
    
    this.server = new Server(
      {
        name: 'status-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.logServerInfo();
    this.setupHandlers();
    this.setupGlobalLogging();
  }

  setupGlobalLogging() {
    // Add a global request interceptor to catch all requests
    const originalConnect = this.server.connect.bind(this.server);
    this.server.connect = async (transport) => {
      console.error('🔌 MCP Transport connected');
      
      // Override the transport to log all incoming messages
      const originalOnMessage = transport.onmessage;
      if (originalOnMessage) {
        transport.onmessage = (message) => {
          console.error('📨 Raw incoming message:', JSON.stringify(message, null, 2));
          return originalOnMessage.call(transport, message);
        };
      }
      
      return originalConnect(transport);
    };
  }

  logRequestHeader(requestId, method, clientInfo = null) {
    const timestamp = new Date().toISOString();
    console.error('='.repeat(80));
    console.error(`🌐 INCOMING REQUEST [${requestId}]`);
    console.error(`⏰ Time: ${timestamp}`);
    console.error(`🔧 Method: ${method}`);
    if (clientInfo) {
      console.error(`👤 Client: ${clientInfo.name || 'Unknown'} v${clientInfo.version || 'Unknown'}`);
    }
    console.error('-'.repeat(80));
  }

  logRequestDetails(requestId, params) {
    if (params && Object.keys(params).length > 0) {
      console.error(`📝 [${requestId}] Request Parameters:`);
      console.error(JSON.stringify(params, null, 2));
    } else {
      console.error(`📝 [${requestId}] No parameters`);
    }
  }

  logResponseSummary(requestId, method, duration, success = true, errorMsg = null) {
    console.error(`📊 [${requestId}] Response Summary:`);
    console.error(`   ✅ Method: ${method}`);
    console.error(`   ⏱️  Duration: ${duration}ms`);
    console.error(`   ${success ? '✅' : '❌'} Status: ${success ? 'SUCCESS' : 'ERROR'}`);
    if (errorMsg) {
      console.error(`   ⚠️  Error: ${errorMsg}`);
    }
    console.error('='.repeat(80));
    console.error('');
  }

  logServerInfo() {
    console.error('🚀 Status MCP Server v1.0.0');
    console.error('📅 Started at:', this.startTime.toISOString());
    console.error('🔧 Node.js version:', process.version);
    console.error('💻 Platform:', process.platform, process.arch);
    console.error('📦 Process ID:', process.pid);
    
    const logStats = logger.getLogStats();
    console.error('📝 Logging session:', logStats.sessionId);
    console.error('📁 Log directory:', logStats.logDirectory);
  }

  setupHandlers() {
    // Initialize request handler
    this.server.setRequestHandler(InitializeRequestSchema, async (request) => {
      this.requestCount++;
      const requestId = `INIT_${this.requestCount}`;
      const startTime = Date.now();
      
      // Enhanced terminal logging for initialization
      this.logRequestHeader(requestId, 'initialize', request.params?.clientInfo);
      this.logRequestDetails(requestId, request.params || {});
      
      try {
        // Log request to file
        logger.logRequest(requestId, 'initialize', request.params || {});
        
        console.error(`🤝 [${requestId}] MCP Client connecting...`);
        
        const response = {
          protocolVersion: "2024-11-05",
          capabilities: this.server.getCapabilities(),
          serverInfo: {
            name: "status-mcp-server",
            version: "1.0.0"
          }
        };
        
        const duration = Date.now() - startTime;
        
        // Log response to file
        logger.logResponse(requestId, 'initialize', response, duration);
        
        console.error(`🎯 [${requestId}] Client Info:`);
        if (request.params?.clientInfo) {
          console.error(`   📱 Name: ${request.params.clientInfo.name || 'Unknown'}`);
          console.error(`   🔖 Version: ${request.params.clientInfo.version || 'Unknown'}`);
        }
        
        this.logResponseSummary(requestId, 'initialize', duration, true);
        
        return response;
      } catch (error) {
        const duration = Date.now() - startTime;
        logger.logError(requestId, 'initialize', error);
        this.logResponseSummary(requestId, 'initialize', duration, false, error.message);
        throw error;
      }
    });

    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async (request) => {
      this.requestCount++;
      const requestId = `REQ_${this.requestCount}`;
      const startTime = Date.now();
      
      // Enhanced terminal logging
      this.logRequestHeader(requestId, 'tools/list');
      this.logRequestDetails(requestId, request.params || {});
      
      try {
        // Log request to file
        logger.logRequest(requestId, 'tools/list', request.params || {});
        
        const tools = getAllToolDefinitions();
        const response = { tools };
        const duration = Date.now() - startTime;
        
        // Log response to file
        logger.logResponse(requestId, 'tools/list', response, duration);
        
        // Enhanced terminal response logging
        console.error(`🛠️  [${requestId}] Available Tools (${tools.length}):`);
        tools.forEach((tool, index) => {
          console.error(`   ${index + 1}. ${tool.name} - ${tool.description}`);
        });
        
        this.logResponseSummary(requestId, 'tools/list', duration, true);
        
        return response;
      } catch (error) {
        const duration = Date.now() - startTime;
        logger.logError(requestId, 'tools/list', error);
        this.logResponseSummary(requestId, 'tools/list', duration, false, error.message);
        throw error;
      }
    });

    // Execute tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      this.requestCount++;
      const requestId = `REQ_${this.requestCount}`;
      const { name, arguments: args } = request.params;
      const startTime = Date.now();
      
      // Enhanced terminal logging
      this.logRequestHeader(requestId, 'tools/call');
      console.error(`🔧 [${requestId}] Tool Name: ${name}`);
      this.logRequestDetails(requestId, args || {});
      
      try {
        // Log request to file
        logger.logRequest(requestId, 'tools/call', request.params);
        
        console.error(`⚙️  [${requestId}] Executing tool: ${name}...`);
        
        const result = await executeTool(name, args);
        const duration = Date.now() - startTime;
        
        // Log tool execution details to file
        logger.logToolExecution(requestId, name, args, result, duration);
        
        // Log response to file
        logger.logResponse(requestId, 'tools/call', result, duration);
        
        // Enhanced terminal response logging
        console.error(`🎯 [${requestId}] Tool Result:`);
        if (result.content && result.content[0] && result.content[0].text) {
          const resultText = result.content[0].text;
          try {
            const parsed = JSON.parse(resultText);
            console.error(JSON.stringify(parsed, null, 2));
          } catch {
            console.error(resultText.length > 200 ? resultText.substring(0, 200) + '...' : resultText);
          }
        }
        
        this.logResponseSummary(requestId, 'tools/call', duration, true);
        
        return result;
      } catch (error) {
        const duration = Date.now() - startTime;
        
        // Log error to file
        logger.logError(requestId, 'tools/call', error, { toolName: name, args });
        
        const errorResponse = {
          content: [
            {
              type: "text",
              text: `Error executing tool '${name}': ${error.message}`
            }
          ],
          isError: true
        };
        
        // Log error response to file
        logger.logResponse(requestId, 'tools/call', errorResponse, 0);
        
        this.logResponseSummary(requestId, 'tools/call', duration, false, error.message);
        
        return errorResponse;
      }
    });

    // Error handling
    this.server.onerror = (error) => {
      console.error('❌ [MCP Error]', error);
      logger.logError('SERVER_ERROR', 'server', error, { type: 'mcp_server_error' });
    };

    process.on('SIGINT', async () => {
      console.error('⏹️  Shutting down MCP Server...');
      await this.server.close();
      console.error('👋 Server stopped gracefully');
      process.exit(0);
    });
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    
    // Enhanced startup logging
    const tools = getAllToolDefinitions();
    console.error('🛠️  Registered tools:', tools.map(t => t.name).join(', '));
    console.error('📡 MCP Server ready and listening on stdio');
    console.error('✨ Ready to accept requests!');
    console.error('');
    console.error('🔍 REQUEST MONITORING ACTIVE');
    console.error('📊 All requests will be logged to terminal and files');
    console.error('📁 Log files: logs/requests/, logs/responses/, logs/errors/, logs/daily/');
    console.error('='.repeat(80));
    console.error('');
  }
}

// Start the server
const server = new StatusMCPServer();
server.start().catch(console.error);