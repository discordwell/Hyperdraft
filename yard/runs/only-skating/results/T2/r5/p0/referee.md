# T2 r5 p0, referee: the story, held to the owner's rows

Stage T2 (story, cast and world) of `only-skating`, round 5 (a revise round), seat `referee`. Lane: gameplay. Paths are
from the lane's root or the run folder. I changed no file in the lane.

**Read whole:** `run/late-notes.md` (201 rows, LN257 to LN629), `docs/yard/harness/WORDS.md` (its rules),
`yard/games/only-skating/game.json`, `bible/story.ts`, `bible/screens.json`, `bible/owner-words.json`,
`docs/yard/only-skating/story/synthesis.md`, `docs/yard/only-skating/words/VOICE.md`, this round's
`run/results/T2/r5/p0/revise.md` and its diff, and round 4's referee and fixer reports. **Read in part:**
`test/story.test.ts`, `content/map.ts`, `content/intro.ts`, the research's belongs rows on the theme's gods,
`run/asks.jsonl`, and the harness's reading of a referee's lists.

**Ran, in the lane:** `pnpm yard check --stage T2 --game only-skating`; `test/story.test.ts`, `test/map.test.ts`,
`test/pack.test.ts` and core's `test/run/map-opens-fork.test.ts` (130 pass); `client/test/looked.test.tsx` (21 pass).

I have read the plan, so by WORDS I am no cold reader. I read every line aloud as a writer would.

## The verdict

No owner row is contradicted, and nothing here needs a fixer this round.

- Round 5 did what it set out to do. In the pack, Acts 2 and 3 now open on the zine's page with both first fights as
  stops, so no fight is forced after a boss. The story's lines, names and scenes are unchanged from round 4.
- Round 4's nine findings for its fixer are all mended in the tree. I checked each.
- Seven readings of his words are listed below to be overruled before they are built: six for the owner, one for T3.
  The two that change the most are which park the collector hides, and whether every run reaches Act 4.
- Six things are data for later stages (T3 twice, T4, T5, T6, T7).

The harness carries only the last referee's lists of a stage. Round 4's findings for later stages and its readings for
the owner were never filed, so each one that still holds is listed again here.

## The gate and the checks the brief names

| Check | Result |
|---|---|
| The stage's gate | 16 of 17 pass, and every gate passes. `story.seams` (advisory) lists six entries, all on the pack's reading; the bible's three seams pass. See "The seams" below |
| The hook is one sentence in `game.json` beside the title | Holds. `title` is "Only Skating". `hook` is the owner's sentence to the letter, with no full stop (LN535), and `bible/owner-words.json` lists it, dated |
| No identifier carries the title or the hook | Holds for everything rounds 4 and 5 wrote (`opens`, `stopsThrough`, `fight/redeem`, the new tests). From before, and already placed: `onlySkatingForks` in `yard/games/only-skating/players/forks.ts` (T5's), and the `gods/...` string paths, on ask `T7-story-ids` |
| `## On one page` agrees with the story | Holds. Each of its nine bullets matches the bible and sections 3 to 8 |
| Every name passes the research's belongs lists | Holds. `research.names-list` and `research.names-searched` pass. Every god, feat, scene title and control this round's story names has a row in `docs/yard/only-skating/research/names/searched.json`, "4x4" and "8x4" among them |
| The screen list marks every line of both parity tables | Holds: 39 of 39, 15 and 24. The marks agree with the bible on who speaks at an offer, and with round 5's fork ("each seen whole before its first fork") |
| Every line reads aloud as its speaker would say it | No line nobody would say. No sentence joins three clauses on "and", and none ends on a made-up saying. Five things are for the cold read's eye (tuning, T7) |
| No verdict or note asks a line to carry a fact or name a thing | Holds. The tests hold only the owner's own words to a wording. The one test that held a line to a word in round 4 now holds its speaker and its picture |

## The seams

`story.seams` lists the same six entries as before: two seams of the pack "with no safe place" and four first fights
"forced". They are no longer true of the pack. I read the diff and ran the tests:

- `content/map.ts` sets `opens: "fork"`, and core's `stopsThrough` gives row 1 of Acts 2 and 3 one stop for each of the
  act's first fights. Act 1 is unchanged.
- `test/pack.test.ts` plays both seams from the boss's last reward: the run comes out healed, on the page, with a way
  to each first fight, and a fight starts only when one is taken.
- A follow-up is dealt only after its first fight has closed, so a run that takes *Attendants* at the fork is never
  shown *The Play, Again*.

The check cannot see the page. `yard/packages/lint/src/story/content.ts` takes a pack's safe step from
`ContentExtras.safe`, and `yard/harness/checks/story/run.ts` passes none. Ask `T2-seams-safe` (to the harness, open)
names this. Until it is answered the list stays as it is.

## The owner's rows, one by one

"Read another way" is the verdict he most needs. Each is listed again in the next section with how to overrule it.

| Row | Verdict | Where, or what |
|---|---|---|
| L5 | answered | Synthesis 6.7 and section 9: the reference's run, screens and short fourth act, read for their reasons. One pool |
| L13-story | answered | The outline is decided here, before T3 goes round |
| L32 | answered | Built on T1's research. Its belongs rows are cited where a name or a look was weighed |
| L80 | answered | 6.7 gives the reference's reasons, and quotes no figure as fact |
| L111 | answered | Every fight opens on a spoken line or a zine note and has a way out. `story.pieces-read-as-intended` passes |
| B5.14-seams | answered, with a reading | Three seams, each with a closing, a heal and an opening. Acts 2 and 3 now open on their page in the pack too. Read another way: the Receiver follows Velvet with no rest, as one fight in three parts. Defensible: LN620 asks for exactly that |
| B5.14-outline | answered | Section 4: eleven recurring people and powers, each with a want and a line |
| B5.14-boss-reason | answered | 3.5, and `spine.bosses` in the bible. Velvet gives her own reason at the park |
| B5.14-pieces | answered | The gate passes. Act 4 has no pool. The fork changes no piece's reading |
| B5.14-villain | answered | Velvet sold to every boss, each a different god's power, and is Act 4's boss |
| B5.14-tease | answered | Six hints, each with a plain reading (7.5). The dust sheet teases Act 4; the signs scratched twice tease the secret |
| B5.14-optional-pays | answered | 14 optional tricks, each paying at once |
| B5.14-hook | partly | The description is his, and the zine carries through every seam. But the want the story states, to skate the Deep End, is met at Act 3's close, so Act 4 runs on Velvet's invitation. See reading 1 |
| LN266 | answered | No name, colour, number or mark of the theme's setting. The four domains are the ones LN624's own rule gives. Each god has one fixed change, with no mark on a body and no table of changes, which is inside the research's rows chaos-44, chaos-45 and chaos-65 |
| L14 | answered | A premise in three sentences, one spine an act, two follow-up pairs in each of Acts 1 to 3 |
| L15 | read another way | Pools of 14, 11 and 9, the largest in Act 1. Act 4 has a spine and no pool. Defensible: LN613 gives the act as a rest and a park |
| L23 | partly | Each fight shows its party and its spot's kind, and both first fights of Acts 2 and 3 are now on the page to pick from. Hard fights are still three, two and one by act; two more are written and offered to T3, not placed |
| L75 | answered | Nothing counts down. The Bailiffs grow each turn, which is his own LN621 |
| P17 | answered | The revise report ends on Done and Open and offers no automation |
| B5.14-tone | answered | What the gods take is drawn small and never gory. The kiss is one picture with no words |
| B5.14-office | read another way | Rest, Shop and Stash are stops of every page. Act 4's Rest costs no fight. Defensible: LN613 puts the rest before the park with nothing else in the act |
| B5.14-optional-list | answered | Card 7, coin 2, healing 3, a tip 2 |
| B5.27-run-page | read another way | Acts 1 to 3 are pages of the zine. Act 4 has one road and no page (WORDS rule 8). Defensible |
| B5.25-kind | answered | Every verb is skating's. The secret's control is *Skate with her* |
| B5.26-send-up | answered | Nothing real is mocked. "The Carver" is kept as a common word beside a skateboard maker of that name; I raise no question on it |
| B5.17-hook-swept | answered | Neither the hook nor the title changes |
| LN258 | answered | A grim dark far future at war, and she is on her board in every picture |
| LN259 | answered | The Levy want her loot and say "booty" in earnest. Tolley writes it off at the Deep End |
| LN260 | answered | The Greedyguts want to eat her. The Cook is Act 2's boss |
| LN261 | answered | Lord Alabaster wants her off every ground he counts as his |
| LN262 | answered | A blessing is given first and collected later. Every buyer the story shows is worse for it |
| LN264 | answered | "yeah, consequences are for other people." to the letter, in `gods/let-off`, with its dated comment. No ending says it |
| LN268 | answered | No notice on any screen. A test holds it |
| LN269 | answered | The five tropes he names are here, each with a glance of the game's own |
| LN270 | answered | The collector is Lord Alabaster. No line names the theme's |
| LN273 | answered | Fifteen parties and four gods. A sixteenth is offered to T3, not placed |
| LN309 | answered | The title is not changed |
| LN494, LN505, LN506 | answered | No line of the bible stacks clauses on "and" or ends on a saying. A test holds the first. One rule sentence of the pack still does (tuning, T3) |
| LN534, LN543, LN535 | answered | The description is his sentence, exactly, and nothing else |
| LN564 | answered | The blessings stay, theme and all. Their mechanic is handed to T3 |
| LN567 | answered, on the story's side | Nobody in the story says a blessing is a good idea, and only a deck in order reaches the secret ending. Whether the choice stays live is T3's |
| LN577 | answered, with a reading | Words: no offer names a price. Look: long hands out of the dark. What it does to her: one change to her body a god. See reading 3 |
| LN578, LN592 | answered | Synthesis section 1 lists eleven breaks and their mends, and each mend is in the bible. The intro's four lines and the call are word for word as round 3 had them. Two small wobbles are left for the cold read (tuning, T7) |
| LN579 | answered | Velvet's curse stands, and now ends the story |
| LN580 | answered | Built first as given, with its dated comment: in the secret ending's second picture Velvet does tricks and never lands |
| LN611 | answered | 6.5 gives the feats by act under his names, and the bible's fact `price.later` now tells Act 1's two and that it grows |
| LN612 | answered | Two an act, eight a run, the last two at the pump room, with a dated comment |
| LN613 | read another way, twice | A rest, then the park the collector hides, with Velvet as its boss. See readings 1 and 2 |
| LN614 | answered | She falls in a turn. The last two blessings are offered at the pump room |
| LN620 | answered, with a reading | Beaten once she stands at 1 health. Hit again, the Receiver comes out of her shadow, the true last boss. What it is and why she fights are the story's own: see reading 6 |
| LN621 | read another way | The condition is as he gave it. The Bailiffs stand in the park on every run, whatever she owes. See reading 7 |
| LN622 | answered, with a reading | In place of the second hit: the talk, the kiss, a naval officer's coat, a drop ship, the knights. Scuff's own changed body is the argument: see reading 3 |
| LN624 | answered | The Carver for spin, the Scab for grind, the Kick for flip, the Catch for Hands. Every run now reads each name beside its kind's sign, in the intro's third picture. See reading 4 |
| LN629 | answered in the story | The bible and the voice page write both as women, and a test holds it. The art table still draws a child (tuning, T6) |

## Readings to overrule before they are built

1. **Which park the collector hides (LN613).** Taken: a park past the Deep End, under a dust sheet, so Acts 1 to 3
   stand as he played them. The other reading: the Deep End itself, so the pool is the last fight, and Velvet is
   fought where she fell. What the taken reading costs: she has already skated the Deep End when Act 4 opens, so the
   last act is about Velvet and no longer about the want the run began on. Defensible: he says "the final skate park"
   and never "the pool", and LN616 gives the last park every kind of ground. To overrule: draft-3's Acts 3 and 4.
2. **Who reaches Act 4 (LN613).** His words: "There is a secret ending: an Act 4. You normally can get to Act 4."
   Taken, as written: every run that beats Act 3 goes on, Velvet and the Receiver are every winning run's last fight,
   and only the ending is secret. The other reading: Act 4 is itself the secret. Defensible: LN612 says a run's last
   blessings "come in Act Four" with no condition. To overrule: gate the 3 to 4 seam on a fact of the run, and make
   *One Session* the plain ending.
3. **How far a blessing changes her, and that it stays (LN577, LN622).** Taken: four small changes, one a god (a cut
   that never closes, a grey crust, eyes that catch the light, fingers a joint too long), never gory, none deeper
   with a second blessing. They stay for as long as she holds the blessing, so on the secret run Scuff ends the game
   changed in all four ways, and her body is her argument to Velvet: "Look what eight of them did to me." His words
   put "the usual horrible mutations" on other people, and ask for "more sinister". Two ways to overrule: make her
   plainly worse at eight than at two, or let the changes go when a debt is let go (then the secret ending's first
   picture changes). Synthesis 3.3 and one field a god in `gods`.
4. **Each act has its god (LN624).** Taken: the god that sold to the act's boss speaks every offer of that act,
   whichever god's blessing is held out. Velvet's curse is the Catch's, and Wheels's legs were the Kick's. None of
   this is in his words. Defensible: a run hears all four in order, and the last is at Velvet's door. To overrule: key
   the offers by kind, as the answers already are.
5. **The plain ending.** Taken: when the Receiver is beaten Velvet lands, and her years come back, so she ends an old
   woman. His words give no plain ending. Defensible: it gives the plain win a price and leaves the secret one the
   better gift. To overrule: draft-4's *Footprints*.
6. **Why Velvet fights, and what comes out of her (LN613, LN620).** His words give the fight and "a demon comes out".
   Taken: the park is a trap. The gods have promised to let Velvet come down if she brings them Scuff, who would take
   her place, and she says so: "I'm sorry, love." The thing in her is her own shadow stood up, a collector named the
   Receiver, drawn like a great Bailiff. On the secret run the kiss comes in the same fight she sold Scuff in. Defensible:
   it makes Act 3's turn the reason for Act 4, and the Act 4 loss shows the deal paid. To overrule: her way in at the
   Last Park, and the Receiver's name and picture in 7.4.
7. **The Bailiffs in the Last Park (LN621), for T3.** Taken: they sit along the rails on every run, "on Velvet's
   account", so a line always has a foe to land on that is not Velvet. His words read as Bailiffs who come for her own
   debts. To overrule: T3 brings them only for what she owes.

Also read another way, and I think rightly, since his newer words ask for each: one fight in three parts after a boss
(B5.14-seams against LN620), a Rest that costs no fight (B5.14-office against LN613), no map page in Act 4
(B5.27-run-page against WORDS rule 8), and no pool in Act 4 (L15 against LN613). One choice is round 5's own: Act 1
keeps its one dealt first fight after the call, and only Acts 2 and 3 fork. It is in the revise report, with how to
overrule it.

## Findings for later stages

1. **T6: the art table still draws a child (LN629).** `yard/games/only-skating/art/tables.ts` says "a small, thin
   girl of about fourteen", "teenage girl" or "small girl" on 22 lines, and draws Velvet as "a tall, thin, elegant
   man". `client/standins.tsx` has "a small girl" in a comment, and `client/views.tsx` has "Velvet sitting on his
   rail". The style those prompts drew is no longer painted, but `game.json` still names the table.
2. **T7: five things for the cold read's eye, none faulted here.**
   - `a2-home`, Wheels: "That'll be Velvet. She keeps to the duckboards." At the pool she says Velvet has not touched
     the ground since she asked. So she knew, and this line covers for it. It reads as Wheels keeping the gods'
     trick from Scuff, which fits her fear. A cold reader may read it as a slip.
   - `a1-home`: the first picture's note has Velvet sitting on the rail with her board across her knees, and the
     fourth line's note has her wheels a finger's width above the iron. Whoever draws it needs her on the board.
   - `a2-mid`, Velvet: "I sell to everybody in your way, Scuff. You'll come round." The nearest any line comes to
     carrying a fact for the plan.
   - `a4-open`, Velvet: "He bought from me. They've come for it." "It" is said before anything is named.
   - `a4-free`, Scuff: "Look what eight of them did to me." "Them" are blessings, and the game has four gods.
3. **T3: two things the story leaves in the rules' hands.** An act's god speaks its offers, but blessings of every
   kind are meant to be on offer in every act; tying an act's offers to its god's kind would silence three of the four
   answers in that act. And the 8x4 is itself what lets the last two debts go, so "owes for none" becomes true on that
   landing, and *Skate with her* must be reachable after it while Velvet still stands at 1 health. Also: one rule
   sentence of the pack still stacks clauses on "and" (`yard/games/only-skating/mechanics/line/counts.ts`, "Land a
   720 and it's four times, and the gods let one go."), and goes when spin's step is rewritten.
4. **T3: reading 7,** the Bailiffs in the Last Park on every run.
5. **T4: the run's end, and the pump room.** Until Act 4 is built, a won run ends on Act 3's closing, *One Session*,
   and the bible's two endings and last page are never played. Ask `T7-act3-ending` still names scenes round 4
   removed. When Act 4 is built: the seam into it heals her fully on Regular, so the pump room's rest heals nothing
   there, and the Rest's one live choice is fixing the board and the gods' offer.
6. **T5: Acts 2 and 3 are measured again.** Every measure of them was taken on maps with one first stop. Row 1 now
   holds both first fights.

## From before, in a line each

- `onlySkatingForks` in `yard/games/only-skating/players/forks.ts` still carries the title. It is placed at T5.
- The story document's asks table (synthesis section 12) does not list ask `T2-names-strings`, which round 4's fixer
  filed after the table was written. `run/asks.jsonl` holds it, open, to the harness.

## Late notes

Read whole at the start, at each append to my notes and before finishing: 201 rows, LN257 to LN629, unchanged
throughout. My result lists every row. Taken, each by holding the story to it: LN258 to LN262, LN264, LN266, LN268 to
LN270, LN273, LN274, LN281, LN283, LN494, LN505, LN506, LN523, LN534, LN535, LN543, LN547 to LN550, LN552 to LN554,
LN556, LN557, LN564, LN567, LN577 to LN580, LN592, LN611 to LN617, LN620 to LN622, LN624, LN625 and LN629. Every other
row is another stage's.

## Done

- The synthesis and the bible held to every owner row the brief names and every late note placed at this stage.
- Round 5's change read and its tests run. The gate run again in the lane.
- The hook, the identifiers, the one-page summary, the names, the screen marks and the lines checked.
- Seven readings listed, each with how to overrule it. Round 4's lists carried, each checked again.

## Open

- `story.seams` (advisory) lists six entries on the pack until the harness answers ask `T2-seams-safe`.
- Six readings are for the owner (1 to 6), and one for T3 (7). Nothing is blocked on them.
- No cold reader has read round 4's new lines. That is T7's and F6's.
