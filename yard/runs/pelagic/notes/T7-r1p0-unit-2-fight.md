# T7 r1 p0 unit-2-fight: notes

The fight unit of the slice. Paths: client/table.tsx, client/fight.tsx, client/cards.tsx, client/gestures.tsx,
client/test/fight.test.tsx, hand.test.tsx, aim.test.tsx, cards.test.tsx (client/ = yard/games/pelagic/client/).

## Log

- Read worker.md, the brief, the architect's report, late-notes.md (LN2001 to LN2091). Lane: the graphics lane of pelagic.
- Lane: the graphics lane's checkout (stage where T7). Scratch: stage scratch T7 r1 p0 unit-2-fight. All units write the
  same client folder at once; my files import other units' exports only as shape.tsx's table names them.
- Probes (seed 7): aimed cards are nip, jet (foe), grab, long_jet (kin). Pack keys `play:<uid>[:e<uid>]`. Whisk's join is
  core's scry: pending `scryPlace`, legal `scryPlace:<uid>` (kept on top) and `scryPlace:` (to the bottom, checked).
  The template draws no scry, so the fight page must (else a starter card stalls the turn).
- Dark hunters: hunter_a2_first_lamp, hunter_a2_red, hunter_a2_giant (module intentHidden). Hit flags: through,
  beckon, gape, atGlow; boss_1 strikes twice; mech parts eat/grow/guard; Call is `arrives`.
- Words at rest: card text is data-words=rules (not counted), card names count, plate names are tooltip only. Budget 30.
- says-true: every data-action-key control whose step changes the facts needs a claim naming its key (unclaimedOn).
- Late notes re-read: 91 rows, none new.
- 02:53 cards.tsx, table.tsx, gestures.tsx, fight.tsx written; tsc clean on my four files but table.tsx's import of
  `figureOf` (look unit's art.tsx, not landed yet). layoutFor reads the bar's height from bar.tsx `barHeight`.
- A shut ring's Eat and guard keys are made by a drag (follower onto the fall, or onto a strike's chip); gestures.tsx
  says so (click in the ring when it is open).
- PgAction's client branch is `never` (shape.tsx); engine.tsx casts. gestures reads client keys from `l.key` with readKey.
- test/fight.test.tsx: 5 of 6 pass; the layout one waits on `figureOf`. Probes run through a scratch vitest config.
- Late notes re-read: 91 rows, none new.
- 03:05 figureOf landed (look). All four test files pass, 25 tests; tsc clean on my files in both configs.
- Added: scry panel test, spend-step test, eat-by-drag test (food set in the fall, followers not new), wiki-page test.
- Mutations (ring outline, fall drop name) each failed the tests; restored.
- Other units' tests fail at facts.tsx (template HERO/enemyId imports from table.tsx); frames unit's to rewrite.
- Report written: run/results/T7/r1/p0/unit-2-fight.md. Late notes re-read: 91 rows, none new.
