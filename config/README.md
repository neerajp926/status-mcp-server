# MCP Configuration for LM Studio

## Setup Instructions

1. **Install Dependencies**
   ```bash
   cd status-mcp-server
   npm install
   ```

2. **Configure LM Studio**
   
   Copy the configuration from `lm-studio-config.json` and add it to your LM Studio MCP settings:

   ```json
   {
     "mcpServers": {
       "status-mcp-server": {
         "command": "node",
         "args": ["/Users/neeraj/workspace/MCP_SERVER/status-mcp-server/src/index.js"],
         "env": {
           "NODE_ENV": "production"
         }
       }
     }
   }
   ```

   **Important**: Update the path in `args` to match your actual installation location.

3. **Test the Connection**
   
   After adding the configuration to LM Studio, restart LM Studio and the MCP server should automatically connect.

## Available Tools

- `get_service_status`: Get current status of the MCP service
  - Parameters:
    - `include_system_info` (boolean, optional): Include system information

## Manual Testing

You can test the server manually using:

```bash
cd status-mcp-server
npm start
```

The server will run in stdio mode for MCP communication.