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
