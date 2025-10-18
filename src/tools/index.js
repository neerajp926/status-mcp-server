/**
 * Tools Index - Central registry for all MCP tools
 * Add new tools here to make them available to the server
 */

import { StatusTool } from './statusTool.js';
import { FlightTool } from './flightTool.js';

// Registry of all available tools
export const tools = {
  statusTool: new StatusTool(),
  flightTool: new FlightTool()
};

// Get all tool definitions for MCP registration
export function getAllToolDefinitions() {
  return Object.values(tools).map(tool => tool.getToolDefinition());
}

// Execute a tool by name
export async function executeTool(toolName, args) {
  const tool = Object.values(tools).find(t => t.name === toolName);
  
  if (!tool) {
    throw new Error(`Tool '${toolName}' not found`);
  }
  
  return await tool.execute(args);
}

// Add a new tool to the registry (for dynamic extension)
export function registerTool(toolInstance) {
  if (!toolInstance.name || !toolInstance.execute || !toolInstance.getToolDefinition) {
    throw new Error('Tool must have name, execute method, and getToolDefinition method');
  }
  
  tools[toolInstance.name] = toolInstance;
}