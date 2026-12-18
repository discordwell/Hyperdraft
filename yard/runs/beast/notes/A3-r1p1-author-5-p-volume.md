# A3 r1 p1 author-5-p-volume: notes

- Started. Part P-volume. Lane: yard-trunk-lanes/harness (branch yard/beast/A3, head be1a998f6), contract uncommitted. Writes: yard/games/beast/mechanics/cage/pool/volume.ts, mechanics/cage/ops/volume.ts, test/pool/volume.test.ts.
- Late notes read at start: 131 rows (LN6..LN416, S1-Q1, S1-Q2).
- Read: contract report, synthesis 5.5/9/10/12.2, fixer F2/F4, kind.ts, cards.ts, ops/family.ts, ops/index.ts, rules.ts (noise, loud step, points), words.ts, value.ts, scales.ts, plan.ts scalesSaid, kit.ts, fake-room.
- Built: pool/volume.ts (11 cards at skeleton shape; Speaker Stack's rule first, against the skeleton, for page.look-alike), ops/volume.ts (mosh, aimByNoise, stack, loudUp, calmAfter; points turnStart, beforeLoud, loud, afterNoise, played; worth, value, grows, lines), test/pool/volume.test.ts.
- Points that only read state use `s.fam?.volume` (no famOf), so a dry play's copy is not changed by a fold.
- Mic Drop calms at `played` (after the run-in), not `afterNoise`: the cage it leaves holds no panic, as its words say.
- Tests: 33 of 35 pass; 2 wait (Ringing Ears grows: P-dread's creepLooseByNoise; pocket words: words.ts).
- Checks (scratch runs): content.card-words, mechanic.scales(-said), engine.text-from-data, engine.player-text-words: no fault on a Volume card. page.look-alike cannot run (unbuilt onCamera); scratch openings: Speaker Stack's skeleton order opened "Put up # bars." like Put Up Bars -> flipped.
- Fire probe (scratch fires.ts, t2 bot, pack's 6 Act 1 rooms, Hard, 6 seeds, starter + Volume deck): every Volume card played (encore 19, louder 4, make_noise 10, air_horn 3, wall_of_sound 9, mosh_pit 11, stage_dive 5, speaker_stack 10, eleven 5, mic_drop 10); 36 of 36 won.
- Late notes re-read: 131 rows, none new.
- Art handoff written in the lane (yard/runs/beast/art-handoff.{json,md}); this part's change list: card.beast_mosh_pit, card.beast_stage_dive, card.beast_ringing_ears, card.beast_speaker_stack, card.beast_eleven, card.beast_mic_drop (the run also lists other parts' new cards). Asks to graphics filed: A3-card-{mosh-pit,stage-dive,ringing-ears,speaker-stack,eleven,mic-drop}.
- Regression test added: Speaker Stack opens with its rule (openingOf vs Put Up Bars, Steel Bars).
- research.names-list, research.entries-list: pass. mechanic.contract fails on P-dread's unbuilt creepLoose (Ringing Ears among the cards).
- Scratch fight probe (t2, Hard, 8 seeds, Act 1 elites and boss): Volume deck wins all; boss 48.6 health left in 3.0 turns vs plain deck 45.5 in 4.1 and the probe's Volume deck 39.6 in 3.6; Hall Monitor 39.1 vs plain 55.8 (data, not a measure).
- Late notes re-read before the report: 131 rows, none new.
- Last run: 35 of 36 pass (skeleton flipped to stack, bars; P-dread built creepLooseByNoise). Ringing Ears fires (7 plays, scratch). mechanic.contract passes; mechanic.scales-said faults Ringing Ears' share words (plan's regex or P-dread's words). Report updated.
