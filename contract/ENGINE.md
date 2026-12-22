# Pelagic anew: how the engine is cut, for every lane

The law is `~/coordinator/reference/design/rules.md`. The content is `pool.json`, `starter.json`, `hunts.json` beside it.
`work/table.py` there plays the same lines in Python: where a rule's words leave a doubt, do what it does, unless the words say otherwise.
`design.md` there says why. This file says how the TypeScript is laid out and who writes what. `mechanics/types.ts` holds every shape.

## What we are making, and what we are not

The first build the player opens: the new engine, the new starter (`starter.json`), the new hunts, mana stones, the new ink, and the 62 cards of `pool.json`
with `step` 2. The engine is made for all 147 cards: a verb or a static that only a later card needs is written when its step comes, but no shape may stand in its way.
**The old game is not carried over.** The 56 cards, their clause list, Tend, Away, Grabbed, Glowing, Rich as a word, bites, the ink module and its bill,
the deck foe (`rival.ts`), the forks' arms, the turn-20 rule: delete what served only them, code and tests. No wrapper, no switch, no old save.
An old test whose rule still stands is kept and made to pass; one whose rule is gone is deleted.

Nobody else plays this. Prove what you write on whole fights, then land it. Tests: for what a player would see go wrong, not for each function.

**Passing a card pays only here** (the owner, 2026-12-22): 4 health and 15 catch, because a card she takes can be left at home, so without the pay a pass would never be a choice. The pay is switched on in the
same build as the collection (`FallRun.home`), never before it. A middling card has to cost something to take: here that cost is the pass.

## The pieces

| File under `yard/games/pelagic/` | Lane |
|---|---|
| `mechanics/types.ts`, `mechanics/how.ts`, `mechanics/state.ts`, `mechanics/fall/index.ts`, `mechanics/fall/tuning.ts`, `content/index.ts`, `packages/core/**` outside `run/` | **lead** (tell him what you need: a line in your report, and do what you can without it) |
| `mechanics/fall/{data,state,queue,ledger,lines,floor,mana,hand,play}.ts`, `mechanics/fall/verbs/**` | **kernel** |
| `mechanics/fall/{turn,round,block,payload,foes}.ts` | **round** |
| `content/{cards,pool,keepsakes,keys,terms,statuses,kit}.ts`, `content/pool/**`, `mechanics/fall/words.ts`, `wiki/**` | **cards** |
| `mechanics/fall/{observe,ahead,counts,scales}.ts`, the text game's words for a play and an act | **told** |
| `content/{foes,fights,map}.ts`, `mechanics/fall/{run,gang,lean,button}.ts`, `packages/core/src/run/**`, `bible/**` | **run** |
| `mechanics/fall/value.ts`, `players/**` | **players** (after the first five) |
| `client/**` | nobody until the lead says so |

`mechanics/fall/index.ts` is written: the names it imports are what each file owes. The old version of any file is `git show origin/play/pelagic-b:yard/games/pelagic/<path>`.

Tests: `test/<your file>.test.ts`, by the file's owner; shared helpers in `test/helpers/` (kernel makes `test/helpers/fight.ts` first: a fight on a made-up floor, hand, deck and hunt, in one call).

## How one play runs

1. **The action.** `play { card, target, how? }`: `target` is a foe or null as before; `how` is the module's own text (`mechanics/how.ts`): young, aboard a follower, and
   the followers, cards or sources she named. In a fight, `mech { id: "fall", payload }` is an Act, an ink or the stones' colours. Core asks the module: `Mechanic.plays`
   (menu, problem, name) for a play and `Mechanic.acts` (menu, problem, name, apply) for an act. `menu` lists a few good ways of each, for the search and the text game;
   `problem` says null for every legal one, listed or not. While the stones wait for their colours, only `stones:` is legal.
2. **A card is one operation**: every face is `[{ op: "mech", id: "fall", ev: PLAY, n: 0 }]`; `cardOp.apply(es, s, PLAY, 0, { card, target, how })` pays and does the whole card.
   Core has taken the card out of the hand into `piles.resolving`. As the play finishes core asks `Mechanic.playedTo(es, s, card)` where it goes: `s.playing.to`, which any verb that moved the
   card has set (a follower that stands: `exhausted`; a trick: `discard`, the spent pile; one that comes back: `hand`; one that joined and sank to make room: `discard`).
3. **The queue** (`queue.ts`). `oneThing(es, s, () => ...)` around whatever starts something; inside, a verb changes the state at once and calls `happen(es, s, ev)` for what others may hear.
   `happen` counts it in the ledger, tells the log (`FALL_EV`, with `about.own` = who, foe, cause, was) and puts those who hear it in the queue, in order: tricks she holds, followers as they joined
   (guests with their host), keepsakes, then the piles' listeners. The queue is worked until empty; between events the dead sink. A line's `if` and its "for each" are read as the line starts.
4. **Lines** (`lines.ts`) are the texts of `pool.json`, word for word: `rule` and `upgrade_rule`. The verbs they call are a registry (`verbs/index.ts`): name to function, each of them a line or three on the
   heart of the engine (join, sink, lift, rejoin, drop, gulp, grow, vent, hit, hurt, double, strikeNow, sting, dazzle, draw, look, moveCard, gain, lay, unlay). A verb or a name missing from the registry is a fault of the pack
   (`lineFaults`), never a throw in a fight. Compiled once, kept by text; who listens to what is indexed by card key, tier and event, so an event nobody hears costs nothing.
5. **A look** inside a queue waits in `s.looks` until the queue is empty, then is asked through core's scry (with `take` where one is taken), one after another. After END TURN it is never asked: the dearest card is taken.
6. **Randomness**: core's keyed rolls (`rollFrom(run, key, ...)`), never `Math.random`; the same action on the same state gives the same state.

## Where things stand

- A follower's card and a laid source's card stand in core's `exhausted` pile; `discard` is the spent pile; a kin is a core enemy whose `hp` is its toughness left. The hunter is a core enemy, a life total.
- Growth is one stored number on the follower (and on a foe). Every static ("All followers have Shoal") is read from the floor where it is used, by `floor.ts`, and never stamped.
- A guest is in its host's `guests`, not in `followers`. `topOf` gives the creature she sees.
- A follower that joins again has a new id. Its `card` is the same.
- `ledger.used` holds how often a line happened this turn, by line and bearer: `once`, `each` and the 99.

## The round, in the order of rules.md 2

Her turn's start is `hooks.turnStart` and `hooks.afterDraw`; END TURN is `hooks.turnEnd` with the payload; the foes act through core's enemy turn.
- `turnStart`: Dazzled of the round before ends; the ledger turns; followers mend and untap and are no longer new, kin mend; Stung followers take it; arrivals; the hunter's stage, its growth in the frenzy; intents (`drawHunt`); lines `starts`; cards set aside; mana.
  Turn 1: the hunter Grows 1, nothing strikes or eats.
- The draw: two; on turn 1 six cards with two or three sources among them; never a start without a source to lay or without a card to play while her deck has one. On turn 1 the stones are chosen next, before anything else is legal.
- `turnEnd`: eaters; strikers gulp and do "when they strike"; the kin choose; the strikes land one after another in joining order (a later strike of one that strikes twice gulps before itself); lines `ends`; those told to rise go up; mana gone; the hand's limit; then the hunt's Stung take it (this is the hunt's turn beginning, and may win the fight); kin untap.
- The blocks are `block.ts` alone, for a round and for a strike made now; a kin blocks once a turn.
- Through, both ways: after what the guard's toughness takes, 1 less at the first guard, 2 less at the second, 3 less at the third and after.

## Telling

Everything that happens is told once, by the queue, with its cause. `ahead.ts` runs any action on a copy whose hidden parts are masked and gives the same events: a forecast is never worked out a second time.
`observe.ts` keeps `FallView`'s shape, which the screen draws from: a field whose rule is gone goes, new ones are added, the rest keep their names. The screen will be joined to it later by another lane.

## Working together

- Each lane has its own worktree `~/wt/<lane>` on branch `pelagic/<lane>`, cut from `pelagic/main` with this contract in it and its packages installed (`~/wt` worktrees share one repository).
- Commit small and often on your branch, and as soon as something others wait for stands, add a line to `~/coordinator/board.md`: `HH:MM lane: what stands, commit`. Read that file whenever you start a new piece. To have another lane's work: `git merge pelagic/<lane>` (local branches, no fetch). Never rebase, reset, clean or stash. The lead merges the lanes into `pelagic/main` and pushes.
- A stub throws `unbuilt(lane, what)`. When you need one that is not there yet, work on what does not need it, or put a small stand-in in your own test, never in another lane's file.
- Typecheck: `npx tsc -p games/pelagic/tsconfig.json --noEmit` from `yard/`; errors in `client/` are expected until the screen is joined and are nobody's. Tests: `npx vitest run games/pelagic/test/<file>` (one file at a time while you work; the machine has eight cores and six of you).
- The repository is public: no machine name, address, key or private path in it, and nothing about the player. No dates or maker's remarks in anything a player reads. Commit messages plain, no Co-Authored-By line.
