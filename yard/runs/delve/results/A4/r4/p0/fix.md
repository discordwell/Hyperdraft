# A4 r4 p0, fix: the scenes between acts

This round was opened on one gate, `content.act-seams`, which fails on both seams between acts. I left the seams as
the owner asked: block world plays no scene between acts. One ask is filed to the harness. I tried core's new rule
for opening an act on its map, measured what it costs the map, and took it back. No file in the lane changed. Every
other gate the round reads passes at the lane's head, `5286d0010`.

No card, keepsake, foe or place was added, renamed or dropped, so the art handoff is not written again. No owner's
number moved, so `run/changes.tsv` has no row. No source file shrank. Nothing is committed: the stage's end commits.

## The seams

### What the check reads

`content.act-seams` reads the content. It wants one of three things at each seam: the ending act's closing
(`ActDef.closing`), the next act's opening (`ActDef.opening`), or a map scene on the next act's first row. Block world
declares none of them.

Core plays a seam's scene only as pictures in the log (`packages/core/src/run/days.ts` `endDay`: `actEnded`,
`actStarted`). The page draws them. Delve's client draws nothing over a page (`yard/games/delve/client/views.tsx`,
`over: () => null`). If I wrote a closing and an opening into the content, the content would declare scenes that no
page shows.

### Why the scenes stay out

- The owner had Codex take block world's story interruptions out: the intro, the row scenes, the seam scenes and the
  ending (`6664a59af`; BRIEF 5.41; `yard/notes/combo.md`, "Story pages: out, as you told Codex"). That is his latest
  word on this game.
- LN370 says the same: do not put the pages back to pass these checks until a row says whether that holds.
- `yard/games/delve/test/map.test.ts`, "advances acts and ends the run without cutscenes", holds his ask, and it passes.
- His earlier rows ask every game for a scene at each seam (B5.14-seam-shown, B5.14-seams). No row records his later
  ask for block world, and the ledger has no way to set an every-game row aside for one game.

So the question is the owner's, and it has been since round 1: ask `A4-seam-scenes`, with its plain question, "Do you
want those scenes back, or should the run go straight on into the next act?"

### The ask filed

`A4-story-row` (harness): a way for a `game:<id>` kept row, filed through intake, to set named every-game rows aside for
that game. The four checks that read block world's story would read it: `content.act-seams`, `screen.intro-read`,
`screen.intro-pictured` and `screen.scene-shown`. The join planned this ask (`yard/notes/combo-plan.md`, step 6), and it
was never filed. If the owner wants the scenes back, the ask closes with nothing built.

### What each answer costs

- **Scenes back.** Acts 1 and 2 get a closing and acts 2 and 3 an opening, from the bible's `a1.close`, `a2.open`,
  `a2.close` and `a3.open`. That is the shape `content/acts.ts` `SEAMS` had before `6664a59af`. The client draws them
  again over the page with the shell's `ScenePanel` (`views.tsx` `Played` before `6664a59af`). Each picture is built
  from the voxel models (LN491). The map test's case is turned round. The bible's seam also puts the house before each
  act's first fight, which is what `story.seams` asks.
- **Straight on.** The owner's row is filed through intake, and the harness builds `A4-story-row`. The check then reads
  block world as set aside, and `story.seams` with it.

### The fight after a boss: tried and taken back

`story.seams` (advisory) also lists the fight that opens Acts 2 and 3 as a forced fight after a boss (B5.14-seams: "no
forced fight follows a boss"). The trunk merged at this round's start brought a core rule for it: `MapRules.opens`
"fork" (built for Only Skating on 2026-12-20). A later act then opens on its map, with each of its cold opens a stop of
the first row, and the first fight starts when the player picks one. No story page comes with it.

I tried it in block world: one line in `content/map.ts`, the reward's line at an act's end, and two tests. The run
lands on Act 2's and Act 3's map with three ways on, as meant. Then I measured the maps on 300 seeds:

| | without the rule | with it |
|---|---|---|
| Run pages with three ways on (`test/map.test.ts` holds over 0.7, LN46) | 0.763 | 0.606 |
| Two-way pages in Acts 2 and 3 | 223, 222 | 479, 457 |
| Pages whose ways are all one kind, the act's opening page counted | 0.007 | 0.174 |

Each of the three first stops leads to one or two stops of the next row, so the choice after the first fight narrows.
The act's opening page shows three stops that all read "Fight", with the same pay and no name, because the cold opens'
kind is not named. That is a choice of the same (WORDS rule 8). The rule trades the owner's "pick from one of the
three" (LN46) for the forced-fight half of B5.14-seams, and the heal between acts already meets the other half. So I
took it back. The tree is as it was. The trial's diff and the probe are in this seat's scratch folder.

If the owner wants the next act to open on its map, the rule needs two more things: the cold opens' kind named
(`named: true`), so the three stops differ, and a look at the first two rows' paths, where the three-way pages are lost.

## The gate at the head

I ran the data-level gates again at `5286d0010`. That head holds round 3, its gate, and the session's ADDENDUM-13 merge
(Wren's health tag, the log's order, Tansy's page).

| Check | Result |
|---|---|
| `content.act-seams` (gate) | fails, 2 of 2 seams with no scene |
| `engine.player-text-words` (gate) | passes, 849 |
| `story.no-text-says-no-effect` (gate) | passes, 1,684 |
| `content.owner-numbers` (gate) | passes |
| `story.pieces-read-as-intended` (gate) | passes, 121 |
| `story.spine-must` (gate) | passes, 17 |
| `story.dates-agree` (gate) | passes |

The gates read by play (`fights.every-fight-ends`, `fights.boss-acts`, `fights.harder-pays`, `content.board-ways`,
`content.map-made`) passed at round 3's gate. No rule, number or content changed since, so I did not play them again.

## The judges, row by row

All read at `5286d0010`. The tests named passed there: 14 game test files with 225 tests, and 5 client test files with
161 tests.

- **LN319, LN325**: hold. Every event's choice costs something or is a gamble, and Walk on stands beside them
  (`test/events.test.ts`). A keeper's thing is given as its fight closes, behind that fight.
- **LN439**: holds. An offer's card and an event's card come at the act's tier, half of them one tier below
  (`test/late-offers.test.ts`).
- **LN442, LN444, LN468**: hold. There is one count, `lightsLit`. Light the Room leaves a light that counts, and Lamp
  Niche's walls count in it (`test/pool/lamplight.test.ts`, `test/pool/lights-lit.test.ts`,
  `client/test/lights-lit.test.tsx`).
- **LN445, LN449**: hold. No string a player reads says "worked" (`client/test/tips.test.tsx`).
- **LN464**: holds. No offer reads the deck (`test/pool/offers-untied.test.ts`). The first morning's Drive Home is the
  owner's to change (ask `A4-first-morning`).
- **LN465**: holds. Wedge, Scoring Iron and Spalling Hammer are commons that put Cracks on a foe, and two of them hit it
  too (`test/pool/quarry.test.ts`).
- **LN466**: holds. A later arrival gets what every foe gets as the fight opens (`test/late-arrival.test.ts`).
- **LN467**: three bridges stand (Waymark, Lamp Niche, Wedge Cairn). Round 3 measured a two-road deck still worse than
  a one-road deck. That is open, for A6.
- **LN469**: holds. Events are drawn at random from a pool of 11. Each has two choices and Walk on, and no choice hands
  over a card for nothing (`test/events.test.ts`, `client/test/between.test.tsx`).
- **LN470**: holds. No counter shows anywhere, and each item shows as it is gained (`test/kit.test.ts`).
- **LN538**: holds. Tansy shows five cards drawn as a fight's, one at half price, two of her own that no fight offers,
  and three keepsakes. A fight's reward shows three cards (`content/index.ts` `economy`; `test/pool/trader.test.ts`).
- **LN540**: holds. A fight pays 10 to 20 gold, a harder fight 25 to 35, a boss 95 to 105, rolled as it closes. The map
  says the harder way's range (`test/map.test.ts`).
- **LN541**: holds. The prices stand in Slay the Spire's proportions: cards 50, 75 and 150, keepsakes 150, 250 and 300,
  removal 75, rising by 25.

## Decisions made in the owner's place

1. **Block world's seams stay without a scene.** The alternative was to put the closings and openings back, either as
   pages over the map as before `6664a59af`, or drawn on the boss's reward and the next act's first page so that
   nothing breaks in. Evidence: his ask through Codex, LN370, and the map test. To overrule: answer `A4-seam-scenes`
   "bring them back". The section "What each answer costs" lists the work.
2. **Acts 2 and 3 still open on their first fight, not on their map.** The alternative was core's `opens: "fork"`,
   tried this round. Evidence: the table in "The fight after a boss". Three-way pages fall from 0.763 to 0.606, and the
   act's opening page offers three alike stops. To overrule: add `opens: "fork"` to `content/map.ts` `MAP`, name the
   `open` kind's fights, and move `test/map.test.ts`'s first-row and three-way cases with it.

## Measures

- Data-level gates: the table above. Verdicts are in the game's scratch, `checks/delve/verdicts/`.
- Game tests: 14 files, 225 passed (`offers-untied`, `quarry`, `late-arrival`, `events`, `kit`, `late-offers`,
  `lamplight`, `lights-lit`, `pool/rules`, `pool/trader`, `reminder-words`, `words`, `story`, `map`).
- Client tests: 5 files, 161 passed (`words`, `rendered`, `tips`, `lights-lit`, `between`).
- Typecheck of `games/delve`: clean.

## Open, worst first

1. `content.act-seams` (gate) fails on both seams. Block world plays no scene between acts, as the owner asked through
   Codex. It waits on his answer (ask `A4-seam-scenes`) and on the harness (ask `A4-story-row`). `story.seams`
   (advisory) has the same cause: no closing, no opening and no safe place before the fights that open Acts 2 and 3.
2. The bridges do not bring a two-road deck level with a one-road deck (LN467, LN479). The Cairn and walls decks are
   strong and one-dimensional (LN136). For A6.
3. `content.core-share` (band): no keepsake acts on the Cairns or on light. The Cairns' payers are unread, because the
   share probe holds no Cairn (A6's, LN421).
4. `content.counts-explained` (band): `noise.toward` shows nothing it does in play (A6's, LN463).
5. `client/turn.tsx` `scalesOf` runs a Work of its own, so a thing standing from an earlier Work shows its hits on no
   face (ask `A4-preview`, harness).
6. The run policy has no weight for Spalling Hammer, Wedge Cairn, Scoring Iron, Drill the Line or Freeze and Thaw, and
   Lamp Niche's weight is from its old form. Mother Lode does nothing without Burst the Vein and is offered without it.
   The events' prices and odds are drafts. For A6.
7. Keld's Good Stone and Keld's Tongs are not in the pool (ask `A3-bench-keepsakes`, harness).
8. The first morning offers the Cairn road's Drive Home, never a Cairn. Whether it should offer a Cairn is the owner's
   question (ask `A4-first-morning`).
9. `words.cold-read-list` (advisory) examined nothing: the gate could not make the frame facts, since this machine lacks
   the browser the repository's Playwright wants (ask `A4-machine-browser`). The art handoff's since file needs ask
   `A4-handoff-since`.

## Left

- No whole-game loop, whole runs, graphics loop or play-level gate was run this round: nothing in the lane changed.
- The event page names the card a choice makes ("a Cairn"), but not the tier it will come at.
