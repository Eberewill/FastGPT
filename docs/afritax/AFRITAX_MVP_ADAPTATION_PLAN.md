# AfriTax MVP Adaptation Plan

## Product direction

AfriTax should present one focused promise: trustworthy, source-grounded Nigerian tax guidance from approved material, with visible uncertainty and human-review caveats. FastGPT remains the underlying administration, RAG, workflow and publishing platform; the MVP adaptation should narrow its presentation before changing its engine.

## Keep for the MVP

1. **Dataset administration and ingestion**: uploads, collections, chunking, training status, embeddings and source metadata.
2. **Retrieval pipeline**: semantic/full-text recall, filtering, reranking and cited source output.
3. **App/agent records and versioning**: use existing apps and workflow nodes to assemble the tax assistant.
4. **Chat and publishing**: authenticated chat, share/out-link or API publication, chat history and logs.
5. **Teams, users and resource permissions**: retain the security boundary for AfriTax administrators and knowledge managers.
6. **Model configuration and operational limits**: administrators still need controlled LLM, embedding and rerank setup.
7. **Usage/audit data**: preserve metering and logs even if pricing is not shown.
8. **Docker/self-hosting primitives**: MongoDB, Redis, vector storage, object storage and the main app.
9. **Workflow engine**: keep intact; expose advanced editing only to administrators if needed.

## Hide or defer in the MVP

Hide means remove navigation/entry affordances through configuration while retaining upstream code. It does not automatically authorize access control.

| Surface | MVP treatment | Reason |
| --- | --- | --- |
| `/price`, plan upgrades, payment, coupons and billing history | Hide purchase-oriented navigation and calls to action; keep metering backend | AfriTax MVP is not a public self-serve SaaS plan catalogue |
| Community template marketplace | Hide from ordinary users | Generic templates weaken product focus and may depend on the external plugin service |
| Skills, generic tools, system tools and MCP builder | Admin-only or hidden | Useful platform capabilities, but distracting for tax Q&A users |
| Workflow canvas | Retain for selected administrators; hide from standard users | Needed to configure agents, not to consume tax guidance |
| Evaluation UI | Defer from standard UI; retain code | Valuable for a later tax quality programme |
| Multiple publishing channels (WeChat, Feishu, DingTalk, etc.) | Disable flags unless explicitly selected | Not aligned with the initial Nigerian web product |
| Agent/code sandboxes and remote plugin debugging | Disable for MVP unless required | Extra operational and security surface |
| Public GitHub/community links and FastGPT support copy | Hide/replace | Must not present AfriTax as a generic FastGPT builder |
| Excess provider/model controls | Limit to administrators, not delete | Operations still need model configuration |
| Promotions, enterprise sales, commercial-upgrade notices | Hide | Upstream commercial messaging is not AfriTax product language |

## Recommended first PR: AfriTax presentation profile

Create one small, reversible PR that adds optional runtime-configured branding and primary-navigation visibility, then supplies AfriTax values without changing engine behavior.

### Proposed scope

1. Extend `FastGPTFeConfigsType` with narrowly named, generic presentation options rather than hard-coded `isAfriTax` branches. Candidate shape:
   - configurable logo URL (or reuse/extend existing favicon/title conventions);
   - primary navigation visibility for Chat, Studio, Datasets and Account;
   - optional visibility for pricing/billing/usage/template-market affordances where those are currently hard-coded.
2. Apply those options in desktop and mobile navigation and the relevant account/dashboard menus.
3. Set AfriTax runtime configuration: title, favicon/logo, `show_git: false`, external links/copy cleared, marketplace/commercial affordances hidden, and only the intended MVP navigation visible.
4. Add AfriTax assets and the minimum English product copy required for the shell. Keep legal/tax disclaimer text separate from generic engine prompts.
5. Add focused tests for visibility defaults and configured hiding. Defaults must reproduce upstream FastGPT behavior.

### Explicit non-goals

- No changes to dataset parsing, embeddings, retrieval or workflow dispatch.
- No Mongo schema or migration.
- No deletion of wallet, marketplace, tool, workflow or publishing modules.
- No tenant-specific branching throughout components.
- No automatic production seed that silently overwrites existing apps.
- No broad i18n rewrite.

This is safer than starting with a default tax agent because it establishes the product shell while leaving content, provenance and answer-policy decisions independently reviewable.

## Likely files to modify first

The exact list should be finalized after deciding how runtime config will be provisioned, but the first PR is likely limited to:

- `packages/global/common/system/types/index.ts` — add optional generic presentation config fields.
- `projects/app/src/service/common/system/index.ts` — upstream-compatible defaults and composition with stored `systemConfigs` values.
- `projects/app/src/components/Layout/navbar.tsx` — desktop primary-nav visibility and configurable logo.
- `projects/app/src/components/Layout/navbarPhone.tsx` — matching mobile behavior.
- Account/dashboard navigation components under `projects/app/src/pages/account/` and `projects/app/src/pageComponents/dashboard/` — hide plan/template/tool affordances using the same config.
- `projects/app/src/pages/_app.tsx` and existing head helpers only if title/favicon behavior is insufficient.
- `projects/app/public/` — AfriTax logo/favicon assets.
- `packages/web/i18n/en/*.json` — only strings visible in the AfriTax shell.
- Focused Vitest files adjacent to or under `projects/app/test/`.

Do not begin by editing `packages/web/styles/theme.ts`; the existing theme can support the first shell. Add color-token customization only after brand assets/colors are approved.

## Existing configuration and feature flags

Runtime frontend configuration is loaded from the Mongo `systemConfigs` record into `global.feConfigs` by `projects/app/src/service/common/system/index.ts`. Existing useful fields include:

- `systemTitle`, `favicon`, `scripts`, `concatMd`, `docUrl`, `openAPIDocUrl`.
- `show_git`, `show_appStore`, `show_pay`, `show_promotion`, `show_workorder`.
- `show_coupon`, `show_discount_coupon`, `show_enterprise_auth`, `show_aiproxy`.
- Dataset and publishing channel switches (`show_dataset_*`, `show_publish_*`).
- `show_agent_sandbox`, `show_batch_eval`, `show_dataset_enhance`.
- `navbarItems` for additional external links; this does not control the built-in primary navigation.
- `hideChatCopyrightSetting` from `HIDE_CHAT_COPYRIGHT_SETTING`.

Some fields are license/commercial derived. Do not use `isPlus` as an AfriTax product-mode switch: it represents license state and already controls unrelated behavior. Add generic optional presentation controls with defaults that preserve current FastGPT behavior.

Configuration is currently partly database-driven and partly environment-driven. The PR should document one supported AfriTax provisioning path. Prefer a checked-in example/seed configuration or deployment override; never commit secrets or couple branding to `NODE_ENV`.

Menu hiding is not authorization. If ordinary users must be prevented from opening studio/dataset/account routes directly, follow with a separate role/capability design using existing team/resource permissions and server checks.

## AfriTax prompts, templates and default agents

### Recommended ownership

- Store the actual AfriTax assistant as a normal FastGPT app/workflow with a versioned `chatConfig`, nodes and dataset references.
- Maintain a reviewable AfriTax template/seed payload in an AfriTax-owned repository area or private template source, then import/seed it idempotently.
- Use existing `app_templates` only for discoverable/admin-created templates. The community template body is owned by the external plugin service, so editing `packages/service/core/app/templates/register.ts` is not the right place for tax content.
- Keep reusable workflow mechanics in existing node templates; keep Nigerian tax policy/instructions in the AfriTax agent configuration.

### First default agent content to design

The initial agent should include:

- Nigerian-tax scope and a refusal/redirect policy for unrelated requests.
- A requirement to ground substantive answers in approved dataset sources and expose citations.
- Effective-date and jurisdiction awareness; distinguish law, regulation, circular, guidance and internal note.
- A clear uncertainty policy when sources conflict, are outdated or do not answer the question.
- A human-review disclaimer for filings, deadlines, material positions and legal/tax conclusions.
- A response structure that states the answer, basis/source, assumptions and next action.

Do not encode changing tax rates, thresholds or deadlines directly in the system prompt when they belong in controlled, dated source documents.

### Seed strategy decision required

Before implementing a seed, decide whether AfriTax is:

1. a single managed deployment with one canonical agent and curated datasets; or
2. a multi-team product where each workspace receives a copied starter agent.

That choice affects ownership IDs, dataset binding, updates and whether a template or deployment bootstrap is appropriate. It should be a separate PR after the presentation profile.

## Suggested delivery sequence

1. **PR 1 — Presentation profile:** configurable title/logo and nav/surface visibility, AfriTax shell values, focused tests.
2. **PR 2 — Canonical tax agent:** reviewable prompt/workflow, source citation policy, manual import or idempotent seed, no engine changes.
3. **PR 3 — Curated ingestion conventions:** source metadata, naming, authority/effective-date procedure and administrator runbook; add code only where existing metadata cannot meet the requirement.
4. **PR 4 — Role-based product narrowing:** standard user versus tax admin/knowledge manager access, including direct-route protection if required.
5. **PR 5 — Quality baseline:** a small Nigerian tax evaluation set, retrieval/answer checks and operational acceptance criteria.
6. **Later:** provider simplification, advanced analytics, additional publication channels, billing model, SSO and deeper theme customization.

## Local setup, build and test commands

Requirements discovered in the checkout:

- Node.js `>=20.19.0`.
- pnpm `10.x` (repository pins `pnpm@10.33.4`).
- Docker for the local dependency stack.

Typical local flow from repository root:

```bash
pnpm install
docker compose -f deploy/dev/docker-compose.yml up -d
cp projects/app/.env.template projects/app/.env.local
cd projects/app && pnpm dev
```

Review `.env.local` before starting. The template contains development placeholders for root keys, encryption keys, database credentials, service tokens, storage endpoints and model services; production values must be replaced. The compose file exposes dependencies and intentionally does not run the locally developed main app.

Relevant verification commands:

```bash
# Focused app tests while implementing a single PR
pnpm --filter @fastgpt/app test -- <test-file-or-pattern>

# App typecheck and lint
pnpm --filter @fastgpt/app typecheck
pnpm --filter @fastgpt/app lint

# Main app production build
pnpm --filter @fastgpt/app build

# Repository tests at final verification (per repository workflow)
pnpm test
```

Other root commands include `pnpm lint`, `pnpm test:app`, `pnpm test:service`, `pnpm test:global`, `pnpm test:all`, and `pnpm gen:deploy`. Do not run `pnpm gen:deploy` unless deployment templates/versions are intentionally changed because it regenerates multiple tracked outputs.

## Risks and unknowns

1. **Audience and access model:** it is not yet clear whether MVP users should see any builder/admin UI or only the published tax assistant.
2. **Configuration provisioning:** the checked-in source defines defaults, while many `feConfigs` values come from Mongo/commercial admin configuration. AfriTax needs a documented, repeatable open-source deployment path.
3. **Hiding versus authorization:** hidden menus do not protect direct routes or APIs. Required role boundaries must be explicitly defined.
4. **License coupling:** `isPlus` and license functions affect multiple features. AfriTax must not depend on commercial flags without confirming the intended license/deployment.
5. **External service dependencies:** community templates, plugins, AI proxy, marketplace, MCP and sandboxes may be unavailable or undesirable in production. The canonical assistant should not unknowingly depend on them.
6. **Tax source governance:** owners, approval state, effective dates, superseded material, citation format and update procedures are not yet specified.
7. **Legal/product policy:** disclaimer wording, escalation rules, privacy/retention and whether user uploads may contain confidential taxpayer data need approval.
8. **Model availability:** supported LLM, embedding and rerank models, data residency, cost and Nigerian legal-text quality are undecided.
9. **Brand assets:** final logo, favicon, colors and approved English copy are not present in the product context.
10. **Default-agent lifecycle:** single canonical agent versus per-team copies changes seeding and upgrade semantics.
11. **Wallet coupling:** billing screens can be hidden, but usage and limit checks are interwoven with ingestion and inference. Removing them is unsafe without runtime testing.
12. **Upstream drift:** hard-coded navigation and literal FastGPT fallbacks may change upstream. Keep modifications generic, optional and concentrated in existing shell/config files.

## MVP acceptance criteria

- A normal AfriTax user lands in a tax-focused assistant experience and does not encounter generic builder, marketplace or purchase messaging.
- An authorized administrator can upload approved Nigerian tax sources, train a dataset, bind it to the canonical agent and inspect logs/history.
- Answers cite retrieved sources, state uncertainty and recommend human review where appropriate.
- All upstream RAG/workflow behavior remains intact.
- AfriTax customization is optional/config-driven and upstream FastGPT behavior remains the default.
- Deployment configuration and secrets are reproducible without manual database guesswork.
