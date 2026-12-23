# Doors that end runs in Only Skating (Hard, 87ad65b9b and 0185c7ef9: the same rules but for how the test player fears debts)

From 60 whole runs of the strongest test player on 30 starts. One line a meeting, the lost ones first.

- `last-park.jsonl`: all 29 meetings of The Last Park, 15 of them lost. `lord-alabaster.jsonl`: all 53 of Lord Alabaster, 24 lost.
- A line: `from` (the build), `seed`, `difficulty`, `won`, `turns`, `health` and `maxHealth` as she came in, `left`, `deck`, `relics` (the board's parts among them), `gold`, `mech` (blessings and debts under `debt`, the marks on cards under `line.notches`), `keysToTheDoor` (from `newRun` with that seed to the fight's first turn: `legalAction`, then `step`), `keysInTheFight`.
- `state` (lost ones only): the whole state on the fight's first turn. Lay it on another build with that build's `contentHash`.
- `firstBlow`: the turn on which The Receiver (or Lord Alabaster) first struck, `fightKeysBefore` (how many keys of the fight lie before it: stop there and you stand on that turn), its damage, what her Block held of it, her health then (`tookAll`: it was more than she had), and the Block each foe wore.
- What the 29 Last Parks say: in 14 The Receiver's first blow was 14 to 22, or 68 once, and she lived through it; 13 of those were won. In 10 it was 46 to 422 and more than she had: 9 were lost, 3 of them after she had been brought back once. In 5 he never struck: Velvet or a Bailiff had ended the run.
