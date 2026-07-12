# FastGPT Codebase Map for AfriTax

## Purpose and boundaries

This map describes the repository areas that matter to the AfriTax MVP. It is based on the current checkout and should be read together with `AFRITAX_PRODUCT_CONTEXT.md`. AfriTax should initially use FastGPT as a source-grounded Nigerian tax assistant platform; the core retrieval and agent engine should remain upstream-compatible.

## Repository shape

FastGPT is a pnpm 10/Turborepo monorepo (Node.js 20.19+). The main dependency direction is:

```text
projects/app (Next.js UI and API routes)
  -> packages/web (shared React/Chakra UI)
  -> packages/global (shared schemas, types, constants, OpenAPI contracts)
  -> packages/service (server-only domain services and persistence)

supporting services: plugin, marketplace, MCP, code/agent sandboxes, volume manager
storage: MongoDB + Redis + S3/MinIO + one supported vector database
```

### Frontend applications and packages

| Area | Responsibility | AfriTax relevance |
| --- | --- | --- |
| `projects/app/src/pages/` | Main Next.js Pages Router application | Primary AfriTax UI; routes include chat, studio/dashboard, datasets, account, price, login and configuration |
| `projects/app/src/pageComponents/` | Large page-level feature implementations | App editor, dashboard, datasets and account experiences |
| `projects/app/src/components/` | App-specific UI, including `Layout`, chat, app, dataset, permission and wallet components | First branding/navigation changes are likely here |
| `projects/app/src/web/` | App-specific client APIs, stores and contexts | Client data access and state for apps, chat, datasets and users |
| `packages/web/` | Shared UI components, Chakra theme, hooks, styles and i18n | Theme tokens and product copy; avoid broad theme rewrites |
| `projects/marketplace/` | Separate marketplace frontend/service | Not required for the focused MVP; can remain deployed only if upstream plugin/template flows require it |
| `document/` | FastGPT documentation site | Not part of the AfriTax runtime UI; useful as upstream operational reference |
| `pro/admin`, `pro/sso` | Commercial/admin and SSO workspaces when present/licensed | Do not assume these are available in an open-source AfriTax deployment |

Important route groups in `projects/app/src/pages/`:

- `/chat`: end-user chat home and app conversations.
- `/dashboard/*`: agent/studio, skills, tools, system tools, MCP, evaluation and template marketplace.
- `/dataset/*`: dataset list, details, collection ingestion and training UI.
- `/app/detail/*` and `/skill/*`: app/workflow and skill editing.
- `/account/*`: profile, team, API keys, model configuration, usage, bills and plans.
- `/config/*`: root-level system/tool configuration.
- `/price`: pricing/plan presentation.

### Backend and API services

`projects/app/src/pages/api/` is the HTTP boundary. It contains:

- `core/app`, `core/chat`, `core/dataset`, `core/workflow`, `core/ai`, `core/plugin`: main product APIs.
- `support/user`, `support/wallet`, `support/outLink`, `support/openapi`, `support/mcp`: identity, commercial support, publishing and integration APIs.
- `v1/chat`, `v2/chat`, `invoke`: published/OpenAI-compatible and internal invocation entry points.
- `common/system`, `common/file`: initialization, configuration and file APIs.
- `admin/*`: versioned migrations and data-cleaning operations.

API routes should stay thin. Shared contracts live under `packages/global/openapi/`; server logic lives in `packages/service/` and `projects/app/src/service/`. New or changed API request validation must use `parseApiInput` at the route boundary.

The main service domains are:

- `packages/service/core/`: AI, app, chat, dataset, plugin and workflow execution.
- `packages/service/support/`: users, permissions, publishing/out-links, OpenAPI keys, MCP and wallet/subscriptions.
- `packages/service/common/`: Mongo, vector databases, S3/GridFS, queues, logging, config and middleware primitives.
- `projects/app/src/service/`: application-specific orchestration, queues, middleware and system initialization.

### Database, schemas and migrations

FastGPT does not use a single relational migration framework for its primary data. Persistence is split:

- MongoDB/Mongoose schemas are colocated with service domains, notably `packages/service/core/**/schema.ts`, legacy `*Schema.ts` files, and `packages/service/support/**/schema.ts`.
- Core collections include apps/app versions, chats/chat items, datasets/collections/data/training, users/teams/team members, permissions, API keys, out-links, usage and subscriptions.
- Vector content is stored through `packages/service/common/vectorDB/`. The PostgreSQL, OceanBase and openGauss adapters create the vector table/indexes at runtime; Milvus, Zilliz and SeekDB are alternative backends.
- Redis supports queues, locks, caching and stream recovery.
- S3-compatible storage or GridFS holds uploaded/binary content.
- Version/data migrations are explicit admin routes under `projects/app/src/pages/api/admin/` (for example `initv414*.ts`) plus dataset migration tracking in `packages/service/core/dataset/migration/schema.ts`.
- Index creation is generally attached to Mongoose schemas/startup initialization and controlled by `SYNC_INDEX`.

AfriTax should not add a new database layer for the MVP. Product defaults or seed content should use existing app/template/config persistence patterns and be idempotent if automation is added later.

### Authentication, teams, users and workspaces

The repository models a workspace primarily as a team:

- `packages/service/support/user/`: user schema, authentication, account logic and audit records.
- `packages/service/support/user/team/`: teams, team members, invitations and deletion workflows.
- `packages/service/support/permission/`: resource permissions for apps, datasets, evaluations, models, MCP, organizations, groups, skills and publishing.
- `packages/global/support/user/` and `packages/global/support/permission/`: shared types, role constants and controller schemas.
- `projects/app/src/pages/api/support/user/`: login/account/team endpoints.
- `projects/app/src/components/support/permission/`: member and resource-sharing UI.
- `projects/app/src/pages/account/team/`: workspace/team management UI.

The built-in `root` user has additional configuration access. Login/registration methods are represented in `FastGPTFeConfigsType`; SSO and enterprise behavior can depend on commercial configuration/license state. For the MVP, retain team/resource authorization and expose only the simplest required user-management surface.

### Dataset ingestion and vector retrieval

The ingestion path is approximately:

```text
dataset UI
 -> /api/core/dataset/collection/create/*
 -> uploaded file in S3/GridFS and dataset collection record
 -> projects/app/src/service/core/dataset/queues/datasetParse.ts
 -> file reader/parser and chunk generation
 -> training queue
 -> embedding model
 -> vectorDB adapter + Mongo metadata
```

Key locations:

- Shared dataset contracts/types: `packages/global/core/dataset/` and `packages/global/openapi/core/dataset/`.
- Dataset schemas/services: `packages/service/core/dataset/`.
- Collection ingestion endpoints: `projects/app/src/pages/api/core/dataset/collection/create/` (local file, text, link, API dataset, images, backup and template paths).
- Parse/training queues: `projects/app/src/service/core/dataset/queues/` and `packages/service/core/dataset/training/`.
- File extraction: `packages/service/worker/readFile/` and `packages/service/common/file/`.
- Embeddings/reranking: `packages/service/core/ai/embedding/` and `packages/service/core/ai/rerank/`.
- Retrieval: `packages/service/core/dataset/search/`; default recall combines collection filtering, embedding recall, full-text recall, optional multi-query/image caption paths, reranking and result formatting.
- Vector adapters: `packages/service/common/vectorDB/`.

This is the most important engine for AfriTax and should not be structurally changed in early PRs. Nigerian tax provenance, effective dates and authority classification may eventually need metadata conventions, but that requires a separate design.

### Apps, agents, chat and workflows

- Shared app and workflow models: `packages/global/core/app/` and `packages/global/core/workflow/`.
- App persistence/versioning: `packages/service/core/app/schema.ts`, `packages/service/core/app/version/`, records/logs and resource references.
- App creation API: `projects/app/src/pages/api/core/app/create.ts`; it accepts workflow modules, edges and chat configuration and writes an initial app/version using existing permission checks.
- Workflow runtime: `packages/service/core/workflow/dispatch/`; dispatchers cover AI, datasets, tools/plugins, conditions, loops, parallel runs and interactive nodes.
- Agent loop/LLM execution: `packages/service/core/ai/llm/` and `packages/service/core/workflow/dispatch/ai/agent/`.
- Chat persistence and APIs: `packages/service/core/chat/`, `projects/app/src/pages/api/core/chat/`, `/api/v1/chat/completions` and `/api/v2/chat/`.
- Chat UI: `projects/app/src/components/core/chat/`, `projects/app/src/pages/chat/` and shared chat types under `packages/global/core/chat/`.
- Publishing: `packages/service/support/outLink/`, `projects/app/src/pages/api/support/outLink/`, API keys and invoke routes.
- Evaluation exists under app/service and `/dashboard/evaluation`; useful later for tax-answer quality gates, but not essential to the first branded MVP UI.

### Templates, prompts and default agents

There are several distinct extension points:

- App templates are represented by Mongo collections in `packages/service/core/app/templates/`. Community/system template content is fetched from the plugin service in `register.ts`; Mongo stores operational overrides and commercial templates.
- Template discovery UI/API lives under `/dashboard/templateMarket` and `/api/core/app/template`.
- Workflow node templates/defaults live under `packages/global/core/workflow/template/`, with user-facing text in `packages/web/i18n/*/workflow.json`.
- AI prompt primitives and defaults live under `packages/global/core/ai/prompt/` and `packages/service/core/ai/llm/prompt/`.
- A concrete agent is ultimately an app record/version containing modules, edges and `chatConfig`, not only a standalone prompt file.

AfriTax-specific default agents should therefore start as versioned app/template payloads or an idempotent seed/import artifact. Do not overwrite generic engine prompts with tax policy. A private/local AfriTax template source is safer than editing plugin-owned community templates.

### Billing, packages and subscriptions

Commercial/usage logic is distributed rather than isolated to one screen:

- UI routes: `/price`, `/account/info`, `/account/bill`, `/account/usage` and wallet modals/components.
- Shared contracts/constants: `packages/global/support/wallet/`.
- Persistence and rules: `packages/service/support/wallet/` (subscriptions, usage, coupons and discount coupons).
- APIs: `projects/app/src/pages/api/support/wallet/` and team plan/limit endpoints.
- Limits: `packages/service/support/permission/teamLimit.ts` combines subscription/license/config constraints.
- Runtime charging/usage checks also occur in AI, dataset parsing/training, API keys and publishing paths.

For MVP, hide pricing and purchase-oriented UI but retain server-side metering, quotas and usage logs until deployment requirements are known. Removing wallet code would have a much larger blast radius than hiding routes and affordances.

### Branding, theme and navigation

- Runtime title/favicon and optional external navbar items are in `FastGPTFeConfigsType` (`packages/global/common/system/types/index.ts`) and initialized by `projects/app/src/service/common/system/index.ts` from the `systemConfigs` Mongo record plus environment-derived values.
- Document title/favicon are applied in `projects/app/src/pages/_app.tsx` and related head components.
- The main desktop navigation is hard-coded in `projects/app/src/components/Layout/navbar.tsx`; the phone equivalent is `navbarPhone.tsx`.
- Account-side navigation is implemented in the account page/components and includes plan/billing surfaces.
- Logo constants are in `packages/global/common/system/constants.ts`; assets are in `projects/app/public/icon/`, `projects/app/public/favicon.ico` and related public image folders.
- Chakra theme tokens are in `packages/web/styles/theme.ts`.
- Product strings are split across `packages/web/i18n/{en,zh-CN,zh-Hant,ja}/` and some literal `FastGPT` fallback strings in app components.

Existing flags include `show_git`, `show_appStore`, channel/dataset integration flags, coupons, enterprise auth, AI proxy, agent sandbox and optional external navbar items. There is not currently a general flag for hiding primary Chat/Studio/Datasets/Account navigation entries or blocking their direct routes.

### Docker, deployment and environment

- `projects/app/Dockerfile` builds the main Next.js application; other projects have service-specific Dockerfiles.
- `deploy/dev/docker-compose.yml` supplies the local dependency stack: MongoDB replica set, Redis, pgvector, MinIO, plugin, AI proxy, MCP, code sandbox, agent sandbox and volume manager. It intentionally does not run the local FastGPT app.
- `deploy/templates/`, `deploy/version/*` and `deploy/init.mjs` generate published Docker deployment variants. Generated files under `document/public/deploy/docker/` should not be hand-edited.
- `deploy/helm/fastgpt/` and `deploy/helm/opensandbox/` contain Helm deployment definitions; `deploy/k8s/` contains supporting manifests.
- `projects/app/.env.template` documents app secrets, Mongo/Redis/vector/S3 endpoints, model proxy, optional services, security settings, feature switches and resource limits.
- `projects/mcp_server/.env.template`, `projects/code-sandbox/.env.template`, `projects/marketplace/.env.template`, `projects/volume-manager/.env.template` and proxy templates configure supporting services.

Minimum AfriTax runtime dependencies are the main app, MongoDB, Redis, one vector backend, object/file storage and configured LLM/embedding models. Plugin, marketplace, MCP and sandboxes should be included only when an enabled MVP capability needs them.

## Practical change boundaries

- Prefer new optional `feConfigs` presentation fields with FastGPT-compatible defaults.
- Keep authorization and route APIs intact even when a menu item is hidden; separately decide whether direct-route guards are required.
- Keep tax content/configuration outside shared RAG and workflow internals.
- Avoid editing generated deployment files directly.
- Avoid schema or migration changes in the first branding/navigation PR.
