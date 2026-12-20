# A3 r1 p1: P-show, the Show's cards and words

Seat `author-4-p-show`, stage A3 (the pool) of `beast`, round 1, part 1, shape `author`, part P-show of the contract
(`run/results/A3/r1/p1/contract.md`). Lane: the gameplay lane of beast (branch `yard/beast/A3`, head `be1a998f6`),
uncommitted for the stage's end. Notes: `run/notes/A3-r1p1-author-4-p-show.md`.

## 1. What was done

- **The cards** (`yard/games/beast/mechanics/cage/pool/show.ts`): the nineteen of synthesis 5.4 at the skeleton's
  shape, with the synthesis's draft numbers and its fixer's amendments (F1: On Camera's number, Premiere Night not used
  up; F2: the floors). Eight are new: Shout-Out, Thumbnail Face, Like and Subscribe, Going Live, Live Stream, The Front
  Row, Superfan and Premiere Night. Seven of the probe's take their new faces: Wait For It (Hype 3, Block 5), Cool Down
  (a floor of Block 5), Reaction Shot (a floor of Hype 2), Go Viral (not used up, Loud 4, B1), The Crowd Goes Wild
  (Hype 2 and wild 2), The Big Reveal (a floor of Fright 4 on what is loose), Megaphone (draws a card). Turn It Up is a
  reader now, as the skeleton says.
- **The words** (`yard/games/beast/mechanics/cage/ops/show.ts`): the family's seven words, each with its act, its
  words, its worth in one play and what it grows with, its fight state, its lines and its value at a search's leaf.
  - **On Camera** (`onCamera n` on its thing, `onCameraLoose n` on every loose thing): each adds n On Camera to a
    thing. The first time a card's Fright or Loud reaches a thing On Camera, that card gives 1 Hype for each On Camera
    on it, at once, so a reader later in the same card reads it. It pays once a card, only for a card's Fright, and
    ends when a door shuts the thing in. Thumbnail Face's own Loud reaches its thing after it is On Camera, so it pays 1.
  - **`stream n`** (Live Stream, a power): at each turn's start, n Hype for each On Camera on a loose thing (F1).
  - **`hypeByNoise n`** (Going Live): Hype equal to n% of the big noise this turn, rounded down.
  - **`hypeBlock n`** (The Front Row, a power; B10): at each turn's start all the Hype is spent for n Block each. It
    spends before Live Stream pays, so the Hype banked last turn turns to Block and the stream's Hype is his to use.
  - **`hypeLoud n`** (Superfan, a power): each card that gives Hype is Loud n more for each Hype it gives. "Gives" is
    what its own operations raised his Hype by when its Loud step begins.
  - **`premiere n`** (Premiere Night, aimed): all the Hype spent, n Fright on its thing for each Hype spent.
  - Every power adds per copy (F4): two Live Streams pay twice, two Front Rows give twice the Block and spend the Hype
    once, two Superfans lift twice.
  - A card's bookkeeping (what it paid for, whether it frightened, the Hype it began with) is set back at its end and
    at each turn's start, so a card that does nothing leaves the state as it found it (`spentForNothing`). Points that
    every card meets only read the state; the state is made at the fight's `init`.
- **On Camera's count** (`counts()`, id `onCamera`, on each thing, mechanic "the show"): the fixer's sentence, "Thumbnail
  Face put it on camera. Every card that reaches it gives me Hype, one for each."; claims raised by a card, moves Hype
  and hurts as a card is played. Exported for the page: `onCameraOf(state, uid)` and the rule's words `ON_CAMERA_RULE`.
- **Running Commentary** (boss trophy, `trophies.commentary`): a card that gave Hype and frightened a thing draws a card
  after it; its price, each card that gives Hype is Loud 2 more. Its words come from its numbers (`COMMENTARY`): "Each
  card that gives Hype and frightens a thing draws you a card after it. Price: each card that gives Hype is Loud 2
  more." Each lift is told where it lands ("Superfan: this card is Loud 5 more.").
- **Tests** (`yard/games/beast/test/pool/show.test.ts`, 50, all pass). The contract's checks first (shape, each word
  played and said, the trophy's rule and words, the spike), then each word played on a fake room at both faces:
  F1's two Thumbnail Faces giving Hype 2 for one card; once a card; the Hype read by a reader later in the same card;
  no pay for Fright with no card; a door ending On Camera; Live Stream on loose things only and its copies; Going Live's
  half; The Front Row's copies, its order before Live Stream, Confetti Cannon's half; Superfan's lift, its copies and
  On Camera's Hype in it; Premiere Night at both faces, not used up, with no Hype, under Confetti; Running Commentary's
  draw and price, and no draw where its noise reaches nothing; the bookkeeping left as found; the count's read and set;
  each new card's words; every Show card within `cards.words` at both faces; worth; and through the engine: Thumbnail
  Face then Surprise! on one thing, The Front Row's Block lasting the next turn, Running Commentary's draw.
- **Fired in play** (probes in the seat's scratch, `fire.ts`, `fire-t2.ts`; the starter less a Surprise! and eight
  Show cards, the pack's Act 1 fights on Hard). The greedy player, 40 fights: every Show card played; On Camera put on
  32 times and paid 126; Live Stream paid 5 turns, The Front Row 9, Superfan lifted 14 cards. With Running Commentary:
  111 cards lifted, 153 cards drawn, 35 fights won of 40 against 28 without. The turn search (the t2 bot), 38 fights,
  all won: every Show card played at least once; On Camera 10 and 38, Live Stream 2, The Front Row 5, Superfan 14.
  Going Live was played in 1 of the 8 fights it was in hand: it reads the big noise, which a Show deck makes little of.
- **Checks in the lane** (verdicts in the seat's scratch): `mechanic.contract`, `engine.text-from-data`,
  `engine.player-text-words`, `content.owner-numbers`, `engine.promise-examples`, `research.names-list` pass.
  `mechanic.scales-said` fails three Show cards on the plan's words (open item 2). `content.card-words` fails only Bury
  the Tape. `page.look-alike` and `content.counts-explained` throw on Empty the Warehouse (P-giveaway's: "removeFromHand:
  card N is still resolving"). `tsc -p games/beast/tsconfig.json` is clean on this part's files.
- **Art handoff** written again in the lane (`pnpm art:handoff --game beast --since` the trunk's handoff). This part's
  change list: added `card.beast_shout_out`, `card.beast_thumbnail`, `card.beast_like_sub`, `card.beast_going_live`,
  `card.beast_live_stream`, `card.beast_front_row`, `card.beast_superfan`, `card.beast_premiere`, and
  `relic.beast_commentary` (its relic is P-trophies'). Each card has an ask to graphics (`A3-card-shout-out`,
  `A3-card-thumbnail`, `A3-card-like-sub`, `A3-card-going-live`, `A3-card-live-stream`, `A3-card-front-row`,
  `A3-card-superfan`, `A3-card-premiere`), with On Camera's chip (`A3-on-camera-count`) and the lifted Loud on a hand
  card's face (`A3-loud-lift`).

## 2. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| On Camera pays as the card's Fright reaches the thing, once a card, so a reader later in the card reads it | pay after the card's Loud step | "Every card that reaches it gives me Hype" (F1's sentence); it lets The Unboxing's floor feed its reader | pay at `played` in ops/show.ts |
| Only a card's Fright pays On Camera (a port made for a card) | any Fright, a turn's or a trophy's included | the words: "each card whose Fright or Loud reaches it" | drop the `port.card()` test in `frightened` |
| On Camera stays on a thing in the cage until a door shuts it in; Live Stream counts loose things only | end it as the thing runs in | synthesis 7 ("Ends: caged"); F1 ("for each On Camera on a loose thing"); the decision "keep it loose, or shut it in" | prune at `ran` in ops/show.ts |
| "The Hype a card gives" is what its own operations raised Hype by when its Loud step begins (Superfan, Commentary's price); Commentary's draw reads the whole card | count only the card's printed `hype` | the Loud must be fixed before its noise lands; On Camera's Hype from the card's scare counts, as the words say "gives Hype" | change `beforeLoud` in ops/show.ts |
| The Front Row spends before Live Stream pays at a turn's start | the stream's Hype spent as Block the same turn | the two then ask different things of the turn: bank for Block, or spend this turn | swap the two in `turnStart` |
| The Front Row is 1 Block for each Hype spent, its n; On Camera, Live Stream and Superfan each n 1 | other numbers | B10 "Block of all your Hype"; F1 "each add 1"; draft numbers, tuning comes down from strong | the numbers in pool/show.ts |
| Running Commentary draws once a card, not once a thing frightened | a card for each thing | "draw a card after it" | `COMMENTARY.draw` and `played` |
| Kept the skeleton's word order on Superfan, The Crowd Goes Wild and The Front Row's better face (Hype first), and reported it (open item 1) | put the power's word first now | the contract: a part that finds a shape wrong says so, and the integrator changes it | the integrator reorders in the skeleton and pool/show.ts |
| Going Live and Live Stream say their counts in words the plan does not hold yet (open item 2) | bend the words to the plan's phrases | "half the big noise this turn" and "for each On Camera on a loose thing" are true and short; the contract: "a part that words its reader otherwise says so" | the integrator moves the words in bible/plan.ts, or the words change in ops/show.ts |

## 3. Open, worst first

1. **Superfan and The Crowd Goes Wild open "Gain # Hype." and are used up, as the Hype cards that stay do.** The
   skeleton puts their Hype before their power (and The Front Row's better face). `page.look-alike`'s reader lists 13
   Show pairs, and P-rules' `test/words.test.ts` fails its two openings tests on The Crowd Goes Wild. The mend: in
   `content/pool/skeleton.ts`, the power's word first on those three faces (`wild, hype`; `hypeLoud, hype`; better
   `hypeBlock, hype`), as `cageCardText` says a power's rule leads its face; then the same order in pool/show.ts.
   Play does not change (the power is down before the card's Loud step either way).
2. **`mechanic.scales-said` fails Going Live, Live Stream and Superfan on the plan's words** (`bible/plan.ts`
   `SCALES_SAID`, the integrator's):
   - "the big noise this turn": add `\b(?:half|a third of|a quarter of|three quarters of|twice) the big noise this turn\b`
     beside `for each point of big noise` (Going Live; P-volume's Ringing Ears needs it too);
   - "On Camera things": "for each On Camera on a loose thing" (F1: Live Stream reads the stacks on loose things);
   - "your Hype": `\bfor each Hype\b(?! it gives)`, so Superfan's "for each Hype it gives" ("Hype a card gives") is not
     read as "your Hype".
3. **On Camera's chip is not on the fight page yet.** P-rules draws the new marks' chips in the view (`words.ts`
   `cageObserve`, from `onCameraOf`); graphics draws it (ask `A3-on-camera-count`).
4. **P-rules' tests that hold the probe's Show faces fail on the pool's faces**: `test/cards.test.ts` (Go Viral, The
   Crowd Goes Wild, Reaction Shot, The Big Reveal, Cool Down, Confetti Cannon on The Big Reveal), `test/refused.test.ts`
   (three on Go Viral, no longer used up: B1), `test/value.test.ts` (Go Viral held at Loud 4), `test/probes-r5.test.ts`
   F7 (Cool Down's floor). Each reads a probe number the synthesis changed.
5. **The Hype count's claims** (`mechanic/cage/counts.ts`, P-rules'): Live Stream raises Hype and The Front Row lowers it
   as a turn starts, and its sentence says "It never falls by itself". `content.counts-explained` reads it once the
   check runs (it throws on Empty the Warehouse today).
6. **`value.ts` `hypeRate`** reads the probe's Hype readers only: a deck whose only readers are Premiere Night or The
   Front Row values Hype at nothing at a search's leaf, and under The Front Row the leaf counts held Hype as reader fuel
   and as next turn's Block both. The mend: `hypeRate` reads a family's readers (a member or point the integrator adds),
   so ops/show.ts states Premiere Night's and The Front Row's rate.
7. **Superfan's and Running Commentary's lifted Loud is not drawn on a hand card's face** (synthesis 10,
   B5.29-page-says): ask `A3-loud-lift` to graphics.

## 4. Left

- `T5-second-route`: the integrator's, on the joined pool (contract decision).
- `plan.unfired`: Running Commentary, a boss trophy, is not offered until A4 writes the acts (the integrator).
- `statusesOn` and Never Seen This Before reading On Camera (TT-0.4): P-marks' or P-rules', through `onCameraOf`.
- The stage's measures on the joined pool (routes, census, growth, pool-seen, fights, loops): the integrator's.
- The eight cards' pictures: asks to graphics.

## 5. Late notes

`run/late-notes.md` held 131 rows (LN6 to LN416, S1-Q1, S1-Q2) at the start, at each append to the notes and before
this report; none came while this seat worked. Taken: LN10, LN12, LN30, LN154, LN172, LN174, LN175, LN176, LN177,
LN179, LN180, LN183, LN189, LN193, LN200, LN229, LN232, LN247, LN384, LN385, LN412, each with how in the result. Every
other row is another stage's or another part's, each with why in the result.
