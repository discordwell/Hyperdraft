# wiki-v2 notes (2026-12-06)

Task: player-facing wiki v2 (result-only text, pictures, gallery, glossary+tooltips, style B).

## Progress
- [start] read worker.md; no prior notes; reading packages/wiki.

## Step 1: what the player saw (wiki v1, built 2026-12-06)
Process, not result, on player pages:
- enemy/scene pages: "Checked: N of N statements above held over 400 seeds of simulated fights" stamps.
- worked examples: Passes/Fails badges, "Teaches rules ...", "ran through the engine when the site was built".
- every page footer: "Built from ... every example ran through the engine when this site was built".
- rule meta badges: "No example yet", "No example: a definition/retired", coverage counts per section.
- retired rules printed on mechanics pages: "(Retired with Survive steps.)", "(Retired; see rules 165 to 172.)".
- home: "How this wiki is checked: 167 of 185 rules have a worked example...", Order badges.
- manual intro: "the wiki plays them through as worked examples"; rule 48 "given in plain sentences on its wiki page";
  rule 161 "as in a simulation"; mechanics index "quoted exactly, grouped as the rulebook groups them".
- Code comments in manual.ts carry the history (fine: not player text).
Rules page production: bin/extract-rules.ts parses bible 01-mechanics.md section 2 into data/rules.json; wiki prints
rule text verbatim; checkRulesCurrent fails when json != bible. Bible design tags ([R:], [J], [D], [owner]) live
outside section 2, so they never reached the wiki; the rules themselves are long single sentences (rule 13: 120 words,
rule 172: 150 words) with clarifying asides naming cards.
Word counts before: manual 11,999 (wordCount), rules text 5,535 words (185 rules incl. 5 retired).

Reference wikis: StS wiki Keywords page = sortable table Icon | Term | one-line Description, grouped (core
mechanics / combat keywords); card page = card image infobox (tabs for variants), one sentence with upgrade in
parentheses "8(10) damage", {{KW|Vulnerable}} template = icon+link+hover, navbox of siblings at the bottom.
Balatro wiki Jokers = one table, 80px thumbnail + name, effect text with inline icons and highlighted numbers,
a Type column of short symbols linked to category pages. Take: picture first, one-line definitions with icons,
a KW template (icon + link + tooltip) everywhere, upgrade shown inline/toggle, sibling navigation.

## Built so far (commit 1)
- core/src/wiki.ts: CANONICAL (22 genre behaviours) + WikiTerm/WikiData types.
- content-noir/src/wiki/: glossary.ts (80 terms, short defs, canonical map, glyph names), rules.ts (player text
  for all 180 rules in force), differ.ts, index.ts (`wiki` export).
- wiki/src: glossary.ts (generic matcher), intents.ts (chips from ops), art.ts (GameArt), game.ts (noir adapter:
  glyphs from client symbols.ts, busts from client cast.ts), model.ts (player book, people, entities),
  player.ts (checks: player rules + figures, process words, terms linked), site/html.ts (rich linker w/ entities,
  glyph sprite, picture(key)), site/faces.ts, site/pages.ts (rewrite: differ, galleries, people, glossary page).
- client keywords.ts: tooltips quote player text, link glossary anchors; rules/ paths.
- manual: Order of play section dropped (duplicate; site keeps order.html) -> under 12k.
Next: CSS/JS style B (assets.ts), client wiki-art script (fills data-art src), screenshots.

## Commit 2 (c4f3d7a6) and after
- style B CSS/JS in wiki/src/site/assets.ts; galleries (cards/enemies/relics) with filters in the URL; + tab and
  Upgraded toggle (hovering a whole card to flip it hid its keywords from hover, so the flip moved to a tab);
  tooltips on hover/focus/long-press, re-placed on scroll.
- client scripts/wiki-art.ts fills <img data-art=KEY> with resolveAsset's file (real/standin/drawn SVG) after vite;
  scripts/wiki-shots.ts serves dist on 4831 and photographs 11 pages x 2 widths into shots/wiki (gitignored dir).
- pnpm game green (3052 tests, wiki:check ok). gfx needs loops/frames.jsonl: running game:frames then gfx.
- client build's music --ensure rewrote public/audio/CREDITS.md and src/audio/manifest.gen.ts (3 lines each);
  not mine, left uncommitted.
- Spend glossary/differ said "Never both": wrong for Both cards; fixed. Attack, Skill, Gold mapped to new
  canonical entries (attackCard, skillCard, gold).
Mapping (26 mapped / 54 own): see final report.
- gfx first run: 1 failing frame run/expert/regular/1056031/835, the known Landlord-in-reverse-shot finding that
  known.ts holds at frame 823: d8434ddd (rule 142) re-recorded the trace after 173f158d wrote known.ts, so the same
  moment moved to 835 (base problem). known.ts now matches 823|835. gfx green after (251 s).
- Drawn stand-ins checked: resolveAsset with no status gives drawn SVG for card/relic/enemy/bust/place keys, which
  wiki-art writes to dist/wiki/drawn/.
- Word counts: manual 11,999 -> 11,985 (Order of play duplicate cut, glossary of 80 one-line terms added);
  rules 5,535 (bible, 185 incl. retired) / 5,516 in force -> 5,383 player text.

## wiki-v2-fix: fixing the look's 17 defects (started 2026-12-06)
- [start] read worker.md, look report; base 4eb0f574. Audio CREDITS/manifest.gen diffs not mine, left alone.
- 85fdc830: text fixes D2 (Drunk 3/4, test), D7 (strategy cut), D9 (rules 2,151,83,100,129,142,146,150,158,161,170,172,13,21,165 rewritten; figures check ok), D14 (Augie in tagline/differ/manual), D15 (CANONICAL: restSite/rest/smith + genre words; test). Next: D1 boss pay, D10 checks.html, D3 intent icons, D4 pictures, D5 people, D6 links, D8 examples, D11-13, D16-17.
- c938f2b3: D1 (paysText in cases.ts, test), D10 (report/ beside dist, gitignored; test).
- Working (uncommitted at note time): D3 intent icons (GameArt.glyphWords, model.intentIcons, chips link+tip, glossary #intents, gallery icon filter), D4 (GameArt.enemy -> EnemyLook: Debtor cast figures, Runner sharesWith, Hale's Shadow shade via client stage/figure-shade.ts + theme/later.ts), D5 (people: figures/painted-in, story people WikiData.people, cast choices + summon casts, caseLabel), D6 (cases as entities, rich on-fill/starts/flags/manual/examples), D8 (examples: no seed, flag ids, result once, pictures), D11 nav wraps, D12 tabs, D13 played cards, D16 one spoiler policy (Act 3), D17 bigger card art, touch-callout. Tests: packages/wiki/test/pages.test.ts.
- MISTAKE caught: I overwrote the existing client/src/stage/shade.ts (band shade) with cat >; restored from HEAD, my table is figure-shade.ts.
- Client test test/shared/wiki-art.test.ts updated to GameArt (enemy look figures, person pictures, none left pictureless). Chip hover kept family colours. Trapped sandhog crop focused via GameArt.paintedIn focus. Shots added to scripts/wiki-shots.ts (debtor, shadow, runner, intents, intent-tip, cases, boss, example).
- 464c11fb committed page fixes. pnpm game at 464c11fb: all steps ok but fast tests, where 2 timeouts under machine load avg 90-185: protocol truth properties (5 s limit; passes alone in 7.8 s) and sim fork-meter "finds no Paired card with pairs off" (60 s limit; 79-152 s under load; TestTimeoutError, no assertion). Neither package touched. manual.test rule-151 wording updated.
- gfx running with real art.
- 8c9f953b: Elite entry names rule 132. pnpm game green (211.9 s) and pnpm gfx green (312.7 s, real art) at 8c9f953b; earlier failures were timeouts under machine load 90-400 (truth.test, controls.test, fork-meter, protocol properties), each passing alone.
- Final: wiki:build + YARD_ART_OUT=.../B-frozen-acts pnpm client:build from 8c9f953b: wiki-art 309 pictures, 309 real; dist/wiki has no checks.html. Shots: packages/client/shots/wiki/ (38, incl. debtor, shadow, runner, intents, intent-tip, cases, boss, example).
- Left: ~22 rules still over 45 words (172, 13, 21, 118 longest); genericity (game.ts adapter, no game seam in build.ts, literals in manual.ts/pages.ts); iOS Safari untested on a device; no site-wide unlinked-name check (tests hold the fixed spots).
