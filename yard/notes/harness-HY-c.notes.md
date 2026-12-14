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
