# T5 r3 p0 fixer: notes

Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay at a56a87e94, clean at start.
Late notes read at start: LN1..LN32. Mine: LN32 (this round's list), LN27 (routing), L11.

## Plan (LN32 order)
1. Size the Fell's foes (Regular + Hard lines, careless row on the Tor, no turn-1 first fight).
2. S1: full course always leaves a way to end the fight or clear a block (rime case too).
3. Words: Guard, Rubble, morning pieces, unknown card.
4. Text game forecast + Work lines name card/block.
Plus lookers' R5..R10, F1..F11, S16..S23 that are cheap at cause.

## Log
- Late notes re-read (LN1..LN32, nothing new). Probe: scratch t5r3-fixer/fell.ts (drafts.json), fork fell-turn's population/recorder/measure + Hard start + careless Tor + Fell act in order. Base reproduces looker: Reg 46.8/3.4, Hard 44.4/3.9, f1 turn-1 27/100, careless Tor 98%.
- Drafts (L11): uniform 1.5/1.3 fails Hard (a) 44.0 and f1 turn-1 12/100; hp2 fails Hard (a); hits1.6 holds (a) but f1 turn-1 26/100; Tor snaps is the lever for careless row (and raises (a)); fight-1 written wave kills turn-1 wins (0/100) but wave turn null stalls mason deck (leaf prefers not to kill last wolf) -> wave turn 2: no stall.
- Pick: W2-hp13-h12 = fight 1 wave (a wolf, turn 2); Fell foes hp x1.3; stone/noonman/bear/thaw hits x1.2; Tor snaps 6, hits x1.5, hp unchanged. Reg (a) 49.8 (b) 2.0, Hard (a) 48.0 (b) 2.6; f1 turn-1 0/100; careless Tor wins 37/21%; ref Tor 80/59%; act cleared 68/35%.
- DONE (uncommitted in lane): foes.ts FELL_SIZE + Tor snaps 6 + wolf move Snap->Tear; fights.ts fight 1 wave (wolf, turn 2); record.ts/forks.ts take a difficulty (--difficulty hard). Runner after: Reg (a) 49.9 (b) 2.0; Hard (a) 47.8 (b) 2.6. Probe after (out-after.txt): f1 turn-1 0/100 both; careless Tor 39%/22%; ref Tor 85/68; act 66/31.
- DONE: S1 rule course.full (work.ts freeBlocks overlay when no block free, layOut sends overlaid thing to discard, event cleared); empty row named "Work, laying no card"; course line says the course is full. full.ts repro 1000185/1000199 now end (turn 17, 8).
- DONE: snap meets Guard (flag "snap"), no Rise (attacker null) [R5, R7]; emitMech(..., say) in core; Work lines name card/block/foe (fired, snapped events; tellAbout). delve fast tests 300 pass.
- NEXT: probes-r3 tests (promise 26, S1 fight, R5, R7, words), plan promises 5/24/26, Words.guard, Rubble, flag names, unknown card, forecast verb, R6 Drive Home words, F1 shy words, S21, synthesis.
- DONE: tests probes-r3.test.ts (promise 26, S1 rime, S1 not-full, S1 Salt fight ends, R5, R7, S17, S16); first-minute Hard + no-turn-1 (fast) and soak (Hard population, no turn-1 all decks, careless Tor). Plan promises 5/24 changed, 26 added.
- DONE words: Words.block "Guard" + incomingAfter + junkRefused (core words.ts, ops block/gainBlock, protocol text/narrate); FlagDef.name + obs.flagNames (morning pieces named; setFlag text gives the name); Rubble card words (course cardText for junk); Drive Home "each fire"; Lampstone/Light the Room say the Fell's shy; Fell dark line says the shy; Hall foes "in the glare". delve fast 313 pass.
- NEXT: run core/protocol/players/sim fast tests; unknown-card row words; forecast verb; synthesis; forks.json notes; S22/S23/S9/F11 if cheap.
- DONE: contract read may answer {refused} (core mechanic.ts, protocol names.ts); rowRead refuses unknown card and block 0 in course words. Defect found: "Pick #9" read Wall #9 (protocol typedEndTurn) -> fixed + test. Forecast: forecast.ts forecastWork (runTurnEnd on clone with log), pack export, players/src/forecast.ts forecastText, session verb `forecast`, screen hint line. Tests in probes-r3 (12). Fast tests all: 3937 pass; typecheck clean.
- NEXT: late notes re-read; synthesis.md (2.x snap, full course, section 3 Drive Home, section 9?), forks.json fell-turn notes; re-measure after all changes (runner Reg/Hard + probe); soak delve; report.
- Late notes re-read: LN33 (T7, intro), LN34 (words standard; placed T7/A1/A4/F1/W1) - applied WORDS.md to my new strings (no rule ids).
- DONE: "nothing" event (promise 3), forge price on the ore line (S23), synthesis 2.2/2.3/2.5/2.8/3/9/16.2, forks.json notes (fell-turn, fell-light, spike-bill).
- Found: area spikes (Light the Room, Struck Lode) drew a snap per foe per Work -> lightroom/lode decks cleared 5% Fell acts. Fix: snap answers only cards laid this Work (work.ts strike laidNow) + test. Then lightroom 50%, lode 15%; lines unchanged.
- FINAL measures: runner Reg 50.2/2.2, Hard 47.95/2.73; f1 turn-1 0/100 both; careless Tor 45% Reg / 23% Hard; ref Tor 84/70; act 67/35. Fork re-read: all picks stand (fell-five-blocks +6.4 over 40 seeds, inside interval).
- NEXT: full fast tests + typecheck + delve soak + game loop? then report.
- DONE: S10 hand line shared reason (protocol text.ts; course canPlay plain words); words tests. Final: fast 3942 pass, typecheck clean, delve soak 8 pass. Late notes 34 rows at last read.
- Writing report now.
- Report written: results/T5/r3/p0/fixer.md. Late notes 34 at last read.
