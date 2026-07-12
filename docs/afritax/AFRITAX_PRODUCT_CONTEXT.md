# AfriTax AI Product Context

## Product Summary

AfriTax AI is a tax-focused AI assistant and knowledge platform for Nigerian tax guidance, compliance support, and internal tax operations.

The product is being built on top of the FastGPT codebase because FastGPT already provides the core AI platform capabilities AfriTax needs: document ingestion, datasets, embeddings, retrieval, agents, chat, publishing, workflows, and admin tooling.

AfriTax is not intended to expose the full FastGPT SaaS/product surface. The goal is to adapt FastGPT into a focused tax AI product while preserving upstream compatibility as much as possible.

## Primary Goal

Build a reliable source-grounded Nigerian tax AI assistant that can answer questions based on approved tax documents, laws, circulars, policy notes, internal guidance, and uploaded knowledge sources.

The first product milestone is not to rebuild the AI engine. The first milestone is to narrow, brand, and configure FastGPT into an AfriTax MVP.

## Target Users

AfriTax may serve multiple user groups over time:

- Tax consultants and internal tax experts
- Businesses seeking tax guidance
- Accountants and finance teams
- Government or compliance teams
- Internal AfriTax administrators who manage knowledge sources and agents

## MVP Scope

The MVP should focus on:

- Admin-managed knowledge bases / data sources
- Uploading and managing Nigerian tax documents
- Creating tax-focused AI agents from selected data sources
- Publishing a usable tax Q&A assistant
- Source-grounded answers from uploaded documents
- Chat history and usage logs where available
- Simple user/admin management
- Basic branding as AfriTax AI

## Capabilities To Preserve From FastGPT

Keep and understand these core capabilities:

- Document upload and dataset management
- Chunking, embeddings, vector retrieval, and reranking if available
- Agent/app creation
- Chat interface
- Workflow/orchestration features if useful
- API keys and logs if present
- Admin/team/user management
- Docker/local deployment setup

## Capabilities To Hide, Disable, Or Defer

AfriTax does not need to expose every FastGPT feature in the MVP. Prefer hiding or feature-flagging instead of deleting, so upstream merges remain easier.

Candidates to hide/defer:

- Billing, subscription, package, or pricing screens
- Marketplace/template galleries that are not relevant to tax
- Unrelated SaaS/product management surfaces
- Excess model/provider options if they confuse MVP users
- Cloud-only assumptions that do not fit our deployment plan
- Any public-facing FastGPT branding in the AfriTax UI

## Product Positioning

AfriTax AI should feel like a focused tax intelligence product, not a generic chatbot builder.

The product language should emphasize:

- Nigerian tax guidance
- Source-grounded answers
- Compliance support
- Document-backed reasoning
- Human review where necessary
- Trust, auditability, and controlled knowledge sources

Avoid presenting AfriTax as a tool that gives final legal/tax authority without human review. It should assist users, cite or ground answers in approved sources, and make uncertainty visible.

## Technical Strategy

The technical strategy is to maintain an AfriTax branch/fork of FastGPT:

- Keep upstream FastGPT mergeable where possible
- Prefer configuration, feature flags, and UI hiding over deleting modules
- Keep core FastGPT RAG/agent architecture intact at first
- Add AfriTax-specific branding, navigation, defaults, prompts, and seed configuration in small PRs
- Avoid broad rewrites until the codebase is fully understood

## First Engineering Priorities

1. Map the FastGPT codebase.
2. Identify branding/theme/navigation entry points.
3. Identify billing/package/SaaS surfaces that can be hidden safely.
4. Identify where default agent prompts or templates are defined.
5. Identify deployment/env requirements.
6. Propose the smallest first PR for AfriTax MVP alignment.

## Current Branch

The active customization branch is:

`afritax/main`

Do not commit unless explicitly asked.
