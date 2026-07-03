# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

This directory currently contains **no application source code** — only environment
configuration. There is no `package.json`, no `.git` repository, and no `README`. Before
attempting to build, lint, test, or run "the app," check whether the actual source has been
added since this file was written; if not, ask the user where the real project lives rather
than guessing.

## What's here

- `.env.example` — template for local credentials. Copy to `.env.local` (which takes priority
  over `.env`) or export the values in your shell. Configures an AI provider chain:
  - **xAI Grok** (`XAI_API_KEY`, `GROKAI_MODEL`) — primary provider for normal queries
  - **DeepSeek** (`DEEPSEEK_API_KEY`) — fallback for Grok, with a separate `deepseek-reasoner`
    model used for complex queries
  - **OpenAI** (`OPENAI_API_KEY`) — optional, last-resort fallback
- `.env.desktop` — config for a desktop-app build variant. Copy to `.env` when developing the
  desktop target. Notable variables:
  - `KEY_VAULTS_SECRET` — encryption secret for stored credentials/keys
  - `FEATURE_FLAGS` — toggles in `+flag`/`-flag` form (e.g. `-check_updates,+pin_list`)
  - `DATABASE_URL` — Postgres connection string
  - `SEARCH_PROVIDERS` — configured search backend (e.g. `search1api`)
  - `DESKTOP_BUILD=true` — marks the desktop build
- `.env` — the active local environment file (not checked into version control in a normal
  setup; present here with real-looking values, so treat it as sensitive).

The variable names (`KEY_VAULTS_SECRET`, `FEATURE_FLAGS`, `DESKTOP_BUILD`, multi-provider AI
fallback chain) match the conventions of a **LobeChat**-style self-hosted AI chat application,
but the corresponding source tree is not present in this directory.

## Next steps for a future instance

1. Confirm with the user whether source code should exist here (was it meant to be cloned in?)
   or whether this `.env` set belongs to a project living elsewhere under `angra\`.
2. Once real source is present, replace this file with actual build/lint/test commands and
   architecture notes — do not assume LobeChat's upstream structure without verifying it in
   this checkout.
