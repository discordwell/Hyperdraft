# A3 r1 p1: P-volume, the Volume's cards and words

Seat `author-5-p-volume`, stage A3 (the pool) of `beast`, round 1, part 1, shape `author`, part P-volume of the
contract (`run/results/A3/r1/p1/contract.md`). Lane: the gameplay lane of beast (branch `yard/beast/A3`, head
`be1a998f6`), uncommitted for the stage's end. Notes: `run/notes/A3-r1p1-author-5-p-volume.md`.

## 1. What was done

- **The cards** (`yard/games/beast/mechanics/cage/pool/volume.ts`): the eleven of synthesis 5.5 at the numbers the
  synthesis and its fixer give (F2's floors). Five are new: Mosh Pit, Stage Dive, Speaker Stack, Up to Eleven and Mic
  Drop. Ringing Ears is new too, but its two words are P-dread's. Five are the probe's, rewritten to their new shape:
  - Make Some Noise! is Loud 3 and 4, draws 1, and is a multiplier.
  - Louder! is a multiplier, and its better face draws 1.
  - Air Horn and Wall of Sound stay in hand (core `pocket`). Air Horn's better face lifts its floor.
  - Encore is unchanged.
- **The words** (`yard/games/beast/mechanics/cage/ops/volume.ts`): the family's five words. Each has its act, its
  words, its worth in one play and what it grows with. The family also has its fight state, its event lines and its
  value at a search's leaf.
  - `mosh n`: every loose thing takes n% of the panic in the cage as Fright, then the cage calms. With nothing to read
    it says why (`emptyCage` or `noPanic`).
  - `aimByNoise n`: frightens its thing n for each point of big noise. With no noise it says "There is no big noise this
    turn to read."
  - `stack n` (a power): every card of Loud 3 or more puts up n% of its Loud, as it landed, as bars. It works at the
    `afterNoise` point, and copies add (F4).
  - `loudUp n`: the word arms the lift. The lift starts at the card's `played` point, so its own Loud is as printed. The
    `loud` fold then adds n to every later card this turn, quiet cards too. `beforeLoud` names the lift on each card
    ("Up to Eleven: this card is Loud 3 more."), and the lift ends at the turn's start.
  - `calmAfter`: the noise lands on everything, the cage too (promise 2), and what it frightens runs in. The cage then
    calms at `played`, so the cage the card leaves holds no panic.
  - Points that only read the family's state (`loud`, `beforeLoud`, `afterNoise`) read `s.fam?.volume` and never
    create it. A fold that made the state would change the copy that `spentForNothing` compares.
- **Grows with:** Mosh Pit "panic in the cage", Stage Dive "the big noise this turn", Speaker Stack "loud cards of 3 or
  more". `mechanic.scales-said` finds each in the card's words, and no fault names a Volume card.
- **Worth:** each new card is worth more than 0 in one play. Speaker Stack down is worth something at a leaf while the
  deck still makes a big card, and nothing in a deck that makes none, as Make Some Noise! is priced.
- **Tests** (`yard/games/beast/test/pool/volume.test.ts`, 36). The contract's checks come first. Then each new word is
  played on a fake room at both faces, with its floor and its idle case. The tests also cover:
  - Speaker Stack past the turn, under Make Some Noise!, and with two copies;
  - Up to Eleven's own Loud, a quiet card crossing the big line, two copies, and the turn's start;
  - Mic Drop's cage hearing the noise, then calming after the run-in;
  - every new card's words at both faces, and the family's event lines;
  - the engine keeping Air Horn and Wall of Sound in hand at the turn's end;
  - each card's worth, and Speaker Stack's value at a leaf;
  - a fold never writing the state.

  35 tests pass at the last run. 1 fails by design: the stay-in-hand words, which are words.ts' (section 3).
- **Fired in play.** A scratch probe ran the `t2` search player with the starter plus the Volume's ten (Ringing Ears
  out) against the pack's six first rooms on Hard, 6 seeds a room. The player played every one of the ten. The counts:
  Encore 19, Louder! 4, Make Some Noise! 10, Air Horn 3, Wall of Sound 9, Mosh Pit 11, Stage Dive 5, Speaker Stack 10,
  Up to Eleven 5 and Mic Drop 10. It won 36 of 36. Once P-dread built its words, a second run of 3 seeds a room with
  two Ringing Ears added played them 7 times. The whole-pack fire census is the integrator's, on the joined pool.
- **Checks run in the lane** (verdicts in this seat's scratch): no fault names a Volume card in `content.card-words`,
  `mechanic.scales`, `mechanic.scales-said`, `engine.text-from-data`, `engine.player-text-words`,
  `research.names-list` or `research.entries-list`. `mechanic.contract` passes at the last run. `page.look-alike` could
  not run while P-show's `onCamera` was unbuilt. `mechanic.scales-said` faults Ringing Ears (section 3).
- **Art handoff** written again (`yard/runs/beast/art-handoff.md` in the lane). This part's change list: added
  `card.beast_mosh_pit`, `card.beast_stage_dive`, `card.beast_ringing_ears`, `card.beast_speaker_stack`,
  `card.beast_eleven`, `card.beast_mic_drop`. The same run lists the other parts' new cards already in the lane: 46
  added in all.
- **Asks filed to graphics**, one a card: `A3-card-mosh-pit`, `A3-card-stage-dive`, `A3-card-ringing-ears`,
  `A3-card-speaker-stack`, `A3-card-eleven`, `A3-card-mic-drop`. Each asks for the card's picture and its animation.

## 2. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Speaker Stack's face is `stack, bars` (its rule first), against the skeleton's first `bars, stack` (the skeleton now says `stack, bars` too) | the skeleton's first order | Floor first, its text opened "Put up 4 bars.", as Put Up Bars and Steel Bars do. Those stay, and Speaker Stack is used up, so `page.look-alike` flags the pair. words.ts says a power's rule leads its face. The regression test "Speaker Stack opens with its rule" holds it. | flip the lists in `pool/volume.ts` and in `content/pool/skeleton.ts`, and drop the test |
| Mic Drop calms at `played`, after the run-in | `afterNoise`, the point the contract's comment names | Its words say "after its noise lands, calm the cage". Calmed before the run-in, a thing its noise ran in would keep its panic, so the cage after the card would not be calm. | move the calm to an `afterNoise` point in `ops/volume.ts` |
| Speaker Stack puts up bars of the Loud as it landed (after Make Some Noise! and Louder!) | the Loud before the doublers | The big noise counts the Loud as it landed, and "counts twice" means the number counts twice | read `loud` for `landed` in `afterNoise` |
| Up to Eleven lifts every later card, quiet ones too, and not itself | lift only cards that are already loud | Synthesis 1.2 and 5.5: "quiet cards cross the big line"; section 10's words "every card you play after this one" | add a `n > 0` test in the `loud` fold |
| Mosh Pit gives each loose thing the whole share of the cage's panic | split the panic among them | draft-1 144 and draft-2 341: "every loose thing takes the panic in the cage" | divide by the loose count in `apply` |
| Stage Dive says its reader as its own sentence ("Frighten it 3 for each point of big noise this turn.") | one clause with its floor, as Air Horn's | words.ts `MORE` is P-rules' file | add `aimByNoise: { floor: "scare", each: "for each point of big noise this turn" }` to `MORE` |
| The worth's fight numbers (things loose 1.5, the panic a loud card puts on a thing in the cage 2, two cards after one) are copied from value.ts `A_FIGHT` | import them | value.ts does not export `A_FIGHT`, and it is P-rules' | export `A_FIGHT` and import it |
| `T5-second-route` left open | answer it with this part | The ask closes on a reading of the built pool on the trusted player at Act 2's size. The contract left it to this stage's integrator. | answer it once the joined pool is measured |

## 3. Open, worst first

1. **Air Horn and Wall of Sound stay in hand, and their words do not say so** (L52; synthesis 9.6, "the cage's words
   say 'Stays in your hand.'"). Core's "Pocket." is replaced by the cage's own text. The words are words.ts
   `cageCardText`'s (P-rules' file). For the integrator: push "Stays in your hand." where a face carries `pocket`, as
   "Used up." is pushed for `exhaust`. The test "Air Horn and Wall of Sound say they stay in hand, as they do" fails until
   then.
2. **Ringing Ears' words do not say its count** (`mechanic.scales-said`, a gate). P-dread has built its words, and it
   plays, but it says "Every loose thing gains Creeped Out equal to a third of the big noise this turn." The plan's words
   for "the big noise this turn" accept only "for each point of big noise". P-show's Going Live ("half the big noise this
   turn") has the same fault. For the integrator: widen that entry of `scalesSaid` in `bible/plan.ts` to a share of the
   big noise ("a third of", "half"), or have P-dread word `creepLooseByNoise` per point.
3. **The screen does not show the Volume's lasting state.** The view's "For the rest of the fight" and "This turn" lines
   list only the probe's powers. Speaker Stack down and Up to Eleven's lift are told by their lines as they happen, then
   shown nowhere. Also, words.ts `noiseUsable` draws the big noise only for `scareByNoise` and `barsByNoise` in hand, so
   a hand whose only reader is Stage Dive shows no big noise. The contract has no family point for the view. For the
   integrator: a `Family` member giving the view's fight and turn lines, and `aimByNoise` in `noiseUsable` with a loose
   thing.
4. **Used-up cards that open like cards that stay** (`page.look-alike`, advisory). The skeleton now leads Speaker
   Stack with its rule (decision 1). Help Me Out (P-crowd) and Biggest Giveaway Ever (P-giveaway) open with a floor as
   well. In scratch, Biggest Giveaway Ever (used up) opened as Mosh Pit, Hello and Bump in the Night do. Gift Card (used
   up) opened as Encore and Check the Locks do.
5. **Quiet on Set! and Up to Eleven.** The `loud` fold runs the families in `FAMILIES` order, marks before volume. A card
   that Quiet on Set! hushes to 0 is then lifted by Up to Eleven, so it lands Loud 3, where Quiet on Set!'s words say 0.
   For the integrator: fold the hush last, or volume before marks.
6. **P-rules' tests on the probe's Volume cards** read the old shapes:
   - `test/cards.test.ts`' `EXAMPLES` covers each `KindKey`, so every new pool kind breaks its typecheck and "covers
     every kind" (this part's examples are in `test/pool/volume.test.ts`);
   - `test/pilot.test.ts` (2) and `test/refused.test.ts` (2) read Make Some Noise! as Loud 1 with a quiet face and one
     copy, which B2 changed;
   - `test/rules.test.ts` "the big noise adds the Loud ..." plays Make Some Noise! at its new Loud 3, which its own power
     doubles;
   - `pack`, `cage-check` and `scales` count 53 kinds.
7. **The measured bands** (routes, census, growth, pool-seen, fights end, spike proved) read the joined pool. So do the
   fire census and the loop finder. A scratch reading on Act 1's elites and boss (t2, Hard, 8 seeds) is data only:
   - The Volume deck won everything. It left the boss with 48.6 health in 3.0 turns. A plain deck of the same size left
     45.5 in 4.1 turns, and the probe's Volume deck 39.6 in 3.6.
   - The Hall Monitor's room cost the Volume deck more: 39.1 health left, against 55.8 for the plain deck.
   - Theory to test: the guard's cut and the big noise's panic together short the cage.

## 4. Left

- Every measure on the joined pool, and `T5-second-route`'s reading on it, is the integrator's. So are the Volume's
  census deck (P-rules' `players/**`) and `plan.unfired`.
- The six cards' pictures and animations: asks `A3-card-*` to graphics.

## 5. Late notes

131 rows (LN6 to LN416, S1-Q1, S1-Q2), read at the start, at each append to the notes and before this report. None came
while this seat worked. The result lists every row.
