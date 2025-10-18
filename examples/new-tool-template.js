/**
 * Template for creating new tools
 * Copy this file and customize it to add new functionality
 */

export class NewToolTemplate {
  constructor() {
    this.name = "your_tool_name";
    this.description = "Description of what your tool does";
    this.inputSchema = {
      type: "object",
      properties: {
        // Define your tool's parameters here
        param1: {
          type: "string",
          description: "Description of parameter 1"
        },
        param2: {
          type: "boolean",
          description: "Description of parameter 2",
          default: false
        }
      },
      required: ["param1"] // List required parameters
    };
  }

  async execute(args = {}) {
    // Extract parameters with defaults
    const { param1, param2 = false } = args;
    
    try {
      // Implement your tool logic here
      const result = {
        message: `Tool executed with param1: ${param1}, param2: ${param2}`,
        timestamp: new Date().toISOString()
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2)
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error in ${this.name}: ${error.message}`
          }
        ],
        isError: true
      };
    }
  }

  getToolDefinition() {
    return {
      name: this.name,
      description: this.description,
      inputSchema: this.inputSchema
    };
  }
}