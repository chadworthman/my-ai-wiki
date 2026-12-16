# What to update when something changes

Run `node tools/daily/wiki.mjs refs "<old or new name>"` first: it lists every row and field
that mentions the name, so nothing stale is left behind. Real changes go through `update`
(they get the 7-day NEW badge); pure backfills use `update … --quiet`.

## A model is discovered (new model, or new generation/tier)
- [ ] `models`: new row with name, maker, country, kind, released, context, strengths, weaknesses,
      bestFor, status "current", url (+ ollama for open weights), apiIn/apiOut per 1M tokens,
      frontier, qx/qy (quadrant), updatedOn. New generation → old row `status: "legacy"`.
- [ ] Frontier set: re-check `frontier` flags across all current models.
- [ ] `equivalents`: frontier / small fast / open-weights cells for that company.
- [ ] `products`: rows that say which model they run on (e.g. Duet "runs on Opus 5.5").
- [ ] `surfaces` / `features`: cheat-sheet text naming the old model or a model picker.
- [ ] `stories`: add the launch to the news if it's recent; `events`: timeline entry if major (score 7+).
- [ ] `terms` / `concepts`: only if it introduces a new idea (new architecture, new technique).
- [ ] `links`: Hugging Face / GitHub repo for open weights, if notable.
- [ ] Media: `node tools/media/fetch.mjs` (maker logo), then commit + push `public/`.
- Automatic: map model trees, quadrant, search index, sitemap, NEW badge.

## A model gets a point release or snapshot (V4 → V4.1, -1214)
- [ ] Update the existing `models` row in place (name, released, specs, prices, url).
- [ ] `refs` the old name and fix mentions in `equivalents`, `products`, `features`, `compares`.

## A model is retired or deprecated
- [ ] `models`: `status: "legacy"`, `frontier: 0`, weaknesses say what replaces it.
- [ ] `equivalents`: replace it in every model cell.
- [ ] `refs` the name: fix products/features/compares that still point to it as current.

## A media model gets a new version (music, image, video, voice: Lyria, Veo, Nano Banana, Kling…)
These aren't `models` rows; they live inside `products` rows (e.g. Lyria in `google-audio`).
- [ ] `refs` the family name ("Lyria") and the previous version ("Lyria 3"), not just the new name.
- [ ] Update every `products` row that names it: `name` if it lists versions, `what`, `workflows`,
      `tips`, `access`, pricing fields + `priceCheckedOn`, `updatedOn`. Drop or reword anything the
      new version changes (old model ids in example calls, shut-down APIs).
- [ ] `refs` hits in rival products (`skip`/`alternatives` lines that point to it).
- [ ] `equivalents`: the matching cell (music / image / video / voice) if it names a version.

## A product is discovered or launched
- [ ] `products`: full row incl. kind, what, why, skip, workflows, tips, access, normalized pricing
      (priceModel, freeTier, priceEntry/Top, usageIn/Out/Unit, ttsPrice, pricingUrl, priceCheckedOn).
- [ ] `equivalents`: the matching category cell for its company.
- [ ] `surfaces` / `features`: if it's a vendor surface or has commands worth a cheat-sheet row.
- [ ] `stories` / `events`: launch news; timeline entry if major.
- [ ] `terms`: a new product category may need a glossary term (e.g. "always-on agent").
- [ ] `links`: its open-source repo, if any.
- [ ] Media: `fetch.mjs` (logo + preview image), commit + push `public/`.
- Automatic: map "use it / build / run" tiles (by kind), products views, search.

## A product is renamed
- [ ] `products`: name (and slug only if unavoidable; keep the old URL working).
- [ ] `refs` the old name: `equivalents`, `surfaces`, `features`, `stories`, `events`, `terms`, `links`.
- [ ] `stories` / `events`: the rename itself if notable.

## A product is shut down
- [ ] `products`: say so in `what`/`access` (or delete if it no longer matters); remove from `equivalents`.
- [ ] `surfaces` / `features`: delete or mark retired.
- [ ] `events`: timeline entry if it was significant (e.g. Sora, Atlas, Jules).

## Prices change
- [ ] `products`: normalized pricing fields + `priceCheckedOn`; `models`: apiIn/apiOut + `updatedOn`.
- Automatic: plans / API prices views, "as of" dates.

## A new lab appears
- [ ] `models` rows with `country` and quadrant placement; logo via `fetch.mjs` (add its domain to the
      MAKER map in tools/media/fetch.mjs if the model url isn't on the lab's own domain).
- [ ] `equivalents`: usually the "Others" column.
- [ ] From then on it is part of the daily lab-by-lab model check.

## The bookshelf logo (sp/components/Shelf.tsx)
The site logo is a photo: one book per AI product, with the product name and logo printed on the spine.
Text can't be edited in the photo by the daily job, so don't touch the image.
- [ ] A shelf product is renamed, retired or gets a new product page: update its `fallback` link in `BOOKS` (the photo stays as it is).
- [ ] A spine's slug in `fallback` no longer resolves (/p/… or /m/… 404): point it at the new page, or `/models`.
- Automatic: a vendor that gets a full cheat sheet (8+ rows) is linked from its spine via /book with no code change.
- Leave a note in the check log if a shelf book is badly out of date (e.g. a product shut down); Chad redoes the photo by hand.
