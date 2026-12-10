# players.notes.md: the delve balance read against the simulated players

Task: measure delve (The Buried Sun) against every shipped player on Hard and Regular, >=200 seeds where cheap,
100 where not, same seeds for all; per-act clears, where runs end, boss HP, Works/fight, ore, tiers, deck size,
noise and arrivals; spread; owner seeds per player. Output: players.md (tables + five sentences).

Worktree: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-bal (branch yard-delve-balance). Another worker
writes his-runs.* in the same folder: commit only players.* and my scripts.

## Log
- 2026-12-09 start. Notes file created.
- Players shipped for delve whole runs: sim bots random (R0), greedy (G1), t2 (= skill expert), c3, p4, and skills
  mid / newcomer / careless (t2 variants). games/delve/players holds only the forks' fight-level reference player
  (makeBot t2 on fixed archetype decks), not a whole-run player. packages/players = model-player text sessions (LLM):
  not run here (cost; not a sim player).
- Probe (Hard, dev[0..2) / [0..20)): t2 0.05-0.09 s/run, c3 0.35, p4 1.8: all cheap -> 500 seeds each, dev[0..500).
- Driver written: notes/delve-balance/players-run.ts (playMeasuredRun + onStep, reads course/noise mech events, hub
  raises, ore by act, deck at boss). Fixed: the cold open starts before the first step (opened on first onStep).
- Early observations to verify at scale:
  - run policy takes 0% of reward cards (noir card features; delve cards' effects live in mech.course) -> bots never draft.
  - forge: run policy takes hub's first offer always; forge menu sorts by FORGE_ORDER (mattock, sledge, pick, ...).
  - mid (fallible 10) = expert exactly on owner seeds with salt 17 vs 18: a delve turn has one "plan" (the row is
    chosen in leafValue), so the fight dial is inert.
  - t2 digs 0 ore in the Salt on 6/6 probe runs.
  - owner's 4th run (r-23b58354, seed 2131458393) WON; 5th (r-dec59f9b, seed 3594782583, other playerId, build
    3842eef2) in play at 93 actions.
- Batch launched: players-batch.sh -> scratchpad players-bal/batch1 (500 seeds, 8 players x 2 difficulties + owner).
- Hard batch (dev[0..500)): random 4 s, greedy 22 s, expert 22 s, mid 22 s, newcomer 23 s, careless 24 s, c3 85 s
  (2 threads). greedy, mid and c3 play EXACTLY the expert's runs on 500/500 seeds (fights and raises identical):
  every fight-level dial is inert in delve (one plan a turn; the row is chosen inside leafValue's seeds/grow).
- Expert Hard: clears A1 58% [54,62], A2 0% [0,1], wins 0/500. Dies at Great Tor 39% of 480; Sea Serpent 56% of
  278; Watch on the Shelf 59% of 121; Maren 100% of 50. Takes 0 of 3758 reward cards. Digs 0.1 ore in the Salt.
  Forge raises only pick/mattock/chisel/wall (FORGE_ORDER; Drive Home is unranked -> never raised).
- Owner's won run line: Set a Prop widens to 8 blocks, spikes stand (Fold, Temper, Lode), Swing Through then Drive
  Home last (follow: M x (1 + fires)); forges Drive Home and Mattock up to roots-metal.
- Planned probes after the batch (not shipped players): expert + forge Drive Home first; expert + per-card prefer;
  salt-probe.ts on an expert seed for the no-dig-in-Salt question.
- p4 Hard 677 s (2 threads, loaded machine). p4 Hard: A1 84% [81,87], A2 9% [7,12], win 0/500; 1 capped run (seed
  1000220, fight 15 The Household, 19,890 Works: a stall). p4 drafts 1756 of 4769 rewards (wall 302, pail 226, prop
  189, drive 173, fold 167, cairn 156...). Paired vs expert on A1: 157 seeds only p4 clears, 28 only expert.
- careless == newcomer exactly (fallible inert); newcomer drafts ~uniformly at random (run-temp 4 over ~0 scores).
- Regular (times: random 32, greedy 109, expert 46, mid 47, newcomer 69, careless 64, c3 190 s): expert A1 99%,
  A2 5%, win 0/500; Maren kills 89% of expert runs on Regular. newcomer A1 89%, A2 9%, win 0.
- Act 3 kills every bot that reaches it (Household 15 and Heat-Hungry 17 first).
- Batch done (times in batch1/times.txt; p4 Regular 1440 s). Stalls: p4 Regular 12/500 capped (11 in fight 15 The
  Household at full 70 HP, no noise, ~19,940 Works; 1 in fight 19 with 9,933 arrivals); p4 Hard 1 (fight 15);
  newcomer Regular 1 (fight 18, 19,879 arrivals). Tables exclude capped runs from Works and noise.
- Owner seeds: expert/greedy/c3 lose at 7 (Tor) on seeds 1, 3, 5 and at 11 (Watch) on 2, 4; p4 reaches 13-15.
- salt-probe (expert, Hard, seed 1000003): tier-2 picks and mattock in hand, face open at block 5, seam 6/6, and the
  row never lays a digger on the face in 16 Salt Works. Hypothesis: the leaf prices an eel arrival above the ore
  (value.ts orePrice counts only the act's remaining fights). Probe arm ore-silent tests it.
- Driver gained --forge-first (a probe bot wrapper). Probes running: players-probes.sh -> scratchpad probes/.
- Probes (Hard, expert fight play, dev[0..500), paired vs expert; ~20-73 s each on 2 threads):
  forge-drive A1 86% (143/3); take-drive 75% (90/6), take-wall 78% (103/6), take-pail 76% (95/4), take-cairn 68%,
  take-brace 67%, take-fold 68% (51/0; A2 6%), take-temper A2 12% (61/0); take-pick/mattock/sledge/lamp/burst/muffle/
  lightroom/lode/dazzle/hone ~38-49% (each ~100 seeds worse than expert: slot cost in an 11-card deck).
  owner-line A1 75%, A2 11%, 1 win. ore-silent (rule probe: ore makes no noise) A1 83%, A2 50%, WIN 49/500.
- Driver gained --ore-share K (bot's search prices ore K x; engine unchanged). K=3 on 10 seeds: the expert digs
  24-36 ore in the Salt. probes2 running: ore-share 2, 4, 4+forge-drive, owner-line+ore 4.
- probes2 (Hard, expert, dev[0..500)): ore-share-2 A1 38% A2 12% 3 wins; ore-share-4 A1 23% A2 6% 1 win;
  ore-share-4 + forge-drive A1 49% A2 17% 4 wins; owner-line + ore 4 A1 54% A2 15% 3 wins (469 s: 10 stalls).
- Stall traces (salt-probe.ts --fight): owner-line seed 1000927 fight 10 = softlock (Wren 3 HP behind two Folds,
  3 spikes ring an eel in each Work, eel HP grows to ~380k, 19,000 Works). take-cairn seed 1000633 fight 15 =
  bot passivity (lays nothing behind a mending wall; Household never breaks through) - a bot stall, not the game's.
- Owner's 5th run (r-dec59f9b, seed 3594782583) finished: WON (584 actions). He won runs 4 and 5.
- probes3 (Hard rules one at a time, expert, dev[0..500), ~28 s each): no forced elite A1 85% (142/10); Regular's
  heal after a fight (18) 77% (100/8); boss and elite health at 100% 72% (69/2). Rubble off: the override
  `hardJunk=null` is refused by the engine (unknown card null): not measured.
- 2026-12-09 21:44 final: runlogs re-read (5 delve runs, none new); players.md written; commit 87d185fef pushed.
