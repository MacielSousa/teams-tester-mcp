import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { container } from "tsyringe";
import { GetEnvironmentConfigUseCase } from "../../../modules/config/useCases/getEnvironmentConfig/GetEnvironmentConfigUseCase.js";
import { NotifyTeamsErrorUseCase } from "../../../modules/notification/useCases/notifyTeamsError/NotifyTeamsErrorUseCase.js";
import { AppError } from "../../errors/AppError.js";

export class MCPServerManager {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "teams-tester-mcp",
        version: "2.0.0", // Arquitetura Limpa
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );
    
    this.setupHandlers();
  }

  private setupHandlers() {
    const GET_ENV_CONFIG_TOOL: Tool = {
      name: "get_env_config",
      description: "Get configuration (URL and credentials) for a specific testing environment.",
      inputSchema: {
        type: "object",
        properties: {
          environment: {
            type: "string",
            enum: ["staging", "homolog"],
          },
        },
        required: ["environment"],
      },
    };

    const NOTIFY_TEAMS_ERROR_TOOL: Tool = {
      name: "notify_teams_error",
      description: "Send an error notification to a Microsoft Teams channel via webhook.",
      inputSchema: {
        type: "object",
        properties: {
          flowName: { type: "string" },
          stepFailed: { type: "string" },
          errorDescription: { type: "string" },
          evidence: { type: "string" },
        },
        required: ["flowName", "stepFailed", "errorDescription"],
      },
    };

    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [GET_ENV_CONFIG_TOOL, NOTIFY_TEAMS_ERROR_TOOL],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      try {
        if (request.params.name === "get_env_config") {
          const args = request.params.arguments as any;
          const useCase = container.resolve(GetEnvironmentConfigUseCase);
          const response = await useCase.execute(args.environment);
          
          return {
            content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
          };
        } 
        
        else if (request.params.name === "notify_teams_error") {
          const args = request.params.arguments as any;
          const useCase = container.resolve(NotifyTeamsErrorUseCase);
          await useCase.execute(args);

          return {
            content: [{ type: "text", text: "Notification successfully sent to Teams." }],
          };
        }

        throw new AppError(`Unknown tool: ${request.params.name}`, 404);
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error executing tool: ${error.message || error}`,
            },
          ],
          isError: true, // Avisa à IA que deu erro de compilação ou de rede local
        };
      }
    });
  }

  public async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Teams Tester MCP Server (Clean Architecture) running on stdio");
  }
}
