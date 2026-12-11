# T5 r2 p0 looker-screen: notes

- Lane: `yard-trunk-lanes/harness` (branch `yard/beast/T5`, head 653c1d7a4, tree clean). Scratch:
  `yard-trunk-lanes/beast/scratch/T5/r2/p0/looker-screen/`.
- Late notes read at start: LN6..LN40 (35 rows).
- beast has no client: `node loops/facts.ts --game beast` stops with "beast has no client". The size grid
  (1024x768 to 2560x1440) cannot be walked at T5. The screen a player meets is the text game (`pnpm play:session`).
- Read: r1 triage and fixer reports (F1..F13 fixed, O1..O13 open).
- Tools in scratch: `walk.ts` (whole runs, t2), `fights.ts` (one fight, chosen extras and trophies), `lines.py` (line
  forms), `press.py` (promise 11 check). Walked 12 Hard + 12 Regular + 6 count-up runs (dev seeds 1001473..1001676 and
  1001410), 15 single fights. press.py: 994 turn ends, the press line always matched what the press did; the 5
  Incoming mismatches are runs that ended mid-turn (the player went down).
- Findings so far (screen): Hand heading hoists a shared refusal over playable cards (protocol text.ts sharedReason);
  Riled never gets a Note (ticks sideEnd, never on the board); bars/Hype/pot/days a card adds are never told; Fright
  past nerve told as the health part only ("loses 2" for 6); "Day four." on the door vs "Act 1, day 3"; "For now:" on
  Megaphone (rest of fight) and Indoor Voice (unnamed); scene lines carry ids and glue the Beast's line to another
  speaker's quote; "nerve 0/14" beside "Fright 15 of nerve 14"; typed refusals false ("Surprise! is not a card in your
  hand"); Loud, Pot, Hype, forfeit never explained; dare card text "my next turn".
- Late notes re-read at this append: LN6..LN40, no new rows.
- More found: held thing's rattle (safe 1, euclid 2, keter 4) never on screen before it lands; typed shut taken
  silently as a hold on an empty or short (Ceiling) pen; false refusal "X is not a card in your hand" for a card
  typed without its #; `turns` record carries none of the pen; Hard fight's relic choice has no leave; hoisted Hand
  heading sits over a playable hand on 237 of 252 screens; 0 Riled notes against 1,113 Riled mentions.
- Checked holding: F4, F6, F7, F8, F9 on screen; promise 14 (a hider's intent shows once aimed).
- Lane head still 653c1d7a4, tree clean. Late notes LN6..LN40 at this append. Writing the report next.
- Report written: run/results/T5/r2/p0/looker-screen.md (S1..S14). Final late-notes read: LN6..LN40, no new rows. Lane clean at 653c1d7a4.
