# 🚀 Teams-Tester MCP Server

Este projeto é um **Servidor do Model Context Protocol (MCP)** puramente focado em viabilizar e padronizar testes e notificações entre Inteligências Artificiais e aplicações humanas locais ou em nuvem. 

## 🎯 Para que serve este projeto?

O objetivo primário deste servidor é fornecer "Ferramentas" (*Tools*) externas para que uma Inteligência Artificial Ativa (como Claude Desktop, Cursor AI, ou agentes de navegação autônoma) possa:
1. **Listar e consumir variáveis ambientais sigilosas** sem precisar expô-las nos prompts (como senhas e hosts de Homolog/Staging).
2. **Notificar Falhas proativamente**: Disponibiliza uma rota genérica na qual, caso a IA (durante um roteiro de teste automatizado web) atinja um estado de erro, ela acione essa ferramenta para despachar automaticamente um card visual de relatório descritivo para um canal do **Microsoft Teams**.

## 📚 Bibliotecas Utilizadas
* **`@modelcontextprotocol/sdk`**: O coração do projeto. Define a semântica da conexão Stdio para clientes AI se comunicarem e obterem o schema de tools.
* **`tsyringe`** & **`reflect-metadata`**: Utilitário robusto da Microsoft para aplicar Injeção de Dependências (DI) via *Decorators* (`@injectable`, `@inject`), essencial para a escalabilidade da Clean Architecture.
* **`dotenv`**: Para lidar com dados críticos baseados em arquivos `.env` locais em vez de strings hardcoded.
* **`typescript` & node types**: Compilador super-estático para a melhor DX (Developer Experience) evitando erros na checagem dos objetos In/Out.
* **`eslint` & `prettier`**: Usados em conjunto para garantir que o código submetido à branch `main` não possua má formatação visual, tipagens frouxas (`any`) ou código morto (Clean Code).

---

## 🏛️ Arquitetura do Projeto

A essência do código foi inspirada nos ideais da **Clean Architecture** (Arquitetura Limpa), **Domain-Driven Design (DDD)** e pilares **SOLID**, assemelhando-se ao padrão abordado no treinamento *Ignite* de Node.js da Rocketseat (como no famoso repositório *api-rentx*).

Ao invés de um único script monolítico disparando requisições, isolamos:

* **Módulos (Domínios)**: Áreas de negócio do app (`config` para regras de credenciais, `notification` para os alertas).
* **UseCases (Casos de Uso)**: Aquilo que o sistema de fato *faz*. Se a IA chama "notify_teams_error", essa chamada desce não para o conector final da Web, mas para a orquestração segura na classe de UseCase.
* **Providers (Provedores Externos / Pattern de Strategy)**: Como comunicamos com o MS Teams? Usamos um `TeamsNotificationProvider` assinado através da tipagem `INotificationProvider`.
  * *Vantagem*: Se o cliente quiser acionar o **Slack**, criaremos o `SlackNotificationProvider` que respeita o mesmo contrato, sem tocar o Servidor MCP.

### Desenho da Estrutura

```mermaid
graph TD
    Client[Cliente MCP / AI Agent] --> ServerMCP(Servidor via stdio)
    ServerMCP --> UseCase1[GetEnvironmentConfigUseCase]
    ServerMCP --> UseCase2[NotifyTeamsErrorUseCase]
    
    UseCase2 --> ProviderInter{INotificationProvider}
    ProviderInter --> Webhook(TeamsNotificationProvider / Teams Webhook)
    
    UseCase1 --> Env((.env vars))
```

### Árvore de Diretórios
```text
teams-tester-mcp/
└── src/
    ├── index.ts                      # Apenas inicializa as dependências globais
    ├── modules/                      # Separação por Domínios de Regra de Negócio
    │   ├── config/
    │   │   └── useCases/             # Recuperam dados dos ambientes Test/Staging
    │   └── notification/             # Agrupa alertas unificados
    │       ├── dtos/                 # Contrato da Payload do erro
    │       ├── providers/            # Como falamos com o mundo externo (ex: Teams)
    │       └── useCases/             # Orquestra os parâmetros da IA + o provedor Teams
    └── shared/                       # O núcleo compartilhado entre módulos
       ├── container/                 # Registro das injeções do Tsyringe
       ├── errors/                    # Classes como "AppError" mapeando status e mensagem padrão
       └── infra/
           └── mcp/
               └── server.ts          # Inicializador exclusivo da Engine do MCP Server
```

---

## 🛠️ Como Executar Localmente

Siga o passo a passo para testar, compilar e acoplar a sua IA preferida.

### 1. Pré-Requisitos
* Ter o **Node.js** (>= 18) instalado;
* Canal no **Microsoft Teams** com o *Connector* de "Incoming Webhook" ativado.

### 2. Passo a Passo Inicial

Clone e entre no diretório. Depois instale as dependências:
```bash
npm install
```

### 3. Configurando as Variáveis
Você verá um arquivo base chamado `.env.example`. Você precisa duplicá-lo para a versão que o seu PC enxergará.
```bash
cp .env.example .env
```
Abra o `.env` no seu editor e preencha a propriedade crítica do Teams:
```env
TEAMS_WEBHOOK_URL="https://seu-dominio.../webhookb2/..."
```

### 4. Code Quality, Build & Execução
Para garantir o padrão visual de espaçamento sem precisar formatar os arquivos na mão, bem como caçar potenciais erros obscuros antes mesmo de compliar:
```bash
npm run format  # Conserta quebra-linhas e aspas
npm run lint    # Acusa variaveis não usadas
```

Para gerar a "build" final que a IA de fato lerá (os arquivos puros `.js` na pasta `/build`):
```bash
npm run build
```
Para ver se o script levanta sem crashar o seu terminal:
```bash
npm start
```
*(Ele ficará congelado aguardando comandos stdin do Model Context Protocol)*

### 5. Reconhecimento no Cliente / Editor
Se você estiver construindo ou testando usando, por exemplo, o **Cursor IDE**, você deverá anexar esse script como um novo **MCP Server** nas opções avançadas informando os seguintes argumentos:

* **Name**: Teams-Tester
* **Type**: `command`
* **Command**: `node`
* **Args**: `["/caminho/absoluto/ate/a/sua/pasta/teams-tester-mcp/build/index.js"]`

Assim que plugado, você poderá usar o Chat de IA dizendo: *"Por favor, simule que algo falhou enviando uma notificação de erro com o fluxo 'Login via Auth0' para o MS Teams."*
