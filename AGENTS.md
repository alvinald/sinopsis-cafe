<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project rules (MANDATORY)

Before making any change, read and follow `RULES.md` in this directory. It
forbids modifying the database schema/migrations and any `.env*` file. This
applies to every agent and subagent; when a task seems to need one of these,
stop and ask the user instead.

## Code & UI style (MANDATORY)

Before writing or editing any UI/API code, read and follow `CODE-STYLE.md`. It
defines the standard for headers, data tables, cards, forms, Indonesian
wording, sidebar labels, and the uniform `route.ts` shape modeled on
`app/api/stock-in/route.ts`.
