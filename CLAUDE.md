# CLAUDE.md

Project guidance for Claude Code working in this repository.

## Project

Claude-clone — Claude-style chat application:

- **Frontend**: React 19 + Vite + Tailwind 4 (`src/`), single-file production build.
- **Backend**: Express 5 on Node via `tsx` (`server/`, entry `server.ts`), Supabase auth + storage.
- **Model routing**: multi-provider (Groq, Gemini, OpenRouter, OpenAI-compatible), key rotation, idle-stream watchdogs; MCP integration and OpenAI wire transport on the `wip/split` line.
- **Docs**: `docs/agent-access-matrix.html` — access-matrix docs page (keep it executable: copy buttons, filters, probe).

## Commands

- `npm run test` — vitest suite (85 files / ~480 tests; use `node_modules/.bin/vitest run <file>` for a single file).
- `npm run lint` — `tsc --noEmit`.
- `npm run build` — vite production build.
- `npm run check` — full gate: lint + eslint + tests + build + production-button assert. Run before any release commit.
- `npm run dev` — dev server (`tsx server.ts`).
- `npm run catalog:sync` — regenerate the model catalog.

## Git & commits

- Commit style: Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`), imperative mood, one logical change per commit.
- Agent-authored commits include a `Co-Authored-By:` trailer.
- **Never push to `origin`** (`revolover00/Claude-clone`, 403 for this account). Push to `fork` (`onthefox/Claude-clone`): `git push fork <branch>`.
- `main` = release line (version in `package.json` is pinned; releases = annotated tag `vX.Y.Z` + `gh release create`). Integration work goes through feature branches and PRs.
- Do not delete files or history when restoring work; prefer stash → branch/merge → stash pop.

## Claude Code setup in this repo

- `.claude/agents/` — pinned agent fleet (`anthropic-opus-55`, `anthropic-sonnet-55`, `anthropic-haiku-55`, `anthropic-fable-51`); use them for audits, safety reviews, and doctor runs.
- `.claude/hooks/hook-protect.ps1` — Stop/TaskCompleted/SubagentStop guard; session lock state lives in `open_dependencies.json` + `session_context.md` (both gitignored, session-local).
- `.claude/settings.json` — shared permissions (git, tests, gh) and hooks. `.claude/settings.local.json` is personal and gitignored.

## Housekeeping

- Dependabot is active (weekly: npm + github-actions). Review its PRs before bumping versions manually.
- Do not commit: `.env*`, `open_dependencies.json`, `session_context.md`, `.claude/settings.local.json`, build output (`dist/`), `node_modules/`.

## Communication

Reply in the user's language (usually Russian).
