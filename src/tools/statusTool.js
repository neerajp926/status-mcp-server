/**
 * Status Tool - Basic service status monitoring
 * This tool provides simple status information that can be extended
 */

export class StatusTool {
  constructor() {
    this.name = "get_service_status";
    this.description = "Get the current status of the MCP service and system information";
    this.inputSchema = {
      type: "object",
      properties: {
        include_system_info: {
          type: "boolean",
          description: "Include system information in the status response",
          default: false
        }
      }
    };
  }

  async execute(args = {}) {
    const { include_system_info = false } = args;
    
    try {
      const status = {
        service: {
          name: "status-mcp-server",
          status: "running",
          uptime: process.uptime(),
          timestamp: new Date().toISOString(),
          version: "1.0.0"
        }
      };

      if (include_system_info) {
        status.system = {
          node_version: process.version,
          platform: process.platform,
          arch: process.arch,
          memory_usage: process.memoryUsage(),
          pid: process.pid
        };
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(status, null, 2)
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error getting status: ${error.message}`
          }
        ],
        isError: true
      };
    }
  }

  // Tool registration information for MCP
  getToolDefinition() {
    return {
      name: this.name,
      description: this.description,
      inputSchema: this.inputSchema
    };
  }
}