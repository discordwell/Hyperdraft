# T4 r1 p0 unit-8-pack: the probe pack, Act 1, the map and the whole game

Lane `yard-trunk-lanes/only-skating/gameplay`. Every path below is under `yard/games/only-skating/`. Nothing is
committed. My scratch is `yard-trunk-lanes/only-skating/scratch/T4/r1/p0/unit-8-pack`.

## Blocker for the integrator, first

`content/keys.ts` `fight(k)` returns `caseId(k)` with the story's keys, which hold hyphens (`a1-knees`). A case id
takes lowercase letters, digits and underscores only, so `fight()` throws for every fight. The pack cannot load, and
`pnpm yard check --stage T4` stops at loading it. The fix is one line in that contract file:

```ts
return caseId(k.replace(/-/g, "_"));
```

Every file of mine calls `fight(k)`. I ran everything below through a patched copy of `keys.ts` in my scratch (a
vitest plugin and a node module hook, `vitest.config.ts` and `redirect.mjs` there), never editing the contract.

## What I built

| Path | What it is |
|---|---|
| `content/index.ts` | The pack `only-skating-probe`. Cards: `CARD_DEFS`, the debt's `SIGN_HERE_DEF` (rarity special, for the Oathless's fight only) and the junk card *Pebble*. Parts from `parts.ts`. Foes, fights and leads from the three acts. Economy at the simulation's numbers. Tuning with `mech: { line: LINE_TUNING, debt: DEBT_TUNING }` in full. Statuses: Rattled, Slowed, Ridden (`closing`), the line's strongbox and the debt's Dues. The words. The map, the opening pick, `oneWay: "on"`, `narration: "marked"`. Rules `{ ...rules, mechanics: { defining: line, risk: debt } }`. No `scaffold` export and no `scaffold_` key. |
| `content/parts.ts` | The twelve parts as relics with empty passives, `says` from `partWords`. |
| `content/act1.ts` | Act 1's eleven foes and the Bailiff at `sim7.py`'s numbers, each party's act from 4.1. Its 18 fights with spot (`mech.line.spot`) and marks (party, spot). Leads and the act. The foe and case helpers (`foeDefOf`, `caseDefOf`, `marksOf`, `boardLead`). |
| `content/map.ts` | The zine's page as `MapRules`: nine rows of stops, home and rows 6 and 10 as scenes, Rests before the boss, the six follow-ups. |
| `test/pack.test.ts` | The pack's shape, and six whole runs typed in the text game on both difficulties. |
| `test/game.test.ts` | Tier 0 on the 44 fights; greedy and t2 finish each fight; `mechanic.contract` clean, with two L62 breaks; promise 20 and promise 24 with their breaks; the Wrights' seize (LN154) with its break. |
| `test/example.test.ts` | Section 9's fight, turn by turn: promises 3, 4, 8, 10 and 12. |
| `test/plan.test.ts` | The plan's counts and modules equal the pack's; break: one card more. |
| `test/promises.test.ts` | Every promise 1 to 30 is named by a running test's title. |
| `test/map.test.ts` | The page on 40 dev seeds and each act as `content.map-made` reads it; the rows, spacing, hard fights, pieces, follow-ups and scenes; breaks for `content.map-made` and `content.board-ways`. |
| `test/game.soak.test.ts` | Promise 22 on the pack's own foes (eight driven states); no fight left at the turn cap; break: a foe that undoes her every turn. |

### The page

The story's rows 1, 2 to 5, 7 to 9 and 11 are the map's rows 0 to 8; the boss stands after them. Row 0 is one stop
every road starts from (`first`, dealt from the act's first fights, the run's own first). Row 8 is Rests. The kinds
are Fight and Hard fight (named, dealt as the map is made, so the party and spot marks show before a stop is chosen),
Stash (a prize of two parts), Rest (rest or fix), Shop, and `again`. Hard fights stand from the story's row 5, one to
three an act, each reached by two roads or more. Read over 500 seeds and three acts: no fault, every kind on every
run, about six fights on a road before the boss.

## Tests and the gate

With the patched `keys.ts`:

- My tests: map 23, plan 3, promises 4, pack 9, example 9 and soak 10 pass. game.test has 14 tests: 12 pass and the
  two Tier 0 tests fail (below). The soak file takes about 65 s.
- The game's whole fast suite: 413 pass and 4 fail. Two of the failures are my Tier 0 tests. The other two are
  line-ride's, in progress.
- `pnpm yard check --stage T4 --game only-skating` (run under the node hook): all ten checks pass. The gates are
  board-ways, map-made, promise-examples, mechanic.contract, scales and scales-said; the band is card-words.
- `npx tsc -p games/only-skating` is clean.

As the lane stands, without the fix, the gate fails at loading the pack.

## Defects

1. **Fixed, mine: a Wright stripped her deck.** The Wright seized a trick every third act, as T3 played it. In a typed
   Hard run (seed 4) the Wrights held all seven of her tricks, and The Wrights' Shrine ran to turn 4,967 with nothing
   to land (LN154). Each Wright now seizes once, in its opener, and hits for 5 in its place after that. The
   regression test is in game.test. Its break, the old Wright, holds more than two tricks.
2. **Found, not mine: the screen's Incoming is a ride's.** line-turn's `none` is `ride` for a line that may ride, so
   core's Incoming adds Ridden's 2 to every hit. A landing that fells no foe then takes less than Incoming showed.
   Example: The Walking Cathedral on dev seed 1000003 showed 9, and the Stained Glass hit for 7. Tier 0 throws on it
   in 62 of the 88 fights the random and greedy players play on one seed. I filed ask **T4-incoming-payload**:
   harness Tier 0 should hold a payload to its own plan. Either that ask or a change of line-turn's `none` closes it.
   Until then game.test's two Tier 0 tests fail, and the soak file plays with `step` alone.
3. **Fixed on a check's word:** the Pay Wagon's load now comes after its hit, as `mechanic.contract` asked through the
   line's check.

## Contract changes I need (the integrator's)

- `keys.ts` `fight()`: replace hyphens with underscores (above).
- `keys.ts` `STOP_KINDS`: add `again`. The map's kinds are typed `StopKey | "again"` in `map.ts` (`MapKind`), so
  nothing breaks without it.
- `keys.ts` `STATUS`: line-foes asks for `strongbox`, and the debt has `dues`. The pack states both from the modules'
  own `STRONGBOX_STATUS` and `DUES_STATUS`.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The six follow-ups stand on a kind of their own, `again`, worded Fight and dealt as it is entered from the act's follow-ups and plain pieces. Fight and Hard fight are dealt as the map is made. | `fight` dealt as it is entered, with the follow-ups in its pool | Core faults a follow-up dealt as the map is made (`mapFaults`), and a stop shows its case's marks only once the case is known (`mapView`). Without `again`, no plain fight would show its party and spot before it is chosen (story 6.1; LN361). Ask T4-follow-marks. | Drop `again` from `map.ts` and give `fight` `dealt: "entered"` and `[...AGAIN, ...PLAIN]` |
| Each Wright seizes once a fight | A seize every third act (`sim7.py`) | The soft-lock in Defect 1 | Put Seize back in its cycle and cap held tricks per Wright in `line/foes.ts` `seize` |
| The Pay Wagon's rounds are written out, each cannon with its own number (10, then 2 more a round for eight rounds; past that the ninth repeats), and a trait says so | A hit-raising status on all its hits | 4.1: "a cannon of 10 that is 2 more each round"; promise 30: an intent shows its number. The acts unit grew the Cook the same way. | `act1.ts` `WAGON_ROUNDS`, `cannon()` |
| A boss of Acts 1 and 2 pays a part as it closes (`onClose` reward, a part at random) | Boss-rarity parts | Core pays a boss part only from rarity "boss", and the pack has none. Mechanic synthesis 6: a part stands behind a boss. The acts unit did the same for the Cook. | Give parts rarity "boss" and drop the `onClose` |
| Words: `beat: "land on"`, `pass: "win"`, `passed: "won"` | "land" and "landed" as the fight's own win word | "Land" is the end-turn choice already; "the fight is landed" gives one word two jobs. The goal line reads "Land on the 2 standing to win the fight." | `index.ts` `words` |
| Economy at `sim7.py`'s: 70 health; 15, 30 and 60 coin; no heal after a fight; a Rest heals three tenths; three quarters of what is missing between acts; card odds 60/30/10, at a hard fight 45/30/25; the cart sells five cards and two parts | The scaffold's | The architect: the rest from the scaffold and the simulation | `index.ts` `economy` |
| The opening pick at the stash: Shrine Nose or Slate Grip Tape | Two others, or drawn by seed | Two plain parts that suit any deck; section 9 plays the tape | `index.ts` `firstChoice` |
| Slowed hits a quarter less (`shakenBps` 7500), and Rattled takes half again (`exposedBps` 15000) | Core's defaults (a third less) | 3 and 13.4 | `index.ts` `tuning` |
| Section 9's example asserts the built numbers. The Bailiff, in at her first turn, sits out the wagon's first act (core rule 54). The strongbox raises every wagon hit. She ends on 53, where the page reads 48. | Planting the page's numbers | The engine's rules are what play | `example.test.ts`, header |
| The Levy's "1 harder for each trooper standing" counts troopers alone (core `enemiesNamed`) | Every Levy foe | Core counts one kind of foe | `act1.ts` `perStanding` |

## Names (LN358)

I searched 22 new names with `names.py` into my scratch (`research/names/searched.json` there), because the game's
research folder is not my path. Every source answered for every name, except MusicBrainz for one. No name is another
game's character, faction or setting, so I kept every name as proposed.

| Found in no source | Found as a plain word or phrase only |
|---|---|
| Unbending Sentry, Unbending Captain, Provost's Man, Bless the Wheels, Grab at the Wheels, Load the Strongbox, Organ Blast, Door Shields, Call a Trooper, Sister of the Stair (MusicBrainz did not answer) | Pebble (the word, and a small video game named Pebble), Gun Crew (a painting's title), Call the Watch (a 1944 book), Plate Wall, Armour Plates, Great Hammer, Turning Round, Rope Off, Rifle Butt (song titles), Hand Bell, Shakedown, Stained Glass (common words) |

The plain words (Trooper, Sergeant, Wright, Attendant, Bailiff, Bayonet, Whistle, Pistol, Penance, Seize, Censer,
Polish, Broom, Hammer, Cannon, Hook, Fall In, Rattled, Slowed, Ridden) were not searched. `research.names-list` reads
the whole pack (2,658 words) and passes.

## Late notes

`late-notes.md` held 50 rows, LN257 to LN361, at my last read. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's: the sixth game exists. |
| LN258 | taken | The pack is skating: tricks in a line, a landing ("land on the 2 standing to win the fight"), Scuff. |
| LN259 | taken | The Levy's hits take coin (`loot`, act1.ts), and the Pay Wagon loads her coin into its strongbox. |
| LN260 | taken | The pack holds the Greedyguts' grab and bite and the Cook (the acts unit's act2.ts). Promise 22's soak plays the grab and the bite every turn. |
| LN261 | taken | The Attendants' polish and rope are in Act 1 (act1.ts). The lord's heave and sand are played every turn in the soak. |
| LN262 | taken | The stash's opening pick has the gods' offer beside it (the debt's `hub`), and the Bailiff comes when a debt lands (act1.ts). |
| LN263 | taken | Section 9's example lands a 720 that lets her debt go (example.test, promise 12). |
| LN264 | taken | The example holds the gods' line, read from the story's `gods/let-off`, said once at the let-off. |
| LN265 | not mine | The owner's verdict on Games Workshop. |
| LN266 | taken | No name, figure or text of that setting. Foes are named in the story's words or plainly. `research.names-list` passes (2,658 examined), and my new names were searched. |
| LN267 | not mine | T6's and T7's finish. |
| LN268 | taken | No copyright notice anywhere in the pack. |
| LN269 | taken | Each foe is named by its party's trope in the story's words (Trooper, Sister of the Stair, Wright, Attendant, Unbending Sentry). |
| LN270 | taken | No collector bears the setting's name. The pack's lord is the acts unit's (key `lord`). |
| LN271 | not mine | T6's style candidate. |
| LN272 | not mine | T6's style candidate. |
| LN273 | taken | All fifteen parties fight in the pack's three acts. Act 1's seven have their acts from 4.1. |
| LN274 | taken | Keys are by role, and the names are the game's own. |
| LN281 | not mine | T6's picture. The names Unbending Sentry and Unbending Captain carry no design cue. |
| LN282 | not mine | T7's story mends. The Cook's name comes from the story's cast (acts unit), for T7 to rename. |
| LN283 | not mine | A4's: Act 2 and 3's story faults. |
| LN314 | not mine | T7's style faults. |
| LN315 | not mine | The forks unit's measures. The pack gives them whole three-act runs. |
| LN316 | taken | The pack's part: the stash's pick with the gods' offer beside it; Act 1's party table as 4.1 has it; no Act 1 hit grows unseen (the wagon's cannon shows its number each round, with a trait). Gifts shown two at a time are debt-hub's. Cans wait on T3-cans. |
| LN317 | not mine | debt-hub's: any number of gifts taken. |
| LN318 | not mine | The `unasked` arm of `debt.offer` (architect and debt-hub). The pack states the tuning in full, so an arm reaches it. |
| LN319 | not mine | Fork `offer` (forks unit). |
| LN320 | not mine | Fork `offer` (forks unit). |
| LN321 | not mine | debt-hub's: the offer stays a choice. |
| LN322 | not mine | debt-hub's and the forks unit's: the refusing share. |
| LN323 | not mine | debt-hub's (promise 29). |
| LN326 | not mine | debt-hub's: Walk on. |
| LN324 | not mine | Fork `offer`'s direction (forks unit). |
| LN325 | taken | Parts are reached behind a hard fight (one of two, `eliteRelicOffer` 2) or a boss (`onClose`), one of two at a Stash (`prize`, relics 2) and at the opening pick, or for coin at the Shop. |
| LN327 | taken | The same, on the page: hard fights stand beside plain ones (`content.board-ways`), and a Stash shows two. |
| LN329 | not mine | T7's 3D stage. |
| LN331 | not mine | T7's beats. |
| LN343 | not mine | T7's 2D stage. |
| LN344 | not mine | debt-fight's `afterDraw`. The example shows Speed's fourth energy on turns 5, 7 and 8. |
| LN345 | not mine | debt-hub's weighing and promise 29. |
| LN346 | not mine | T5's measure. The pack states `line.bellMetal`. |
| LN347 | not mine | T5's. |
| LN348 | not mine | T5's. |
| LN349 | not mine | T5's. |
| LN350 | not mine | T5's. |
| LN351 | not mine | T5's. |
| LN352 | not mine | T5's. |
| LN353 | not mine | T5's. |
| LN358 | taken | My 22 new names were searched with `names.py` (above). |
| LN361 | taken | Each case's marks are its party and spot (`act1.ts` `marksOf`; the acts unit's the same). Fight and Hard fight stops are dealt as the map is made, so the marks show before a stop is chosen. A follow-up's cannot show (ask T4-follow-marks). |

## Done

- Replaced the scaffold's pack with the probe pack: parts, Act 1 with the Bailiff, the map, the statuses, the words,
  the economy and the tunings in full.
- Seven test files for my unit. Every promise is named by a test, and the plan's counts equal the pack's.
- Section 9's fight passes as a scripted example.
- Fixed one soft-lock of my content (the Wrights).
- Filed two asks to the harness: T4-incoming-payload and T4-follow-marks.

## Open, worst first

1. `keys.ts` `fight()` makes invalid case ids. The pack does not load until the integrator fixes it (above).
2. Tier 0's Incoming check fails on landings. game.test's two Tier 0 tests fail until ask T4-incoming-payload or a
   change of line-turn's `none` closes it.
3. A follow-up's stop shows no party or spot until it is reached (ask T4-follow-marks).
4. Section 9 as built ends on 53 health where the page reads 48. This is not a defect; the docs unit may note it on
   the page.
