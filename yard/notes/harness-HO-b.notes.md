# HO-B notes (the tools)

Progress log. Scratch: yard-ho-scratch/b/ (outside every checkout).

## 2026-12-10 start
- Base: b6362b032 (HN merged into the trunk). Read harness-HN.md, harness-HN-check.md, the asks.
- Order: 1 wiki for any game; 2 sidecar paths; 3 batch orphans; 4 art hint; 5 screens strong; 6 cage stays; 7 titles list.

## Item 1: a new game's wiki is its own (done)
- Base build of the first game's wiki kept in yard-ho-scratch/b/wiki-base (365 files + report, 12 s). After every change:
  `node packages/wiki/bin/build.ts --out <scratch>/wiki-head/site` and `diff -r` site and report: empty.
- Her Mark's manual moved whole to packages/wiki/src/noir/manual.ts; its page lines (relics, cards, rarity, intents,
  drawn as, cases, case fold, people, examples), deck names, symbols, Drunk's table and the flags rule to noir/own.ts
  (`WikiOwn`, src/own.ts). Source and Model carry `own`.
- pack.ts: packBook (each module's MechRule list a section), statusTerms (status table, canonical by behaviour),
  ownOf (default lines from the words table), packArt (art names as the art run names finals), packWiki.
- which-game: a manifest with no wiki builds the pack's wiki; a module may export `wikiData` (PackWikiData) built on
  the pack, or `wikiGame` whole. Scaffold template harness/scaffold/wiki/index.ts exports wikiData.
- Found and fixed on the way: simulate.ts simGame dropped the game's statuses and words (delve crashed: "status rise is
  not one the game states"); cases.ts and the module rules printed the first game's rule numbers for a game whose
  words name none (asCited); the frame's nav linked people.html on a game with no people; a one-act game hid act 1 as
  a spoiler.
- wiki.pages: reads the pack's wiki when the manifest names none (wiki.none + its faults), new fault wiki.no-differ.
  Read only: stub fail (wiki.none, wiki.no-differ; 22 pages, 12/12 own checks), delve fail (same two; 73 pages,
  12/12), four-dollars pass (360 pages).
- Red before: pack.test.ts with ownOf returning the first game's lines: 4 of 7 fail; green after.
