# my-ai-wiki

Chad's personal AI quick reference: **https://my-ai-wiki.space.fast**

A landscape map, glossary with full articles, concepts with diagrams, model comparisons and a magic quadrant, product and agent cheat sheets, an AI timeline, open-source repos and daily AI news. All content is AI-generated and not necessarily verified.

## How it's built

- **App:** a [SpacePress](https://spacefast.com/docs/build) app on Spacefast (server-rendered TSX compiled to PHP). Routes in `sp/app/`, shared components in `sp/components/`, theme in `sp/app.css` (library green), the bookshelf logo in `sp/components/Shelf.tsx`, tables in `sp/schema.ts`.
- **Content:** lives in the Space database, not in this repo. `tools/daily/wiki.mjs` is a small CLI over it (list/add/update/delete, fact-check queue, link checker, news aging). Seed data is in `tools/seed/`.
- **Diagrams:** generated SVGs, `python3 tools/diagrams.py` → `public/diagrams/`.
- **Images:** logos and preview images are fetched and self-hosted by `node tools/media/fetch.mjs` → `public/logos/`, `public/img/`.
- **Daily job:** `tools/daily/run.sh` runs headless Claude Code with `tools/daily/prompt.md` on an always-on Mac via launchd: news, models, products, cheat sheets, timeline, fact-checks and link checks; then fetches media and pushes any new files here. It checks first that it can reach the database and stops with a clear log line if it can't.

See `CLAUDE.md` for working notes.
