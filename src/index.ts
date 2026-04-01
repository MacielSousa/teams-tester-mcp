import "reflect-metadata";
import * as dotenv from "dotenv";

// Carrega as variaveis de ambiente super cedo na inicializacao
dotenv.config();

// Inicializa a injecao de dependencias
import "./shared/container/index.js";

// Importa e roda o servidor MCP
import { MCPServerManager } from "./shared/infra/mcp/server.js";

async function main() {
  const mcpServer = new MCPServerManager();
  await mcpServer.start();
}

main().catch((error) => {
  console.error("Fatal error running server:", error);
  process.exit(1);
});
