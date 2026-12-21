# T7 r5 p0: unit-7-frames notes

- 2026-12-20: started. Read worker.md, brief, architect report. Late notes: 239 rows LN257..LN669 at first read.
- Paths: client/facts.tsx, client/test/{facts,frames,frame-claims,sweep-sample,unclaimed,tips}.test.tsx, art/screens.ts, art/tsconfig.json, final/vigil/{screens,scenes}/**, docs/yard/only-skating/style/references.json.
- Base: facts.test 1 fail (compose:last, compose:offer missing), all else green; script ~0.5 s.
- Pack has no variants: the session arm alone. Skate with her is listed only while Velvet stands above 1 (payload.ts skateFor), so compose:last is the 8x4 with Skate open and Velvet at 60; Velvet at 1 is its own frame (last-velvet), then last-receiver, ending-secret (over, won, no ending pictures: ask T7-act3-ending).
- The 8x4 line is built in one turn by plays, each hand planted (plantUids) from the deck's tricks of the kinds fewest on the bar, Energy given again (withEnergy), as test/velvet.test.ts plants lines. 8 blessings, 7 paid + 1 owed (owing by index, perAct a place), so the Kick's Bailiff stands + 2 rails + Velvet = 4 foes.
- compose:offer = rest-offer (Act 1 first row Rest: two blessings + Walk on). The pump room Rest cannot be planted (no Act 4 map).
- No card takes a foe: no aim frame. The upgrade peek is component state (usePeek): no frame can open it without a Msg (shape change; report).
- screens.ts: software GL launch in the browser slot (SOFTWARE from loops/picture-diff.ts), the 3D stage flagged when it does not draw, masks keep the picture's shape in the cinema's square box. Proof on a scratch build (renderer still null then): pipeline green, flags the 2D fallback.
- facts.test: +phone draw at every PHONE_GRID size, +value-of on the phone, +LN545 three parts, +offer whole, +Last Park, +place of composed fights. 16/16 green.
- reward-peek frame: `peek:<frame id>` tag, PEEKED map filled by script, place opens peeks (pages unit's module store) or closes it on every other frame. Waits on the fight unit's turn.tsx `upgradesOf` (a stub now: missed until then). Proved with a mocked upgradesOf in scratch.
- truth gives `left-behind` (grid.tsx BehindItem). references.json: --carry-scenes run, no change (already carried).
- Proof build with the Theatre: scratch vite config transforms art.tsx's RENDERER line (scratch only); the look unit's skin.tsx/art.tsx are mid-change (GROUND export gone), waiting.
- Screens tool masks: box masks missed the 3D figures (proof overlay); now the Theatre's own silhouettes (mask page patches WebGL2 blend in the figures' pass, canvas shot alone) less what the page draws over (bare shot on green). Weakest outline 2.7 -> 13.4 on the proof.
- Proof findings for others: Last Park run bar says Act 3 The Deep End (pages bar.tsx); Skate with her covers a rails Bailiff at 1024 (fight layout); art.screens proof faults (look's band).
- Words estimate (SSR): stash 95 vs 64, map+offer 72 vs 48, rest 63 vs 68: budgets kept (decision 5).
- Final: 147 frames, none missed; my 6 test files 26/26; sibling suites reading my frames 77 green 1 skipped; tsc clean client, test, art. Report written: run/results/T7/r5/p0/unit-7-frames.md. Late notes 239 rows at last read, none new.
