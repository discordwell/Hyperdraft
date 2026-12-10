# T2 r3 p0 judge-buildable: report

Lens: whether a draft can be built in this engine and proved by its checks. Judged in the brief's order: the lines
read aloud first (WORDS.md), then the hook, then the lens.

**Ranking: draft-2, draft-3, draft-4, draft-1, draft-codex.**

Through the lens alone the order is draft-2, draft-codex, draft-3, draft-4, draft-1. Draft-codex falls to last on the
hook and on what the round is: it is the last story with the sun taken out, not a draft from the owner's words.

No draft is ranked last for a world or a name that belongs to an existing game, or for a story this yard has spent.
Two are flagged below (draft-4's dragon, draft-codex's quarry yard).

## What a story has to fit, as built

Read in the gameplay lane at head d509858ee.

| Thing | As built | Where |
|---|---|---|
| Foes | 16 kinds, keyed by role: wolf, stone, noonman, bear, thaw, tor; eel, shell, crawler, watch, serpent, maren; household, tender, hungry, stowe. Each carries `night` true or false and its numbers | `yard/games/delve/content/foes.ts` |
| Moves | hit, rise, guard, rimed, batter, reach, call (a boss calls a kind in), mend. No move removes its own foe | the same file |
| Fights | 20. Act 1's first is *Wolves at the Fold*, the fight T5 tuned; the owner approved Act 1's curve (LN43) | `content/fights.ts` |
| The kit | four run flags keyed dew, song, colour, warmth: his mending off, his call brings no one, every foe lit, his first great blow does nothing | `content/kit.ts` |
| Home | one forge, the course's hub | `mechanics/course/forge.ts` |
| The run layer | not built. The client draws the first game's board as rows; A1 is pending | `client/grid.tsx`, its head comment |
| The intro | lines, who, doing. No picture and no choice | `packages/shell/src/game.ts`, `Intro` |
| The story checks | a dropped default passes by its reason; the kit's dealer takes any cap and floor; a cutscene's budget is the story's own number | `packages/lint/src/story` |

Three things follow for every draft. A rename that keeps a foe's kind and a kit piece's job is strings and pictures
only (LN50). A new kind, a new job or a new move is work for T3, A3 or A4, and reopens numbers the owner approved.
LN47's pictured intro needs a change to the shell whichever draft wins, and no ask for it is filed yet.

## What I ran

- **Draft-2's Appendix A**, extracted from the draft and run on the lane's lint: 15 rules, 0 findings. 51 cases with
  ways in and out; 16 facts every run must see and 3 bosses; the kit 366 routes with three pieces and 634 with four,
  over 10 finales; hints 3, 5, 7. Its claims reproduce.
- **The lane's own regression test on that data** (`yard/games/delve/test/threads.test.ts`, round 2's test for a
  referee finding). Its second part fails: hints before the turn is stated run 3, 5, 0 by act. The draft states the
  turn at Act 3's opening, so Act 3 has no hint before it, and the test asks each act to hold more than the last.
  The draft does not name this test.
- **The words a dealt run reads**, by the lint's sampler over 400 runs: the last round's bible, median 1,819 (spine
  1,396); draft-2, median 1,449 (spine 996). A fifth fewer, over the same 64 scenes.
- **Each title against the pack's 120 keys**, by the rule of `test/story.test.ts`: no key carries a word of any of the
  five titles.
- **Quoted spine words in each document**, all three cold opens counted: draft-1 769, draft-2 832, draft-3 838,
  draft-4 964, draft-codex 94.

The other four drafts hold no data, so nothing of theirs was run. Their kits, pieces and seams are read by hand.

## 1. draft-2, *Walls Before Dark*

**Lines.** The best ear of the five. The Mason's "That's good work." (7.1 call), Garth's "You'll want walls up
before dark." (intro), "Seventy years in Sallow, and now I've no roof." (7.1 midpoint), Wren's "That's where mine
goes." (8, *Low Sallow*) and the ending's "Don't. It fell in once." / "Keep yours. Leave ours alone." are all lines a
person would say. Five lines are built, not said:

| The line | Where | What a person would say |
|---|---|---|
| Garth: "That's the Mason, and those are his mommets. Every house he looks at, they take." | 7.1 call | "That's him. He looks at a house, and next night it's gone." |
| "Lamps moving at the old mill: fetchers, mommets with lamps in their chests, after the mill's iron." | 7.1 cold open | "There are lamps moving down at the old mill." |
| Garth: "What cut your floor is the Cutter. The Mason keeps it cutting under Sallow." | 7.2 call | "That'll be the Cutter. It's his. It's been under us for years." |
| Garth: "Things down there are bold in the dark. Light them and they back off." | 7.2 office | "They're bolder down there. They don't like a lamp in their faces, mind." |
| Garth: "Nothing down there throws a shadow. Set your own light and watch theirs." | 7.3 office | "There's a lamp in every wall down there. I couldn't tell what any of them was about to do." |

**Hook.** "Something takes a house a night. I just built mine." The owner could repeat it. The stake is the player's
own house, it stays that size, and it carries to the last fight: his is the last house the Mason needs.

**Lens.** The only draft that is proved, and the one that changes least under the fights.

Take:
- Section 12's table, "The foes, kind for kind". Every built kind has one heir, with its night flag: the wolf and
  the bear stay; Risen Stone is the Mommet; Noonman is the Fetcher, which "carries its own lamp", so the one Act 1
  kind that is not a night thing has its reason. *Wolves at the Fold* keeps its name. Act 1's numbers are untouched.
- 5.3's row for Act 3: "his lamps light everything from every side, so nothing casts a shadow". It gives the built
  rule (no intent shows unless lit) a reason without changing it.
- 7.4's tools on the kit's four jobs: mallet for dew, chisel for song, lamp for colour, measure for warmth. Four
  display names over four flags.
- Appendix A as the base of the bible, and Appendix B as `bible/screens.json`.
- 7.1's pool pieces that are built fights under names that fit: *Bear in the Hill*, *The Ice Cave*.

Drop or mend:
- **The turn's place.** 7.5 states it at Act 3's opening. The lane's test fails on it (3, 5, 0). Either the
  statement moves to Act 3's midpoint, *The Keystone* (draft-4 states its own turn there), and *Low Sallow* (8) shows
  the village without the two lines that say what it is; or the test is rewritten with its reason, that this turn is
  a place the player walks into and Act 3 can hold no hint before it.
- 6.1, "as the run layer A1 built": it is not built. Say "as A1 is to build".
- 6.1's surface row in Sallow, "reached on foot from the house". It is a second kind of top row for one act. Keep
  the fold, the mill and the wood as cells of the same layer.
- 8, *Morning*: Garth and Keld are both harmed by a boss, and each is in the ending only on a run that holds the
  mallet or the chisel. The thread test passes on the scene's names, not on what a run shows. Put both in a fixed
  panel.
- 7.4's "each tool weakens one of his things; none stops one outright" changes what the four flags do. It is A4's
  under LN54, and the synthesis should say it is a rule change, not a rename.

## 2. draft-3, *The King Below*

**Lines.** The King's "You're building on my roof." (7.1 call) is the best villain line of the five: six words, and
it is the whole tale. Keld's "You held the night. Nobody's done that here since I was a girl.", "We held the cellar.
Now go and get him." (8, *No Roof*) and Marl's "Look at that. That was their sky." (8, *The Door*) are said, not
built. These fail:

| The line | Where | What a person would say, or what to do |
|---|---|---|
| "Wren comes into the valley with nothing. Nobody else lives here." | 8, picture 1 | Cut the second sentence. Keld, Tansy and Marl live there, and Keld's cottage stood forty years. |
| Keld: "That big rock in the hole on the hill climbed out last night and flattened my cottage. Forty years it stood." | 7.1 office | "That rock up there got up last night and walked over my cottage. Forty years I had that cottage." |
| Keld: "We call it the Great Tor. It's the King's, like all of them." | 7.1 office | "The Great Tor, that one is. It's his." |
| "The Great Tor fills the hole. This is what flattened Keld's cottage." | 7.1 boss | Cut the second sentence. Wren's "You're not doing that to mine." says it. |
| The Tor: "Nothing stands on the King's roof." | 7.1 boss | Cut. A rock that speaks once reads as a line written for the cast table. |
| The Mason: "Every stair I build goes up. This one goes up to your house." | 7.2 boss | "This stair comes up under your house. I'm nearly done." |
| "The King stands in his hall and calls his folk up in rows in front of him. His things took the roof off your house." | 7.3 boss | Cut the second sentence. The roof is in the picture, and Wren says it next. |

Keld's first morning (7.1, office 1.5) is six lines from one mouth on one screen, about 100 words, the longest spine
scene in any draft. Halve it.

**Hook.** "Build a house, last the nights, dig down to the king." It is the owner's own list of verbs with someone
at the bottom, and the plainest answer to LN48 of the five. It carries the run: the house in the first picture, the
roof taken at Act 3, the last block in the last panel.

**Lens.** Close behind draft-2 in fit, with nothing proved.

Take:
- The King and his one line, if the synthesis wants a villain with less to tell than the Mason.
- 7.4's keepers as what the kit takes off: "A keeper Wren never beat is beside him at the end." His own call and
  blows stay live whatever the kit holds, which is LN54's fault answered in the story. The call is a built move.
- Section 13's carried names: the Great Tor, risen stones, Keld, Tansy, Marl, lampstone, the house's four built
  things ("what each does is already T3's, section 4.3"). Fewer strings change than in drafts 1 and 4.
- 6.2, "The roof": taken in a cutscene, given back in the ending, "it is story, not a rule".

Drop or mend:
- 7.4's cap 4 and floor 1, "two to five pieces". The dealer can play it, and nobody has. Its own open item 1.
- Section 13's foe row, "the Fell's foes (risen stones, wolves, bears, the Thaw, Noonmen)" becoming "risen stones,
  night wolves, diggers". Three built kinds have no heir, one of them the Noonman, the only Act 1 kind that is not a
  night thing. "Diggers" are new. Use a kind-for-kind table like draft-2's.
- 7.4's shield, "the guard in front of him", set beside warmth. Warmth as built is his first great blow doing
  nothing. That is a new job, not a rename.
- 8, "The opening choice comes between pictures 2 and 3". The shell's intro holds no choice. Put it after the first
  night, where drafts 1, 2 and 4 put theirs.

## 3. draft-4, *Dragon Underfoot*

**Lines.** The liveliest talk, and people would say it: Ned's "Is Nell still cross?" / Wren's "Furious." / "Good.
Then she's well." (7.2 call), Pell's "I don't do holes." (7.1), Old Coil's "Fine. Keep what you've dug, and dig
quietly." (8). It is also the most text: eight people, a turn, fifteen hints, 964 quoted words on the spine. It
fails on WORDS.md's rules 2 and 5, not on rule 1.

| The line | Where | What a person would say, or what to do |
|---|---|---|
| "Rock splits in plates this deep." / "Something down here sheds, that's all." / "Some things eat ore, down here." | 7.3 cold opens | Cut all three. Each answers the narrator's own line in the same breath and is there for the tease check. |
| "Bad steel bends." and "Hot water eats at the rock." | 7.3 pool, *The Lost Picks*, *The Hot Spring* | Cut. The same pattern. |
| "Then only his own scale will cut him." | 7.3 midpoint | "So what cuts a dragon? More dragon, I'd think." |
| Ned's seven lines in one scene | 7.2 call | Keep the first two and the Whelp line. Move the rest to the house scene or cut them. |

**Hook.** "You mine a valley, and the dragon underneath hears every block." A friend would repeat it, and it is the
noise rule told as a story. Whether the owner wants a comic voice is his call. Its stakes hold to the end.

**Lens.**

Take:
- Section 12, a kind-for-kind table as full as draft-2's, with the rules unchanged: "Great Tor: The Leveller: its
  batter fits it: it rolls over walls"; "Stair Watch: Spineback: its reach fits".
- 7.5's place for the statement, Act 3's midpoint, with covered hints before it in all three acts (3, 4, 8). That
  placing passes the lane's thread test by construction. Draft-2 should take it.
- 7.4, "no run carries all four kinds": the cap stated as LN54's answer.

Drop:
- 5.5's Puffball, Gnawer and Bat swarm. None has a built kind behind it. The Puffball "swells and bursts", and no
  built move removes its own foe. *Puffballs on the Green* is one of Act 1's three cold opens, so one run in three
  would open on a fight nobody has tuned.
- Section 12's "Lampstone (card): Mosslamp" and "rime: mud". Lampstone is kept by every other draft and is on cards
  and pictures now.
- 5.3's "daylight reaches the bottom" as the last fight's clock. The draft's report calls it "offered, not
  designed". It is a new rule in a round that keeps the rules.
- 7.4's "the player chooses which piece to leave behind". The lint's dealer drops the oldest ordinary piece, so the
  check would measure a different rule from the one played.
- 6.1 and 13, "A1 built it": it is not built.

**Flag.** The founder's last boss is a dragon. The owned row is "Ender Dragon on an island of pillars with healing
crystals", and Old Coil has none of the three, so the draft is not ranked last. The kit's lamp, "a crystal that keeps
glowing" (7.4), held up beside a dragon is the nearest thing in any draft to that row. If Old Coil is taken, the lamp
is not a crystal.

## 4. draft-1, *The Night Flock*

**Lines.** Plain and mostly said: the Shepherd's "Don't be frightened of them. They're only hungry.", Wren's
"They're eating my house.", "I'm sorry about your house." (7.1 call), Amos's "Take a loaf. Nights are long." Fewest
spine words of the four full drafts. These fail:

| The line | Where | What a person would say |
|---|---|---|
| The Shepherd: "They ate everything down there, even the stones that gave us light. There's nothing left below." | 7.1 call | "They've eaten everything down there. Even the lamps." |
| Keld: "They eat stone, not metal. That's why there's ore all through the hill." | 7.1 home | "They won't touch metal. They spit it out." |
| Tansy: "Down there it's so dark you can't tell what anything means to do." | 7.3 home | "I'm not going down there. You can't see your own hand." She has never been down. |
| Keld: "Room on her for one more thing. You choose." | 7.2 home | "Room for one more thing on her. What'll it be?" |

**Hook.** "Monsters come up every night and eat everything you build." Repeatable. But the run ends with Wren going
to the bottom to light a dead lamp so the deep has light again (3, "How he ends"; 8, *Morning*). That is last
round's shape, a light put back below, which the owner's words turned from.

**Lens.** The most to build, and none of it proved.

Take:
- 3, "Every turn he whistles, and another rank of his flock comes up in front of him". The plainest wording of
  LN45's last boss, on a built move.
- 4, "Pip comes home at the end of Act 1 on every run". A harm closed on the spine needs no ending panel and no
  thread test.
- 6.1's tells for a way, "eyes in a hollow (a fight), a glint of ore (a vein), the corner of a chest", as A1's
  pictures.
- 7.3's *The Dead Lamp* as a fixed piece taken at the midpoint with one line, "It only wants lighting."

Drop:
- 13's enemy list, "gnawers (many, small), ridge rams (heavy), the Drover's curs (quick)". Every kind is new by
  name and none is set against a built kind. Act 1's approved curve has no stated heir.
- 5.2's swellers, "they swell in plain sight, then burst". A new move.
- 5.3, "Everything that came up from below minds it" with "The lake snappers ... do not care". It moves which kinds
  are night things in Acts 2 and 3, where the built Hall has none. That is a rule, not a name.
- 7.4's rockmoss ("his rams' blows on walls") and briar ("his dogs"). Two of the kit's four jobs are new, and the
  mending job is gone.
- 6.2's split of "Make" at Wren's bench from "Forge" at Keld's anvil. The hub is one forge. Keep one page and one
  maker.
- 13, "Raise the Fold: a new name: the Fold is now Act 3's place". A built card renamed for a place name. Rename
  the place.

## 5. draft-codex, *Three Seams Down*

**Lines.** The fewest and among the plainest: Stowe's "You can dig up here. Leave the deep seams to me." (3), Wren's
"Hold the light here. I can see a seam." (4), Pip's "Can I take it down next time?" (8), the pool's "That ledge is
moving." (7). None fails the ear. Most pool lines name no speaker. Much of the document is direction to later stages
("Show his weight shift, the bar across the lane or his signal on every turn", 3), not story.

**Hook.** "You take your house mining and fight what wakes up." Nobody would repeat it. It has no night to last: 5
says "One hill, one ordinary night". Its last stake is a clamp on a hoist chain. It does not carry the owner's verbs.

**Lens.** The smallest build of the five. The foes, the 23 cards and Stowe's three moves are all set against what is
built (10). The kit is "the old authored deal" under new names (7). The places, the villain and the house are kept.
For that reason it is not this round: the brief asks for a draft "fresh from his words, not a revision of the last
one", and this keeps Aldous Stowe, Maren, the Great Tor, the Hanging House, the Fell and the Salt.

Take:
- 10's card table as the model for LN50's hand-off: every built card, its name on this run, one line of what it is
  in the world. No other draft lists all 23.
- 10, "Drive Home: Crosscut: a strong cut that needs something set up for it". A name that fits LN44 before T3
  changes the rule.
- 6, "On a harder branch, a double cut mark and Harder fight sit on the face, with its actual extra reward visible
  there". The clearest wording of LN46 for A1.
- 6, "the foe's inspection shows the order of moves it repeats". LN53's answer, said as a screen.
- 9, Neow: "No separate blessing screen." No opening choice is the cheapest start, and WORDS.md rule 8 is met by
  having no page.

Drop:
- The world. A yard owner with a crew, a hoist, a gate and "every deep load weighed at his yard" (4) sits beside
  LN8's colliery line without using its nouns.
- 7, one fixed first fight an act and pools of nine, six and six. L15 asks for variants round the spine.
- 5's foe names as a set (Ridgejack, Stackback, Coilback, Shelfcoil, Sill Crawler). Five coinages for kinds that
  drafts 2 and 4 name in plain words.

## For the synthesis, whichever draft it takes

1. Base the bible on draft-2's Appendix A and settle the turn's place before the lane's tests are run.
2. If the King replaces the Mason, the appendix still serves: the scene keys, slots, days, kit and seams hold, and
   the facts and lines change. Draft-2 and draft-3 each have a Mason, a keystone and a house that fills up, so a
   graft has to pick one of each.
3. Keep the pack's keys. The kit's flags stay dew, song, colour and warmth under new display names. Their meaning
   strings in `content/kit.ts` say "a piece of the morning" and are T3's to rewrite.
4. File the ask for the shell's intro to draw pictures (LN47). None is filed.
5. `threads.test.ts` is kept or rewritten with its reason, never deleted: it is round 2's regression test. A story
   with no turn (drafts 1, 3, codex) drops its second part and says so.

## Late notes (LN1 to LN56, as the file stood at my last read)

| Row | Mark | How |
|---|---|---|
| LN1 | taken | Each draft judged as three acts proved by the harness's story checks. |
| LN2 | not mine | The turn of a fight is T3's. |
| LN3 | not mine | The mechanic's; no draft adds a typed recipe. |
| LN4 | not mine | The verbs' places are judge-rows's lens. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's. |
| LN7 | taken | The owned list read for draft-4's dragon and its crystal; no draft ranked last on it. |
| LN8 | taken | No draft tells a colliery story; draft-codex's yard is flagged as near it. |
| LN9 | not mine | T6's; its box rule is withdrawn by LN48. |
| LN10 | not mine | T3's. |
| LN11 | not mine | T1's. |
| LN12 | taken | Each title run against the pack's keys by the names test's rule: none carried. |
| LN13 | taken | The drafts judged on what LN13 asks them to hold; the lines are read before the hook, as WORDS.md and the brief now ask. |
| LN14 | taken | Its item 6 is held by `threads.test.ts`; run on draft-2's data, the second part fails. |
| LN15 | not mine | T6's. |
| LN16 | not mine | T6's. |
| LN17 | taken | Proof by the harness's checks is the lens; nothing is judged as done by hand. |
| LN18 | not mine | T6's. |
| LN19 | not mine | T3's. |
| LN20 | not mine | T3's; the course as it stands is the ground the drafts are judged against. |
| LN21 | taken | My choices are in the result with how to overrule each. |
| LN22 | not mine | The art plan; LN48 moves figures to built models. |
| LN23 | not mine | T4's. |
| LN24 | not mine | T4's. |
| LN25 | not mine | T7's. |
| LN26 | not mine | T4's. |
| LN27 | not mine | T5's round. |
| LN28 | taken | The run layer is A1's and is not built; drafts 2 and 4 say it is, and the report corrects them. |
| LN29 | not mine | A2's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. |
| LN33 | taken | The shell's intro read as built (lines only); draft-3's choice inside it is marked to drop. |
| LN34 | taken | Every player line read aloud before ranking; each failed line has what a person would say. |
| LN35 | not mine | T5's. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's; every draft writes ending panels. |
| LN41 | not mine | The synthesis writes the voice page. |
| LN42 | not mine | A2's. |
| LN43 | taken | Act 1's curve stands, so a draft is marked down for each Act 1 kind with no built kind behind it. |
| LN44 | not mine | A3's; draft-codex's name for the scaler is noted as a take. |
| LN45 | taken | A last boss who calls ranks each turn is a built move; each draft's last boss read against it. |
| LN46 | taken | Each draft's run page read as what A1 must build; draft-codex's wording is a take. |
| LN47 | taken | The intro's pictures need the shell changed for any draft; no ask is filed, and that is in open. |
| LN48 | taken | The round's reason: names only for the mechanic, a world of blocks, little story. A draft is marked down for each rule it changes and for its weight of text. |
| LN49 | taken | Open items carry `ask` and `band`. |
| LN50 | taken | Each draft's rename table read for whether it keeps kinds, jobs and rules. |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | T3's and A2's. |
| LN53 | not mine | T3's and A1's; draft-codex's line on a foe's order of moves is noted as a take. |
| LN54 | taken | Each kit read against the dealer and against "none of his moves is live". |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |

## Done

Five drafts read whole and every player line read aloud. Draft-2's data run on the lane's lint and on the lane's
thread test. Each title run against the pack's keys. The drafts ranked, with what to take and drop from each by its
line, and what a person would say in place of each failed line.

## Open, worst first

1. Draft-2's turn, stated at Act 3's opening, fails the lane's regression test (hints before the statement: 3, 5, 0).
   The synthesis moves the statement or rewrites the test.
2. Four drafts have no data. Draft-3's kit (cap 4, floor 1) has never been dealt, so the share of runs that meet
   keepers beside the King is unknown.
3. LN47's pictured intro has no ask to the harness. The shell's intro holds lines only.
4. Draft-2's ending names Garth and Keld only on runs that hold the mallet or the chisel. The thread test does not
   see it.

## Left

- The drafts' lines were read by me, not by the cold read; it runs on a built route.
- The run layer's cost for any draft is A1's to measure; all five ask for the same layer.
- Whether a comic voice (draft-4) suits the owner is not a question for this lens.
