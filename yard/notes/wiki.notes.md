# wiki notes

Agent building `packages/wiki` (2026-12-03). Continue from here if this file exists.

## Decisions
- Site tech: tried Astro 7.4.14 + Starlight 0.43.2 in the scratchpad: 267 packages, 166 MB, 200 pages in 1.5 s. Works, but every URL is root-absolute (`/p1/`, `/_astro/...`), so one build serves one fixed base, and Pagefind fetches its index (no file://). Chose a small custom generator: relative links everywhere, search index as a script file, same output works at /, at any subpath and from file://. No new dependencies in the shared workspace.

## Progress
- 2026-12-03: package scaffolded (rules extraction + data/rules.json, behaviour sentences + claims, fight simulator, example views, checks, HTML generator, assets, build/check bins). First full check green: 158 rules, 24 covered (wine cellar), 21 enemy statements hold, 125 pages. Baseline recorded at 24 rules.
- Wrote 7 wiki examples (packages/wiki/src/examples/index.ts): grit-and-shaken, exposed-rounds-down, hunch-and-floor, bleeding-and-exhaust, drinking, scry-and-the-window, both-and-pocket. All pass. Coverage 57 of 158; baseline raised to 57.
- Root package.json: added wiki:build, wiki:check, and wiki to typecheck. pnpm install linked the new package (lockfile importer added).
- Removed hand-written rule prose from pages (rule 47/137/78 are quoted from the rules data instead). Search snippets separated from match words; `?q=` prefills search. Verified: search from a subfolder page on file://, the site served under /games/noir/wiki/ by a plain HTTP server, Act 3 names only inside spoiler folds, phone width (tables scroll inside their frame).
- Full `vitest run`: wiki tests pass; 2 failures elsewhere are in packages/sim (hidden.test.ts, search.test.ts timeouts), other authors' in-flight work.

## Requests for core and the integrator
1. content-noir: export `examples: readonly Example[]` from the index. The wiki already picks up any exported Example or Example[] by shape.
2. core examples: more check kinds would let examples cover most of the 101 uncovered rules: `enemyHp`/`enemyBlock` (damage rules 64-70 can only be shown through the player's HP today), pile contents (draw/discard/exhausted: rules 6, 9, 16, 18-20, 25, 97), `canPlay`/spend limit (rules 23, 24, 71, 81, 84), the window (85-90), the rival meter and optional step (41-45, 60-62).
3. core examples: a run-level example format (board, reward, Fence and Study screens; checks on day, leads, gold, deck) for rules 99-137 and 145-150, which an encounter example cannot reach.
4. Rule 137 vs engine: `enemyMaxHp` adds 10% on Hard to every enemy in an elite or boss case (a Goon in Big Sal's office has 16), while rule 137 says "elites and bosses". The wiki shows the engine's numbers per case tier and quotes the rule; one of the two should change.
5. Flag `meaning` strings end with a period, so `conditionText` reads "if Augie pocketed the cufflink in the Ashworth study." mid-sentence. The wiki strips it; content or `conditionText` should.
6. yard/README.md: add `pnpm wiki:build` and `pnpm wiki:check`. Root package.json already has both, and `typecheck` includes packages/wiki.
