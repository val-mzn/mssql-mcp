#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { initializeDatabase, closeDatabase } from "./database.js";
import { registerTools } from "./tools.js";

async function main() {
  const server = new McpServer({
    name: "mssql-mcp",
    version: "1.0.0",
  });

  console.error("🚀 Initializing MSSQL MCP Server v1.0.0...");

  // Initialize the database before registering tools and resources
  await initializeDatabase();

  // Register all tools
  registerTools(server);

  // Create the transport and connect the server
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error("✅ MSSQL MCP Server started successfully and ready to accept connections");
}

// Cleanup on exit
process.on("SIGINT", async () => {
  await closeDatabase();
  process.exit(0);
});

// Start the server
main().catch((error) => {
  console.error("Error starting the server:", error);
  process.exit(1);
});
