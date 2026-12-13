# T2 r1 p0, referee: the story, refereed

The story holds. No owner row is contradicted. Three rows are met in part, and each has a finding a fixer can take
in the bible. Fourteen readings of the owner's words are listed for him to overrule before they are built.

Read in the gameplay lane (`yard-trunk-lanes/last-train/gameplay`, uncommitted on `0d41c518e`): the story document,
`bible/story.ts`, `bible/screens.json`, `bible/owner-words.json`, the voice page, the manifest, the test, the
synthesis report, the three judges, the research's list of what belongs, and `docs/yard/harness/WORDS.md`.

## What was run

| Run | Result |
|---|---|
| `pnpm yard check --stage T2 --game last-train`, in the lane | exit 0, 16 of 16 pass, the four gates among them |
| `npx vitest run games/last-train/test` | 33 pass |
| `npx tsc -p games/last-train/tsconfig.json --noEmit` | clean |
| `belongs.py check` on each of the seven files the stage wrote | no hit but the one known line in `screens.json` (ask `T2-names-parity-row`) |
| The gate's own sampler, 1000 runs, read for order (scratch `order.ts`) | findings 1 and 2 below |
| A count of pun lines and pun names a sampled run meets (scratch `puns.ts`, this seat's tagging) | finding 3 below |

The outputs are in this seat's scratch folder.

## Findings

| # | Worst | Of | Finding |
|---|---|---|---|
| 1 | 2 | gate | Buck speaks after he is taken |
| 2 | 2 | gate | The Devil talks beside the train before he rides up |
| 3 | 2 | gate | Act 3 has no pun name |
| 4 | 1 | tuning | "Boss" means two things |
| 5 | 1 | tuning | Seven lines to say again |
| 6 | 1 | gate | Four statements in the document that are not so |
| 7 | 1 | tuning | One name is a working performer's |
| 8 | 1 | tuning | Two facts for T3 and A1 |

### 1. Buck speaks after he is taken (`B5.14-pieces`)

*The Back Car* plays as the train reaches row 10 of Act 1, and the core plays a row scene before that row's stop
(`packages/core/src/content.ts`, `RowScene`). So the stop taken on row 10 comes after the hook has lifted Buck away.
A pool piece's `day` is only the lowest row it can stand on. Five of Act 1's sixteen pieces read wrong there:

- Buck speaks in *Pasture Due*, *Steer Clear*, *The Ramrod* and *The Bum Steer, Sorry*.
- *Pasture Due* and *Rustlers* name the back car, which has just been taken.

The document says Buck speaks "in none after row 10". The test "stands no piece on the water towers' row, after the
late scene" reads `day > 9`, a piece's lowest row, so it cannot fail on this. The gate cannot see it either: its
sampler gives row 10 to the late scene whole. It does deal pieces to row 11, which the story keeps for Water, and
there Buck speaks while taken in 208 of 1000 runs. The buildable judge named this class on a draft: "a piece's row is
only the lowest row it can stand on ... No check proves this."

Ways to mend, any one:

- Play *The Back Car* as the train reaches row 11, the water row, where no pool piece stands.
- Give those four pieces' lines of Buck's to Clinker, and reword the step in *Rustlers*.
- Hand A1 a rule: Act 1's row 10 holds no piece from the pool.

The test then needs to read the thing its name says. The harness's part is ask `T2-away-span`.

### 2. The Devil talks beside the train before he rides up (`B5.14-pieces`)

The intro leaves the Devil on foot in the yards with his horse tied. *The Devil Rides Up* (row 6) is written as his
arrival: "That's the Boss coming up on the black horse. He's in no hurry." "Evening, ma'am." Two pool pieces open in
his mouth from rows 2 and 4: *Cow Tippers* ("My Cow Tippers, ma'am. I'd hold on to something.") and *Rodeo Clowns*.
A run that meets either first has him chatting beside the cab, and then arriving. That is 415 of 1000 sampled runs
(*Cow Tippers* 302, *Rodeo Clowns* 160). The gate passes because he is met in the intro.

Ways to mend: stand both pieces no lower than row 7, or give their way in to Clinker. Act 2 does not have the fault:
its midpoint opens "Here he comes again."

### 3. Act 3 has no pun name (`LN211`)

The owner: "there are a lot of cow puns." The document keeps the Devil silent in Act 3 and says "the names still
pun". They do not. Of Act 3's eighteen scene titles none is a pun (*The Night Herd* is the trade's own term). A
sampled run meets a median of 13 pun lines and 6 pun names over 42 scenes: 6 and 4 in Act 1, 4 and 2 in Act 2, 3 and
0 in Act 3. The silence costs the lines, and that is a reading (below). It does not cost the names: the Devil named
everything, and his signs still stand.

Way to mend: pun names for Act 3's pool and cold opens, as Acts 1 and 2 have them.

### 4. "Boss" means two things

The chart's key says Boss for the end of each act's line. Twelve lines call the Devil "the Boss". In Acts 1 and 2 the
stop marked Boss is not him. A player who has just read "That's the Boss coming up on the black horse" reads the
chart's last stop as the Devil. Either his hands call him something else, or the key does. The key's words are T7's.

### 5. Seven lines to say again

This seat has read the plan, so WORDS does not let it judge a line: it hears what was meant. These are for the fixer's
ear and the cold read, and none blocks.

| Where | Line | What is heard |
|---|---|---|
| *The Bum Steer, Sorry* | "The Boss paid me scrip to send you wrong. Here's a true one." | "one" has nothing before it in the scene. The title reads as a label from the workshop |
| *The Auditor* | "Every car's a charge, ma'am." | Built to hold the plan's price on a long train. An auditor says "There's a charge on every car, ma'am." |
| *The Company Town*, the close | "Is it over? I've been walking that wheel since the day we came down." | The second sentence is Buck's from the call, word for word. Bright stops at "Is it over?" |
| *The Last Offer*, then *Somebody Has To* | "He's not joking any more." then "It's too quiet. He's always had a joke for everything." | Clinker tells the turn twice, on two screens running. The picture has already shown it |
| *Heelers* | "They go for the back wheels, the way they'd go for a cow's heels." | He is explaining a heeler to a cow |
| `shop/act-3` | "This is my last stop for trade, dear." | Said at every Shop stop of Act 3, it is true only at the last |
| *At the Rim* | the title | It plays at row 6. The rim is the end of the line, and the boss closes on "There's the rim!" |

### 6. Four statements in the document that are not so

- Section 1: "No identifier carries either." The bible's keys carry neither, and a test holds that. The game's id,
  `last-train`, carries two of the title's words, and it names the folders, the run and the lanes. The id is the
  base's, from `yard new`. Say what is held: no key of the bible.
- Section 15: "the names still pun" in Act 3 (finding 3).
- Section 7.1: Buck speaks "in none after row 10" (finding 1).
- Section 8: "each is under" the budget of 50 words. The intro is 59. The budget is the cutscenes', and they are
  under it.

One more, in the synthesis report: the other model's two jokes are "said again in this session's words". The first
sentence of one is its own, word for word: "They sent me to Lost and Herd once."

### 7. One name is a working performer's

*Bob Wire* is the stage name of a working country musician in Montana, by a web search on 2026-12-13 (a Montana
Press interview; a music catalogue lists the name under Country). The game sends him up in nothing, and "bob wire" is
also how barbed wire is said in the West. The document says the stage's new titles were not searched. Rename it, or
keep it and say why. The search found no work titled *Lost and Herd*, *Right of Whey* or *Pasture Due*.

### 8. Two facts for T3 and A1

- **`L23`.** Outside the cold opens, Act 3's pool holds one plain fight of each mark: *The Night Herd* (Ahead), *The
  Hounds* (Alongside), *Coyotes* (Aboard). A train built against one kind of trouble has one fight to pick. A3 or A1
  needs more cases a mark, or a case dealt to more than one stop.
- **`L75`.** Four ways in speak of a race: *The Yard Gate*, *The Rail Gang*, *Burning Ties*, *The Burning Trestle*.
  The story counts nothing down. T3 must not build these as a count of turns.

## The owner's rows, one by one

| Row | Verdict | Where, or what |
|---|---|---|
| `L5` | answered | 6.5 and `screens.json` follow the reference, read for why. One hero, one pool. The other deckbuilders are the research's |
| `L13-story` | answered | The outline exists before T3. Section 13 hands T3 things by name and asks no rule |
| `L32` | answered | Built on the research; every name run through its list |
| `L80` | answered | 6.5 gives the makers' reasons. No figure is quoted |
| `L111` | read another way | Reading 11 |
| `B5.14-seams` | answered | 8.2, 8.3: a closing, a heal (full, nearly full on Hard), a card, an opening, the cab, then the first fight. No fight follows the last boss |
| `B5.14-outline` | answered | Section 4: five recurring people, each with a want, a fear and a placed line |
| `B5.14-boss-reason` | answered | 3.3: Buck taken, Bright in the wheel, her name taken. Each is seen before its fight |
| `B5.14-pieces` | partly | The gate passes. Two orders a run can meet read wrong: findings 1 and 2 |
| `B5.14-villain` | answered | 3.2: he sends both bosses in his own words |
| `B5.14-tease` | answered | 7.4: one hint in Act 1, two in Act 2, each with its plain reading |
| `B5.14-optional-pays` | answered | 23 steps, each pays at once |
| `B5.14-hook` | answered | A comic premise over a straight stake. The engine is traced to the field |
| `L14` | answered | Three sentences; one spine an act; four linked pairs. A sampled run reads about 1200 words, against about 2000 in the third game's bible |
| `L15` | answered | Pools of 16, 12 and 10 |
| `L23` | partly | Every fight has a mark in `chart`. Showing it waits on `T2-trouble-mark`, what it changes is T3's, and Act 3 is thin (finding 8) |
| `L75` | answered | Nothing counts down. Finding 8 is for T3 |
| `P17` | answered | The synthesis report ends on done and open. So does this one |
| `B5.14-tone` | answered | 5.3. The slaughterhouse is said once, in the owner's caption |
| `B5.14-office` | read another way | Reading 14 |
| `B5.14-optional-list` | answered | Scrip 8, a card 6, a tip 5, healing 4 |
| `B5.27-run-page` | answered | 6.1: the Devil's chart, with the way taken in soot and a red disc on each way shut |
| `B5.25-kind` | answered | The theme names no game. It is a deckbuilder on a train in its stops, its verbs and its reason never to stop |
| `B5.26-send-up` | answered | Nothing real is sent up. One name to look at: finding 7 |
| `B5.17-hook-swept` | answered | The title is unchanged and the hook is new, so nothing is swept yet |
| `LN210` | answered | The intro's three captions are his sentence, every word, and a test holds it. Reading 10 |
| `LN211` | partly | Acts 1 and 2 are full. Act 3 is not: finding 3, and readings 1 and 2 |
| `LN213` | answered | Clinker says it as given, a line of its own, dated in the bible. Readings 3, 4 and 5 |
| `LN220` | answered | The three bosses by his names, each doing what he said; a test holds the names. Readings 6 to 9 |

No row is contradicted.

## Readings to overrule before they are built

Each is a place where the story chose what the owner's words mean. All are defensible. He may still want another.

| # | His words | Read as | To overrule |
|---|---|---|---|
| 1 | "a lot of cow puns" (`LN211`) | One mouth at a time. Daisy never puns. The Devil is silent for all of Act 3, so that act has three pun lines | Give the Devil lines in Act 3, or let Daisy make one |
| 2 | "a lot of cow puns" (`LN211`) | Any kind but meat, leather, the slaughterhouse, mad cow disease, a sacred cow, and "cow" as an insult | Name a kind to open |
| 3 | "pick up damned souls" (`LN213`) | The damned are cattle, and only cattle | Say who else is in Cow Hell |
| 4 | "don't stop for anything" (`LN213`) | She slows to a walk at every stop and never stops. At the end she does stop, the fire is let out, and the engine never runs again | Let the engine steam on in the last picture |
| 5 | "pick up damned souls" (`LN213`) | A kind of stop of its own, taken in place of another, and a count of the herd on the top bar. What a head does in a fight is T3's | Decline asks `T2-scene-stop` and `T2-herd-count`: it is then a prize stop with a line |
| 6 | "steals your rearmost carriage" (`LN220`) | It lifts the back car away in a scene before the fight, with a friend in it. "No line promises it back": T3 may make the loss last the run | Say whether a carriage lost for the run is wanted |
| 7 | "A rival train" (`LN220`) | The Devil's own train for catching runaways, driven by his Hangman. It is no rival crew | Give it a crew of its own |
| 8 | "manufactures increasingly dangerous enemies" (`LN220`) | It makes them across the whole act: Model One as a first fight, Model Two as a hard one, the newest at the boss | Keep the making inside its fight |
| 9 | "The Devil Himself: Riding a magnificent black horse alongside" (`LN220`) | He rides beside the train in all three acts, a man's size and punning. In Act 3 he is silent and as tall as the engine | Drop the size: the synthesis names the three places |
| 10 | "You are a cow" (`LN210`) | Daisy, a brown-and-white dairy cow on four legs, whose name the Devil takes: lot nine hundred and four | Name her |
| 11 | "a story transition as to why we're going from these scenarios to each other" (`L111`) | A way out closes its own fight, and 18 of the 45 are a picture with no words. What joins one stop to the next is the chart | Ask for a spoken way out on each |
| 12 | "You get to build this one." (`LN209`) | Four pool names and two jokes come from the other model's draft, one sentence of it unchanged | Have them written again |
| 13 | The method's kit (default 6) | Dropped. The herd a run picked up is its count, and it stands in the last picture | Take the fourth draft's crew for the bridge |
| 14 | "both the study and the rest should be in your office" (`B5.14-office`) | Home is the cab and offers nothing. Every service is a stop on the chart. A row of water towers stands before every boss on every line, so that one costs no other stop | Put the rest and the upgrade in the cab |

## The other checks

| Check | Verdict |
|---|---|
| The hook is one sentence in `game.json` beside the title | Yes. It is the same sentence as in `## On one page` |
| No identifier in code or content carries the title or the hook | The bible's keys: none, held by a test. The content is still the scaffold's. The game's id carries two of the title's words: the base's, reported in finding 6 |
| `## On one page` agrees with the story | Yes, bullet by bullet, against sections 3 to 8 and the bible |
| Every name passes the research's list | Yes: no match on the seven files but the known line. The rows read by eye hold. One name for a search: finding 7 |
| The screen list marks every line of both parity tables | 15 of 15 of the reference's. The research owes no second table: the theme names no game |
| Every line reads aloud as its speaker would say it | 169 lines with words, read aloud. Seven to say again: finding 5 |
| No verdict or note asks a line to carry a fact or name a thing | None does. The rows judge sent one draft's list of facts back for that fault. Two comments in the bible tell a line by the fact in it ("It names what ended, in his mouth."), and both lines are ones their speakers would say |

## Late notes

Read at the start, at each append to my notes and before this report: `LN209` to `LN225`, 17 rows, unchanged.

| Row | Status | How, or why |
|---|---|---|
| `LN209` | not mine | Placed at T0. The story's use of the other model's draft is reading 12 |
| `LN210` | taken | Held the intro to it: answered |
| `LN211` | taken | Held the names and lines to it, by act: partly, finding 3 |
| `LN212` | not mine | Balance is T3's and later |
| `LN213` | taken | Held the call and the ending to it: answered, with three readings |
| `LN214` | not mine | T3's mechanic |
| `LN215` | not mine | T3's mechanic |
| `LN216` | not mine | T3's example cards |
| `LN217` | not mine | T3's example cards |
| `LN218` | not mine | T3's mechanic |
| `LN219` | not mine | Placed at T3. The story's marks are read under `L23` |
| `LN220` | taken | Held the three bosses to it: answered, with four readings |
| `LN221` | not mine | The look is T6's |
| `LN222` | not mine | T6's |
| `LN223` | not mine | T3's |
| `LN224` | not mine | T3's |
| `LN225` | not mine | A verdict on the pitch |

## Asks

One filed, to the harness: `T2-away-span`. The story lint cannot say that a person is away between two scenes, or
give a piece a last row, and its sampler deals no stop after a row's scene. So the gate read 119 and found nothing
where findings 1 and 2 stand.

The synthesis's four stay open: `T2-scene-stop`, `T2-herd-count`, `T2-trouble-mark`, `T2-names-parity-row`.

## Done

- The synthesis and the bible held to every row this brief names, with a verdict each.
- Fourteen readings listed, each with how to overrule it.
- The six other checks made.
- Eight findings, three of them the gate's.
- One ask filed.

## Open

- The Pick-up and Unknown stops wait on `T2-scene-stop`.
- The herd as a count waits on `T2-herd-count`.
- The trouble mark waits on `T2-trouble-mark`.
- The names list's one line waits on `T2-names-parity-row`.
- A check that can see findings 1 and 2 waits on `T2-away-span`.

## Not done

- The cold read has not read these lines. This seat knows the plan.
- Only five of the stage's names were searched on the web: *Bob Wire*, the Cash Cow, *Lost and Herd*, *Right of Whey*, *Pasture Due*.
- The game's id is left as it is.
- The whole-game loop was not run: it is the integrator's.
