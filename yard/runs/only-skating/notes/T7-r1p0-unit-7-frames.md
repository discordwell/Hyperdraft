# T7 r1 p0: unit-7-frames (frames)

Paths: client/facts.tsx, client/test/{facts,frames,frame-claims,sweep-sample,unclaimed,tips}.test.tsx (client = yard/games/only-skating/client/).
Late notes read at start: LN257..LN373, 53 rows.

## Log
- Start. Read the architect's report and the brief.
- Probed the pack (scratch probe1..8): fresh profile always opens on a1_first_boots (the Levy); seed 22 deals Boneless + 4 Ollies, row 2 offers rest, fight, stash, shop; a TOUGH walk (999 health) of seed 22 wins all three acts in ~400 steps. Rest stops carry the offer (two gifts + Walk on); the first reward carries it and it stays on the opening stash until answered.
- Marks by keys: Whistled a1_poster after one turn end; Roped a1_marble after two; Grabbed a2_first_scouts after one. A told Bailiff comes in at the same turn start as the bail (debtTurnStart), so "told" is a moment frame and "standing + Winded" is the state after.
- Acts have no closing/opening: the map's nine scenes are the only scenes. map.passed is empty, so left-behind is never drawn: dropped from truth.
- Decision: frames built through engine.step/newRun by keys; a fight a moment needs is entered by core startEncounter with a deck of five (the first hand deals all of it); only the section 9 example plants hands, as its test does.
- Open coordination: `figures` intent chips must be the fight unit's glyph mapping (truth compares glyph sets). Will import from table.tsx once it lands, or ask.
- 19:05 facts.tsx written against shape.tsx: truth (run bar, plates, piles, the line's VALUE fields, lands per foe from LineView.lands, rest-heal), where, figures (statuses + marks + debt crack + a foe's seized/gift; intents from table.tsx `intentOf`, so the held glyph is the drawn one), pending, scenes, staging. script(): 136 frames, none missed, ~0.5 s; cached per variant (scriptOnce).
- The walk heads toward the nearest hard fight (BFS on the map's paths) until the harder way is framed, so compose:run is Act 1's map.
- Checked against siblings' files as they stand: line.tsx draws spin in degrees, sand as "−n" (walker reads digits), LandMark lands:e<uid>; views RestStop draws restHeals; plates write data-status = chip glyph (debt, grabbed, roped, whistled, winded, seized, gift).
- 19:08 Merge check: a scratch overlay of T5's lane (its core and content) under my client's facts.tsx: none missed once the cold open's reward is framed as "reward" (T5 stands no offer there) and the map-with-offer frame is drawn only where the pack keeps it. Hold spent is read as Hold left (T5 drops `held` from LineView). Only intro-2 and intro-3 drop out (T5's intro is lines; the architect keeps ours).
- Tests written: test/facts.test.tsx (none missed, named moments, composed one each and where, offer drawn, every case framed, every save loads, truth covers every data-value-of, every held status drawn under its figure, mark frames), unclaimed.test.tsx rewritten on the cold open's plays (no hand choice in this pack). Waiting on the look unit's art.tsx (`look`) for the client to render.
- 19:20 All six test files of mine run on the assembled client as it stands: 19 of 20 pass. The one failing is frame-claims "are read and held": the sweep finds the fight unit's cost claim on Ask Them ("costs 0 energy") false, energy 3 to 5 (fight.tsx `costSays`). Not my path; in the report for the fight unit and the integrator.
- sweep-sample: the whole sweep is 44 places (each fight its own picture) at ~4 s a place, past the test's 300 s; the test reads `whole` on two places and names three.
- Budgets set from an SSR count of each non-fight page (cards, tooltips, sr-only, svg left out) plus about a tenth; the offer's caption and gift lines are most of the heavy pages.
- Scene frames of the walk drawn with her own health (the walk's 999 showed on them). Rest stops tagged page:rest.
- Overlay rerun with the final files: T5 content, none missed.
- Late notes reread: 53 rows, none new.
