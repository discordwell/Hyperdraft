# pending-rows reader: notes

2026-12-10. Reader of the every-game rows held pending / none / default / stop.

- Source: 93 rows (every-game: pending 57, none 1, default 30, stop 5). Dump at yard-hn-scratch/a/src-rows.md.
- Read: worker.md, H2.notes.md, schema.ts, held.ts, carry.json.
- Registry dumped (63 checks, none refused): yard-hn-scratch/a/registry.txt. Source rows named in a check's rows: L5, L80 (parity.screen-list T2,G2; research.tags T1), L9 (mechanic.contract T4), L87, P10 (jobs.one-head J1,F4,F6), L129 (players.ladder A5,F2; players.pilot A2). No balance.*, wiki.*, content.* check exists.
- Brief mechanics (generate.ts): every brief = head.md + "owner's rows" (rows bound to this stage's checks/edges) + "lines this stage carries" (brief and pending `brief:` rows, by carry.json) + stage text stages/<id>.md. So pending `brief:` rows (L5, L33, L80, L133, P1) do reach their carry stages.
- Read every stage text (T1..F7, G*, J1, W1) and head.md. Balance rows live in A6/F3 text; the bands they name have targets in targets.ts but no check computes any of them (hard.beatable decides the grade; scorecard reads only check verdicts).
- My rule for col 4: a stage text or head.md line that says the lesson, or names its target key on its own, is a carried brief line (none). A target reached only through F3's key-prefix list ("every key that starts fights.") is not: pending.
- Defaults: all 24 default paths exist; spot-checked each does what its example says.
- Evidence found:
  - Map (LN22): delve and beast both marked the parity "Map" line `changed`, "Never shown whole" (games/*/bible/screens.json). T2.draft.md says the run between fights is "not another game's map or board under new words". screen.harder-way holds only the harder-way half.
  - Rare pity (B5.14-rarity-boss): delve's screens.json claims "the chance of a rare rises until one is seen (B 5.14)", while games/delve/content/index.ts:57 sets rarePity {start:0, perCommon:0}. Scaffold also sets 0. A4.md says only "a boss offers only rares".
  - Wiki: packages/wiki/src/game.ts and manual.ts are the first game's (manual hard-codes its hero); only four-dollars names a wiki in game.json; nothing fails a game that never names one.
  - Card table (L106): DESIGN 1.3 puts it in Spoilers; nothing writes stops/<n>/spoilers.
  - Maintainer late notes (yard-trunk runs, read only): delve LN56 carried L64's "measure against a player that can find his line" by hand, but A5/A6/F2 also hold it, so not by-hand.
- Joins: L136+LN20; L37+P14; L85a+L91+L96; L85b+L99; L53a+L131; L53b+L64. Splits: L85, L53, B5.14-rarity-boss. 93 rows -> 89 remarks.
- Pending gaps found: L7, L71, L95, L136+LN20, rare pity (B5.14-rarity-boss b), B5.14-rarity-guidelines, LN22. Everything else is held, most balance and wiki rows by stage text alone.
- Pending rows that already have a real holder (rebind only): L8, L9, L31, L46, L50, L85, L89, L90, L94, L99.
- Wrote pending-rows.md: 89 remarks; none 82 ([gate] 11, [default] 35, [stop] 5, [brief] 31), pending 7. Counted by script from the table.
- `pnpm yard ledger check` at this head: exit 0, "ok", with 113 pending rows (57 every-game). This confirms row 66.
- Done. Nothing committed; no file changed outside yard/notes/hn-audit/.
