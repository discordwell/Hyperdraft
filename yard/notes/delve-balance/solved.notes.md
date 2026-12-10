# solved: working notes (continue from here)

Task: where is delve (The Buried Sun) already solved. Output: solved.md here. Scratch: session scratchpad `bal/`.

## Log
- 2026-12-09: read rules (kinds.ts, work.ts, course/index.ts, noise/index.ts, foes.ts, fights.ts, tuning). Owner runlogs: 5 files with head game delve
  (4 at build 2e351b61, 1 at 3842eef2, same contentHash bcb6d3d98d2a7de2). Run 4 (r-23b58354) was WON (task text says 3 losses; the 4th is a win).
  Run 5 (r-dec59f9b) in progress. Replayed with runlog.ts --bot none: 5 runs, 1558 decisions, 0 refused (6 s).
- Sim bots: run policy features come from card effect ops; delve cards have empty ops (mech.course), so the bots' card picks are blind.
  Forge: bots take the hub's first offer (forge.ts FORGE_ORDER mattock>sledge>pick>chisel>dazzle>wall>fold>brace; Drive/Cairn/Grain unranked = last).
- Owner runs (owner-fights.py over the runlog turn accounts): run 4 r-23b58354 WON on Hard (01:20-02:03Z). Drive Home dealt 69%/66%/68% of all
  damage in runs 4/3/1 (scratch dmg_by_card.py; overkill counted). Stowe (825) fell on Work 3 to Drive Home at roots-metal+4, x8 fires: 512+576.
  Owner's noise reached level 12 in the Stowe fight (Household arrival 404 HP, 22 Rise) and did not matter: Drive killed it (592, 666).
- drive.ts: my run driver (T2 in fights, draft/forge policy stated). Beam matters: no-pick Hard dev[0..400): Tor deaths 143 (b10), 20 (b30),
  9 (b60), 5/200 (b120). Bulk runs use beam 60 (b120 is ~7x slower). Recorded in scratch runs/base-none*.jsonl.
- base-none-b60 (starter + module forge, no card ever taken, Hard, dev[0..400)): Act 1 cleared 386/400; fights: Stones 1.8 Works, Bear 2.0,
  Bread 2.4, Ice Cave 3.4, Tor 3.5 (deaths 9). Maren kills 263/346. => Act 1 on Hard needs no card at all.
- E1 (single card, take X:2 only, module forge, Hard b60 dev[0..300)) running: notes/delve-balance/e1-single-cards.sh -> scratch runs/e1-*.jsonl
- E1 done (16.6 min wall, 2 threads, load ~14-23). T2 b60 Hard dev[0..300), module forge, take only X (cap 2): only Drive (+0.49 fights won,
  95% +0.30..+0.68; Act 2 cleared 39% vs 23%) and Cairn (+0.47, +0.24..+0.70; Act 2 50%) help; Lode -2.16, Lightroom -1.84, Hone -1.14,
  Sledge/Topple/Burst -1.0, Temper -0.96 (but Act 2 40%), Dazzle -0.92, Lamp -0.84. Everything else ~0 or negative (dilution). Win % 0-1 everywhere.
  e1-pick == none (cap 2 is total copies; the starter has 2 Picks). Table: tables.py paired runs e1-none e1-*.
- claims.ts (engine, Hard, deterministic): Swing+Pail clears Three Wolves on Work 1 (any tier; 10 x2 to each 20-hp wolf); clears no other fight.
  Starter row Cairn|Grain|Swing|Drive: Drive slate one-Works Stones, Bread Store, Bear; Drive bluesilver (ONE raise, 3 ore) one-Works Ice Cave (112)
  and the Tor (143) too. Salt: Cairn|Grain|Chisel|Swing|Drive at salt-iron one-Works Shell, Watch x2, Shell+Eel, Serpent (248); Maren 413 -> 27.
  Hall: +Pick, Drive salt-iron/roots: one-Works Cage-Tender (250), Heat-Hungry x2; Stowe 825 -> 347/217.
- Forge visit count was mis-recorded in E1 (fixed in drive.ts before E0).
- T2 at ore-share 1 barely digs (Salt 0.2-0.7 ore of 6 a fight) -> few raises; the owner dug 232 ore in 48 won fights (4.8 a fight).
  Added --ore-share (the forks' oreAt: player's leaf prices ore higher; rules unchanged). ore-share 3 digs every seam.
- Stopped E2 (ore-share 1 player too weak: e2-drive-module 1/300 won). Running E0 (player calibration) first.
- First hand (base-none-b60, 395 Tor fights): Wall in first hand: Tor HP lost 21.9 vs 40.5, deaths 2/276 vs 7/119. Wolves at the Fold: Drive in
  first hand 2.3 vs 10.8 HP, 3.4 vs 6.3 Works. Maren: no first-hand card moves deaths (~75% either way): deck-decided.
- Owner digs: 41% of ore dug fell in the last two Works of won fights (no arrival can come in-fight); 7% in the winning Work.
- E0 done (11.4 min). Hard b60 dev[0..200): Drive draft df forge ore1 4.0%, ore2 4.5%, ore3 7.0%, ore5 8.0%; Drive draft module ore3 2.0%;
  NO CARD EVER TAKEN, ore3: df forge 64.5% (129/200, 95% 57.7-70.8), module forge 52.0% (104). Paired none-df vs drive-df: 3 gained, 118 lost.
  none-df vs none-module: module gains 23, loses 48 (p=0.004). Driver is deterministic per seed (s-none reproduced 129/200).
- Forge visits (e0-none-df-ore3): 23% (Act 1), 36% (Act 2), 23% (Act 3) of gaps with a raise made two raises.
- Stowe: every run reaching him held all four kit pieces (the Hall's four leads are its four lead days): 281 Stowe fights, 18 deaths, HP lost 4.6.
- e-strong.sh running (s-none, s1-* one extra copy, s3 forge orders, s4 forge-one, s5 noise, s6 difficulty), ~80 s a policy wall under load.
  Early: +1 Pick 35.5%, +1 Mattock 30%, +1 Chisel 34.5%, +1 Sledge 51.5%, +1 Grain 53%, +1 Drive 63%, +1 Swing 62%, +1 Brace 69% (vs 64.5%).
  CAUTION: ore3 player may over-dig with extra diggers; check none and +pick at ore2.
- Owner's 5th run r-dec59f9b (build 3842eef2) finished 02:49Z: WON. Record now: lost (Tor), lost (Watch on the Shelf), lost (Two Cage-Tenders),
  won, won. Run 5: Drive Home 72.3% of all damage, 31 kills; skipped 7 of 17 rewards; took Grain, Wall, Lode, Prop x3, Pail, Fold, Temper, Swing;
  forged Mattock first again, Drive second. 0 HP lost at Stowe (3 Works). Hardest: Two Cage-Tenders 38, Watch 32, Ice Cave 30, Maren 28.
- s1-prop stopped by me (pid 93344, my own process) after 18 min: wide courses (Prop to 8 blocks, 10-card hands) make beam-60 row search slow.
  Rerun Prop later on fewer seeds.
- s-none first hand (strong player): Wall in the first hand vs the Tor: HP lost 13.0 (137 fights) vs 30.8 (56). Rubble in the first hand of
  Two Cage-Tenders: 16 deaths of 110 vs 0 of 41; Kept Rooms 20/128 vs 3/46 (suggestive; s6-norubble measures Rubble directly).
- Stalls: +1 Wall runs had fights of 60-613 Works (Hall: 15, 18, 19, 20), 10 runs hit the 20000-action cap. drive.ts now calls a fight of 60
  Works a stall (result "stalled", run ends); tables.py cuts older runs the same way (deterministic, so identical). s-none: 1 stall -> 128/200.
  s1-wall 114 won + 24 stalled; s1-brace 135 won + 3 stalled.
- walls.ts (engine): two walls laid on Work 1, then empty Works, Hard seed 1: Wren dies in every Act 2 and Act 3 fight within 2-15 Works even at
  roots-metal; only the Tor and the Ice Cave hold 30 Works at 70 health, and only with roots-metal walls (an Act 1 deck cannot have them).
  So no wall line is unlosable on its own; the stalls are the bot playing safe behind walls while its damage lags the Hall foes' Guard.
- s1-cairn stopped by me (pid 82229) after 22 min (started before the stall cap); rerun as f5-cairn.
- s1 (strong player, +1 copy, Hard dev[0..200)) vs s-none 64.0%: hone 41.0, topple 44.0, dazzle 44.0, pail 49.5, muffle 45.0, burst 44.5,
  temper 11.0 (11 stalled), fold 43.5, lightroom 7.5 (Maren 80 deaths), brace 67.5, drive 63, swing 61, wall 57 (+24 stalled), grain 53,
  sledge 51.5, lamp 41.5, pick 35, chisel 34.5, mattock 29. None significantly above none.
- Suspected cause for spikes: the leaf (noise value) prices arrivals told in THIS fight only; the act's count (every ring carried to later
  fights) is unpriced, so T2 rings freely. f6-* tests spikes with actStep off.
- e-strong done (68.7 min wall). s3 forge orders (none taken): df 64.0, chisel-first 65.5, dig-first (mattock,pick,drive..) 64.0,
  module (mattock first, drive unranked=last of the starter) 52.0 (24 vs 48, p=0.006), wall-first 16.5 (+124 stalled), drive-last 2.0 (+138 stalled).
  s4 forge-one 63.5 (4 vs 5): one raise a visit changes nothing. s5: silent digging 80.0 (+16, 38 vs 6, p<0.001); act count off 67.0 (+3, 18 vs 12,
  p=0.36); marks never 56.0 (+40 stalled); every noise a mark 17.5 (3 vs 96). s6: Hard without Rubble 84.5 (+20.5, 54 vs 13, p<0.001);
  Regular 91.0 (68 vs 14). s1-lode 3.5 (Maren 59, Serpent 35).
- STALLS ARE A LEAF BUG (trace-stall.ts, seed 1000024, wall-first, Kept Rooms Work 21): with Drive@3, Grain, Chisel, Swing in hand and 4 free
  blocks, T2 lays nothing for 60 Works. The course's leaf value (value.ts courseValue: what stands x turns left, horizon from foes' HP) is 561 for
  the empty row vs 539 for a row dealing 24: damage shortens the horizon, so it lowers the standing wall's counted yield by more than the
  damage is worth; and a won leaf's mech value is ore only, so a won fight drops the 561. The expert player is paid not to win behind a
  strong wall. Stalled runs are "not lost"; read wall-heavy policies as won..won+stalled.
- e-follow done (8.3 min): ore price 1/2/5 -> 8.5/38/68%; beam 120 (dev[0..100)): none 74, +pick 40 (0 vs 34), +brace 68; drafts (dev[0..100), none=65):
  mason 18, lamp 0, lode 1, edge 0, owner's picks 1, combo (+1 drive/swing/cairn/grain) 50; found-tier probe: combo 53, pick 38, edge 1 (no change);
  +prop 45 (12 stalled), +cairn 17 (81 stalled); spikes with actStep off: temper 16, lightroom 12.5; lightroom with no noise 28.
- Owner picks (decisions.jsonl, one count per reward screen): 62 rewards, 24 skipped; 11 kinds never taken; Prop 11 of 14.
- 04:40Z: owner folder re-read, still five delve runs. solved.md and tables.md written. e2-drafts.sh deleted (stopped run, replaced by f3).
- DONE. Continue from here only if new owner runs appear (re-run owner-fights.py / owner-damage.py).
- Correction: with run 5 finished, owner digs are 316 ore in 64 won fights, 38% in the last two Works, 5% in the winning Work (solved.md fixed).
