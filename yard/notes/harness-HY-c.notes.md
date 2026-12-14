# Harness unit HY, builder C: notes

Builder C's log, each theory before its run. Report: `harness-HY-c.md`. Branch `yard-hy-c`, cut at `ab4cdf0ea`.

## 2026-12-14, start

Read: worker.md, poteto-mode SKILL.md, harness-HX.md, harness-HX-check.md, the plan (yard-hy-a's harness-HY-plan.md),
BRIEF 5.44 and 5.45, rows LN371, LN372, LN374, LN375, the session's lt-handoff.ts, its json and md, tools/art
(catalog.ts, jobs.ts, finals.ts, check/game.ts, check/batch.ts), harness/checks/art/run.ts, screen/wired.check.ts.

Order (the plan, worst first): HY-3 the art handoff; HX-NH1; T5-standing-word; T5-nothing-now-lay; T5-car-took-words;
T5-land-match; T4-wiki-rules-at; then T5-lead-id, T5-cinder-name and the 2s as the sitting allows.

### HY-3: what I found before building

- Two readings of a game's art keys exist and differ: the catalog's tables (`l.tables(ctx).pictures`, what
  `pnpm art:catalog` and `pnpm art:finals` read: cast figures beyond content, people, places, panels, cards and relics
  with briefs or waiting) and the art checks' wanted list (`check/game.ts wantedFor`: every enemy in each pose its pose
  plan paints, bosses' `contact` included, pieces, people, cards, relics, cases). The handoff must be their union, each
  key said by which reading names it.
- Theory: last-train's pose plan gives bosses `contact`, so the checks want `char.<boss>.contact` for 4 bosses that no
  final has (Codex painted idle, attack, hit). The hand-made file lists foes' poses as idle/attack/hit only.
- Theory: `logo.*` finals (3, LN375) are `other` to the art check's batch reader (`KIND` has no `logo`), so every art
  part reading last-train's finals fails with `art.unnamed` three times.
- Theory: `pnpm art:finals --game last-train` removes every listed final with no raw image: Codex's finals came with
  no raw, so a rerun deletes them (LN375 tells T7 to keep them by hand).

### HY-3: built, 04aaad332

- Shape named first: one `Handoff` a game (`tools/art/handoff.ts`): game, title, at, commit, style, packet, finals,
  raws, tables, scaffold, keys[] (file, kind, what, id, pose, name, subject, waiting, prompt, named, checked, size,
  clear, shownBy, has, final, raw, standIn), unclaimed[], since (Changes: from, added, dropped, renamed {from, to, by:
  name|subject}, reworded, finals gained/lost). Default place: `yard/runs/<game>/art-handoff.json` and `.md`, the
  last one read before it is written over (or `--since`). Set aside: the finals folder as the source (misses every key
  with no final); the art catalog alone (misses what the checks ask and the content's intro/cutscene/beat pictures);
  reading the session's hand-made shape as a `--since` (one file, once: compared here instead).
- Theories confirmed before the change: `parseName("logo.last_train").kind` was `other` (peek3); `wantedFor` asked 4
  bosses' `contact` and 14 `bg.case.*` and no car (peek3); art:finals removed delivered finals (finals-data test red:
  it removed card.pick and char.stone.idle with the set-aside one). Found on the way: `wantedFromContent` asked
  `bg.case.<case id>` whatever plate a case stands on; mothlight's 27 cases stand on district plates (plates.ts), so it
  was asked 27 pictures nothing draws. Every other live game's plates are `bg/case/<id>`: nothing changes for them.
- Mended: logo kind in the batch reader (overlay), `GameArt.logos` and `logoPicture`, finals keep a final with no raw
  and none set aside (`Report.kept`), coverage asks the plate (`placesOf`). Tests: handoff.test.ts 8, finals-data 8
  (1 red before), finals 34, check.test 26 (+2), catalog 18, on the Mac (Pillow).
- Last-train from a scratch root (yard symlinked, the art run's names as empty files): 156 keys, 138 with a final, 18
  with nothing (14 case plates, 4 boss contact frames, all checked), 51 finals no key names (48 cars, 3 logos).
  Against the session's hand-made file (compare.py): (1) cars: the hand-made gives every card its car; the tool lists
  cars only where the tables name them (10), since last-train's pose plan has no `pieces` line: the hand-made is right
  about what the game draws, the tool about what the game states; the fix is the game's poses.json. (2) places: the
  content names 14 case plates the checks ask for; the hand-made lists the 3 act places the tables paint: both true,
  the content must point its cases at the act places. (3) 4 boss contact frames the plan asks and nobody painted: the
  tool is right. (4) brand_hand, hound, model_one, bell, big_whistle: the hand-made calls them ids the content does not
  use, the tool lists them as keys the art tables alone name: both right. (5) logos: the tool lists 3 finals no key
  names; the hand-made named them in words only: the tool is right that nothing names them until the tables' `logos`.

### The asks, as built

- ed0c5206e: T5-standing-word (Words.standingPile; red: the line said "Standing" for every game), T5-nothing-now-lay and
  the half of T4-incoming-hold the text holds (Words.plainEnd: said only where the turn ends more than one way and the
  game states the words, so the first game's text and its digest hold: text-digest.test.ts green on the Mac),
  T5-car-took-words (already held by Words.takenAfterBlock, which says whose the share is and puts it after Block: a
  test plays the fourth game's line), T5-land-match (reproduced in a test of the module's loose read; refused now with
  the ends offered), T4-wiki-rules-at (packBook reads rulesOf), T5-lead-id (reproduced on last-train seed 1001480:
  "New lead: lead_a1_heelers" at line 721; after, "New lead: Heelers"), T5-cinder-name (a card made in the step is
  named by a copy of its kind on either screen, else its kind in words; a test, since no seed of first-action play
  threw a Cinder). Box: protocol, wiki, core text 66 files, 470 tests at ed0c5206e.
- 3026d31c6: T6-pose-lift (art tables' lifts to the finals' manifest, liftsOf to StageFigure.lifts, the rig raises the
  pose, the shadow stays; the scaffold's client carries LIFTS). Tests finals-data (Pillow, Mac), stage/pose-lift.
- 46384f0fe: T6-map-shut (MapFacts.shut, MapStopFacts.lifted, drawn by RunMap). Test run-map.test.tsx.
- 511a97a52: T2-away-span (Person.away; rule 1 fails a piece an away person speaks in; the sampler deals a row's stop
  after a fightless row scene). Lint test red before on the sampler half; plant story.away-speaks caught.

### Finish

- 76edc6205: G1's text (500 words): art another model paints is handed over with `pnpm art:handoff`; the art tables
  carry logos, lifts and pieces. Commands file run twice on copies of the four run folders: the second changed nothing.
- Box at 76edc6205: typecheck 45 projects clean; scaffold client 10 files, 20 tests; screen checks 30 files, 264; story
  checks and lint 2 files, 56. Shell 413 of 414: names.test.ts read "painted" in my pose-lift test's comment (the
  stage's copy names no game's words); reworded at de5d60701, green on the Mac.
- Not reached: HX-NH1 (needs a gate record kind, builder A's), T6-moving-ground (a ground that moves at rest needs a
  ruling against the contract's "nothing moves at rest"), T6-train-stage's rest, and the 2s and 1s listed in the report.
