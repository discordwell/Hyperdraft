# T2 r2 p0, referee: the story, held to the owner's rows

Stage T2 (story, cast and world) of `only-skating`, round 2, the round the owner sent back for its words (LN494).
Lane: gameplay. Paths are from the lane's root or the run folder. Written 2026-12-19. I changed no file in the lane.

Read whole: `docs/yard/only-skating/story/synthesis.md`, `yard/games/only-skating/bible/story.ts`,
`bible/screens.json`, `bible/owner-words.json`, `game.json`, `test/story.test.ts` (the round's tests),
`docs/yard/only-skating/words/VOICE.md`, `docs/yard/harness/WORDS.md`, the synthesis's report, round 1's referee,
BRIEF 5.39 and 5.53 to 5.57, `run/late-notes.md`, and the research's belongs rows for the collector, the metal dead,
the knights and the tagline. Read in part: the three judges' reports, for what each asked of the synthesis.

## Verdict

No owner row is contradicted. The gate passes: 16 of 17 checks, all five gates. The lines are written again, and
they read as people talking. The counts the synthesis gives hold: 125 lines and 11 story strings, 1,084 words, where
the build had 1,504.

Three findings go to the fixer. The worst is a design, not a line:

1. The document gives Lord Alabaster a staff taller than he is, with a lit blade. The research's list bars exactly
   that for the theme's collector, and round 1's lord had none.
2. A new test pins Velvet's wording so that a fact is in it.
3. Eight small faults in lines and picture notes. Two are false on some runs.

Seven items are data for later stages. Two readings of the owner's rows are worth his eye before they are built
(section 5).

## 1. Checks run

| Check | Result |
|---|---|
| `pnpm yard check --stage T2 --game only-skating`, in the lane | 16 of 17 pass; the five gates pass. `story.seams` (advisory) fails on the pack, not the bible (tuning 1) |
| The game's fast tests (`games/only-skating/test/`) | 31 files, 521 pass |
| Typecheck of the pack and its tests | No error |
| The research's own tests | 23 pass |
| `names.py lint --research` | Exit 0 |
| `belongs.py lint` | Exit 1, on 11 rows that match a common word alone. The lane's base gives the same 11, so none is this round's. The synthesis's report says it exits 0 |
| `belongs.py check` over `bible/story.ts`, `game.json`, `bible/owner-words.json`, `words/VOICE.md`, `content/intro.ts`, `content/act2.ts` | No hit |
| `belongs.py check` over `bible/screens.json` and the synthesis | Row founder-19 twice in each: the founder table's own two row names, as in round 1 |
| Both parity tables against `bible/screens.json`, by a script | 15 and 24 rows, 39 marks, none unmarked, none extra; every `changed` and `absent` gives its reason |
| The bible counted by a script | 44 fights; 35 end on a picture, 5 on Scuff's shout, 4 on a foe's word; 5 zine notes |
| The client's tests, run once | 10 of 199 fail, as the synthesis's report says (asks `T2-lane-art`, `T2-client-pins`) |

## 2. The things the brief asks besides the rows

| Asked | Verdict | What I found |
|---|---|---|
| The hook is one sentence in `game.json` beside the title | Met | The owner's sentence, to the letter, with no full stop. A test holds it |
| No identifier in code or content carries the title or the hook | Met for the bible | No bible key carries a title word, and the new hook shares no word with a key. Ten string paths (`gods/...`) and the party key `collectors` still carry a cast word; a test lists the ten as waiting on ask `T7-story-ids`. The pack and the client name things by cast (`SCUFF`, `VELVET`, `owing`, `Zine...`): other stages' files. The game's id is the title's words and is the harness's |
| `## On one page` agrees with the story | Met | Read line by line against the bible. The drop is where the bible has it. One loose word: "Everyone who bought from them pays on screen", and the lord, who buys last, is not shown paying |
| Every name passes the research's list | Met for names; one look row is not | No name hits a row. The lord's staff meets the look row xenos-22 (finding 1). No check reads a look row |
| The screen list marks every line of both parity tables | Met | 39 of 39. The marks agree with the story. The opening choice's mark waits on LN545 (tuning 3) |
| Every line reads aloud as its speaker would say it | Mostly | Every line and string read. Finding 3 lists what fails or wobbles. I have read the plan, so by WORDS I am no cold reader: the cold read at T7 judges every line |
| No verdict or note asks a line to carry a fact or name a thing | One test does | Finding 2. No judge's note does: each judge faults lines that are "there to name" something |

## 3. Findings for the fixer

Worst first. Each fails this brief's own words.

### 1. The lord's staff is the theme's collector's (worst 2)

Synthesis section 4: Lord Alabaster is "a tall, thin skeleton of dark, ancient metal in a frock coat, with a lens on
a chain and a staff taller than he is, its blade lit". Section 12, to T6: "The Attendants and their lord carry
staves with a lit blade".

The research's row xenos-22 (`docs/yard/only-skating/research/belongs/xenos.json`) gives the look of the theme's
collector as "a richly adorned skeletal metal overlord ... carrying a staff", and says what this game does instead:
"the collector's design of the game's own (LN270), with no adorned Necron overlord and no such staff". Round 1's
lord was a silver skeleton in a frock coat with a lens and no staff. This round made him dark metal and handed him
one. LN270 is the owner's, kept: the collector has a design of his own.

LN520, LN524 and LN526 ask for weapons in the hands of the metal dead, and LN526 names staves. Those are the
Attendants, and their staves stand. The lord fights with nothing in his hand: the pool's floor heaves when he buys
from Velvet. T6 is drawing from this hand-off now, so it is worth mending first.

Fix: take the staff out of the lord's hand in sections 4 and 12. He keeps the coat, the lens and the gloves. The
bible needs no change: no line or picture of it gives him one. While there, say that the Attendants' lit cores are
not green: row xenos-29 gives green-lit machines to the theme's setting, and the story names no colour.

### 2. A test pins a line so that a fact is in it (worst 1)

`test/story.test.ts`, "has the salesman name the way out of a debt by an example, at the first home": it passes only
while a line of Velvet's holds the words "something good, like a seven-twenty". The line is the synthesis's, not the
owner's. WORDS says the bible's lines are rewritten when a later stage puts them on a screen, and that a sentence
written so that a check passes is the fault the page exists to stop. The cold read's fixer at T7 could not say this
line again without failing the test.

Fix: hold LN523 from the other side. No line or string gives the 720 as the only way out of a debt. The fact itself
is held by the scene's `states`, which a picture may carry.

### 3. Eight small faults in lines and picture notes (worst 1)

| Where | Line or note | Why | A person would say, or the fix |
|---|---|---|---|
| `gods/offer/act-2` | "we can give you a little more air. we'll take it out of you later." | Said at every Rest of Act 2. A Rest shows two gifts of five, so it names Air where Nerve and Luck are shown. Carried from the build | "we can give you a little more. we'll take it out of you later." |
| `a1-boss` | Scuff: "All I've got is a board and a zine." | The bar counts her coin, and the Levy take it in fights. The base had "I've got a board and a zine.", which T7 mended for round 1's finding 6 | The base's line |
| `a3-ditch`, way in | The zine: "This concrete ditch is older than any skatepark." | The voice page keeps a note only for a warning or a dare. This is neither | Cut it. The picture is the way in |
| `a3-ledges`, way in | The zine: "This plaza has a hundred ledges. Skaters used to get thrown out of it every day." | The second sentence is history, not a warning | Keep the first sentence, or cut the note |
| `a1-bells` | The zine: "Ring one on your way down." The trick: "Ring every bell on the way down" | The dare and the trick ask for two different things | One of the two |
| `a2-late` | The Cook: "Bring her here and there's a leg in it for you." | The voice page's own wrong list bars a joke about what the Greedyguts eat. Wheels's legs are told in the scene before. Carried from the build | A reward that names no cut of her: the first bowl, say |
| `a2-late`, picture notes | The Cook shouts "through cupped hands, from the camp", and in his next line is "picking him up by his bib" | Far and near in one scene, with nothing between | One place for him |
| `a2-pots`, picture note | "cooks stirring them with shovels" | LN520: what a figure holds reads as what it is. They are the fight's party, and the test's list has no shovel | Spits, which their glance already gives them |

One more for the cold read, not for the fixer: `a1-orders`, "Nothing in this city moves without orders. Stand
still." is the party's want said as a creed. It is in character for a zealot, and it is carried from the build.

## 4. Data for later stages

| # | For | Worst | What |
|---|---|---|---|
| 1 | T4 | 2 | The pack deals an act's first fight straight after its opening, with no page between. `story.seams` lists it for both seams, and B5.14-seams says no forced fight follows a boss. The bible's seams have the page first (ask `T7-act-seams`, open) |
| 2 | T4 | 1 | The pack places no fight's way in: every case has `opening: null`, and a close shows only where Scuff says it. Four fights are pictures both ways (`a1-pilgrims`, `a1-walker`, `a2-pots`, `a2-road`), so they open and close on nothing until something draws them |
| 3 | T3 | 1 | LN545 asks for three parts at the opening choice. The story and the mark still say two, by test. That test also hard-codes "a third wrapped" and a count of two, so the pack, section 6.4, the mark and the test change together. Whether the gods' wrapped gift still lies beside the three is not settled |
| 4 | T4 | 1 | Act 2's tip (`a2-pots`, row 7 at the lowest) points at the Huntsman (row 5 at the lowest), who may already be behind her. Point it at whichever hard fight stands on a later row, or pay coin |
| 5 | T3 | 1 | Hard fights are three, two and one by act, as in round 1. Two more are written and offered (*The Kitchen Hands*, *The Unbending, Kept*), and a sixteenth party (the Lantern Men). L23 and LN273 both want them taken |
| 6 | T6 | 1 | The knights' glance is "as tall and narrow as a cathedral's pillars". LN519 asks for the trope's weight more directly, and a player knows this trope by its bulk. The silhouette is T6's to settle inside LN281's barred cues |
| 7 | T7 | 1 | The voice page's list holds "bowl" and "ledge", and the pack marks map stops "Bowl" and "Ledges". If the cold read counts a stop's mark as a control's words, it refuses the list |

The pack's files still call the Bought `owing` (the foe's key, `fightOwing`, `BAIL_OWING`). The synthesis left
them so the mechanic's hash would not move. T3 or T4 renames them as it goes round.

## 5. Readings the owner can overrule before they are built

Each reads a row its own way. I find every one defensible. The first two are new this round and go to the stop
page. The rest he has seen: they stood in the build he played, and he faulted none.

1. **The 720 is still the one god trick the story shows** (`LN522`, `LN523`). It is painted on the Deep End's wall in
   the intro and at the pool, it is Velvet's example, and it is the one Ultimate the hand-off to T6 describes. The
   class is told only as "something good". He said the agents hewed too closely to his example. This is the story
   keeping it as the famous one. To overrule: paint more than one trick on the wall, or let the wall show whatever
   kind this run is built on.
2. **Most fights now end without a word** (`L111`, against `LN494`'s "or is cut"). 35 of 44 ways out are pictures,
   and nothing draws a picture as a fight ends, more so with no flat picture made this round (LN527; ask
   `T2-close-picture`). Until something does, those fights end on nothing. To overrule: give more fights a spoken
   way out, as the buildable judge asked.
3. **The description is another setting's tagline with one word changed** (`LN535` over `LN274`, `B5.26-send-up`).
   His later, exact row asks for it, and BRIEF 5.56 records it with no decline. The research's row was narrowed to
   let it pass. It is said nowhere else, and a test bars "grim darkness" from every line. Not a question for him:
   only the session's limit of 5.39 would overrule it.
4. **His line is said at every debt let go, by any Ultimate** (`LN264`). `LN498` and `LN533` make the 720 one of a
   class. It is still heard only by a run that owed.
5. **The gods speak in lower case throughout**, since his line does (`LN264`).
6. **The Bought hand her a debt she did not take** (`LN262`). The built foe already pushes one on her unless she
   lands on him. The story now gives that as the party's want, though the send-back says the parties' wants stand.
7. **Fifteen parties, and no sixteenth** (`LN273`). Two judges of three took the Lantern Men. They are offered to T3.
8. **Carried from round 1:** the villain is a salesman who is never fought (`B5.14-villain`); no rooms that are only
   a scene (`L5`); no session clock (`L75`; his ask `T1-session-clock` is open); "booty" said deadpan (`LN259`); "his
   lawn" is every great skating ground (`LN261`).

## 6. The owner's rows, one by one

Verdicts: **answered** (where), **partly** (what is missing), **contradicted** (how), **read another way** (which
way, in section 5). None is contradicted.

### Rows for this stage

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L5` | answered | 6.7 and section 9: the reference's run and its 15 screens, marked; one skater, one pool. The shop's reason is added (LN538) |
| `L13-story` | answered | The outline stands from round 1, and T3 has not gone round. Section 12 hands T3 wants and no rules |
| `L32` | answered | Built on T1's research. One of its rows was narrowed by this stage, for the description (reading 3) |
| `L80` | answered | 6.7 reads the map, the services, the scene rooms and the shop for why |
| `L111` | partly | Every fight has a way in and a way out in the bible, and two seams join the acts. Missing: 35 ways out and 4 ways in are pictures nothing draws (reading 2, tuning 2) |
| `B5.14-seams` | answered | The bible's seams: close, rewards, closing, heal, act card, opening, the page, then a fight she sets out to. The pack is behind it (tuning 1) |
| `B5.14-outline` | answered | Ten recurring people, each with a want, a fear and a line that plays |
| `B5.14-boss-reason` | answered | Each reason is seen before its fight: the shop, Nibs, the pool |
| `B5.14-pieces` | partly | Each piece names only what the spine has shown by its row; I read each. The home reads either side of the stash. Missing: two lines false on some runs (finding 3, rows 1 and 2) |
| `B5.14-villain` | read another way | Reading 8 |
| `B5.14-tease` | answered | 7.4: five hints, each with its plain reading in the scene, then the turn |
| `B5.14-optional-pays` | answered | 14 optional tricks, each a thing done, each paying at once |
| `B5.14-hook` | answered | One session in one pool, against a war. The zine carries it from the intro to the last page |
| `LN266` | partly | No name of the theme's setting anywhere. Missing: one design cue (finding 1) |

### Lines this stage carries

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L14` | answered | A premise in three sentences; one spine an act; two follow-up pairs an act |
| `L15` | answered | A fixed spine an act; pools of 14, 11 and 9 |
| `L23` | partly | Each fight has a party and a spot's shape. Missing, as in round 1: the map cannot show them (ask `T2-party-mark`), and hard fights are thin (tuning 5) |
| `L75` | answered | No line, picture or string counts down. The lord's threat is a condition, and the carts wait through the Rest row |
| `P17` | answered | The synthesis's report ends with done and open and offers nothing. So does this one |
| `B5.14-tone` | answered | The gods' price on a body and the brutes' appetite are each touched lightly. One line leans on it (finding 3, row 6) |
| `B5.14-office` | answered | Rest, Shop and Stash are stops of every page, each in place of a fight; home holds no service |
| `B5.14-optional-list` | partly | Card 7, healing 3, coin 2, a tip 2, all from his list. Missing: Act 2's tip may point behind her (tuning 4) |
| `B5.27-run-page` | answered | 6.1: the zine's double page, with the way taken, the ways open and the ways shut |
| `B5.25-kind` | answered | Every verb, place and goal is skating's, in a grim dark far future of its own |
| `B5.26-send-up` | read another way | Reading 3. Nothing else of the theme's setting is taken |
| `B5.17-hook-swept` | answered | The old hook is in no file of the pack, the bible, the client or the voice page. The shell's title reads the manifest. It stays in the drafts, the reader cache and the run's record |
| `LN258` | answered | A cathedral city at war, a front, a dome. She is on a board in every picture |
| `LN259` | answered | The Levy want her loot and call it booty; Tolley follows her through three acts |
| `LN260` | answered | The Greedyguts want to eat her; Suet the Cook is Act 2's boss |
| `LN261` | answered | Lord Alabaster wants her off every ground he counts as his. No lawn |
| `LN262` | answered | Offered at the stash and every Rest, refused with a line, given first, collected before the run ends. Wheels says it never ends well |
| `LN264` | answered | To the letter, in his lower case, dated, in `strings` and `owner-words.json`. Where it is said is reading 4 |
| `LN268` | answered | No notice anywhere; a test reads every line for one |
| `LN269` | answered | All five tropes are here, each with a glance of the game's own. The knights now stand on three pictures every run sees. Their silhouette is tuning 6 |
| `LN270` | partly | His name is his own, and the theme's is nowhere. Missing: his design took a cue the research bars (finding 1) |
| `LN273` | read another way | Reading 7 |
| `LN309` | answered | The title is not changed |
| `LN494` | answered | Every line written again. No sentence joins three clauses with "and"; none ends on a saying. What is left is finding 3 |

### The send-back's rows, and the late notes placed here

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `LN505`, `LN506` | answered | A test holds eighteen of the build's lines out, and the manner |
| `LN534`, `LN543`, `LN535` | answered | The description says one thing, and it is his sentence. The quoted hook is gone |
| `LN497` | answered | No trick is renamed, and the story names no card |
| `LN498`, `LN509`, `LN521`, `LN522`, `LN533` | answered | The way out is a class in the facts, the marks and the hand-off. No line reads out a rule. What the story still shows is reading 1 |
| `LN500`, `LN501`, `LN502` | answered | 6.8 and four marks: riding on keeps every trick and costs health. No line speaks of a fall that loses the line |
| `LN496`, `LN503` | not the story's | The Combat mark says hover and click. The gesture is T7's |
| `LN518`, `LN519`, `LN520`, `LN524` | answered, for the story's part | Each place has a dark ground and small warm lights. Every party holds a weapon of its kind. One shovel is left in a picture (finding 3, row 8) |

## 7. Carried and dropped, checked

The synthesis says what it carried from round 1 and what it dropped. I checked both lists against the bible and the
base. They hold, with two things to add:

- **Changed, not carried:** the Bought's want (reading 6), and the lord's design (finding 1).
- **Dropped without being named:** T7's mend of "I've got a board and a zine." (finding 3, row 2).

## 8. Late notes

Read at the start, at each append to my notes, and before finishing: 118 rows, LN257 to LN546, unchanged throughout.

| Row | Status | How, or why |
|---|---|---|
| LN257 | not mine | The game was started at T0 |
| LN258 | taken | Held the world and the hero to it: answered |
| LN259 | taken | Held the Levy and the sergeant to it: answered |
| LN260 | taken | Held the Greedyguts and Act 2's boss to it: answered |
| LN261 | taken | Held Lord Alabaster to it, act by act: answered |
| LN262 | taken | Held the offer to it: answered |
| LN263 | taken | T3's rule. Checked that the story tells the way out before she owes, as a class, in no line that reads out a rule |
| LN264 | taken | Checked the line to the letter in `strings`, `owner-words.json` and the test; where it is said is reading 4 |
| LN265 | taken | Checked that no choice gives a maker's objection as its reason |
| LN266 | taken | Ran the names check and read the look rows by hand: finding 1 |
| LN267 | not mine | The finish is T6's |
| LN268 | taken | Read every line and string for a notice: none |
| LN269 | taken | Held each of its five tropes to the spine and its glance: answered; the knights' silhouette is tuning 6 |
| LN270 | taken | Checked the collector's name and design against the research's rows: finding 1 |
| LN271 | not mine | T6's |
| LN272 | not mine | T6's |
| LN273 | taken | Counted the parties and their fights; reading 7 |
| LN274 | taken | Read every name and want as a role under the game's own name; the description is reading 3 |
| LN281 | taken | Found the knights on three pictures every run sees, with none of the barred cues in their glance |
| LN282 | taken | Checked T7's mends are carried: one rule for the opening choice, the knights, the Cook's name. One was undone (finding 3, row 2); the ten string paths wait on `T7-story-ids` |
| LN283 | taken | Checked both mends in the bible: the cart's board, and one drop as the last fight opens |
| LN314 | not mine | T7's |
| LN315 | not mine | T3's |
| LN316 | not mine | T3's |
| LN317 | not mine | T3's |
| LN318 | not mine | T3's |
| LN319 | not mine | T3's |
| LN320 | not mine | T3's |
| LN321 | taken | Checked the offer can be refused in every act, with a line of the gods' for it |
| LN322 | not mine | T3's |
| LN323 | not mine | T3's |
| LN326 | not mine | T3's |
| LN324 | not mine | T3's |
| LN325 | not mine | T3's |
| LN327 | not mine | T3's |
| LN329 | not mine | T7's |
| LN331 | not mine | T7's |
| LN343 | not mine | T7's |
| LN344 | not mine | T4's |
| LN345 | not mine | T4's |
| LN346 | not mine | T5's |
| LN347 | not mine | T5's |
| LN348 | not mine | T5's |
| LN349 | not mine | T5's |
| LN350 | not mine | T5's |
| LN351 | not mine | T5's |
| LN352 | not mine | T5's; the hand-off gives T3 each party's want as it changes the turn |
| LN353 | not mine | T5's |
| LN358 | taken | `research.names-searched` passes and `names.py lint --research` exits 0 |
| LN361 | not mine | A1's |
| LN369 | not mine | T7's |
| LN372 | not mine | T7's |
| LN373 | not mine | T5's |
| LN391 | not mine | A3's |
| LN392 | not mine | A6's |
| LN393 | not mine | A1's |
| LN396 | not mine | A6's |
| LN397 | not mine | F3's |
| LN398 | not mine | A6's |
| LN404 | not mine | T7's |
| LN406 | not mine | G2's |
| LN407 | not mine | G1's |
| LN410 | not mine | J2's |
| LN492 | not mine | Where builds run |
| LN493 | not mine | G1's |
| LN494 | taken | Read every line aloud and against the test: answered, with finding 3 |
| LN505 | taken | Checked the build's lines are gone, by the test's list and by reading |
| LN506 | taken | Counted: no sentence with two "and"s; read for sayings: none |
| LN495 | not mine | T4's |
| LN496 | not mine | T7's; the Combat mark says it |
| LN497 | taken | Checked no trick is renamed and no line names a card |
| LN498 | taken | Checked the way out is a class in the facts, the marks and the hand-off |
| LN499 | not mine | T3's |
| LN500 | taken | Checked no line or mark speaks of a bail that loses the line |
| LN507 | not mine | T3's |
| LN501 | taken | Checked 6.8 and the marks: riding on keeps the line |
| LN502 | taken | Checked nothing in the story makes a ride a penalty |
| LN503 | not mine | T7's |
| LN508 | not mine | T7's |
| LN504 | not mine | A3's tuning. No line names the 540 or any card |
| LN509 | taken | Checked Ultimate is in the marks and off the voice page's list |
| LN510 | not mine | T3's |
| LN511 | not mine | T3's |
| LN512 | not mine | T3's |
| LN514 | not mine | T3's |
| LN513 | not mine | T3's |
| LN515 | not mine | T3's |
| LN516 | not mine | The hosted ask |
| LN517 | not mine | The session's Codex |
| LN518 | taken | Read each place's ground and light: dark, with small warm lights |
| LN519 | taken | Read each party's glance; the knights are tuning 6 |
| LN520 | taken | Read every glance and picture for what is held: one shovel (finding 3, row 8) |
| LN524 | taken | The Attendants hold staves with a lit blade; their lord should not (finding 1) |
| LN521 | taken | Checked the story leaves each kind's build to T3 and promises each its own top trick |
| LN522 | taken | Reading 1 |
| LN523 | taken | Reading 1, and finding 2 for the test that holds it |
| LN525 | taken | Checked the facts, lines and hand-offs tell a class |
| LN526 | not mine | T6's; read for finding 1 |
| LN527 | not mine | T7's; it bears on reading 2 |
| LN528 | not mine | T7's |
| LN529 | not mine | T3's |
| LN531 | not mine | T3's |
| LN530 | not mine | T3's |
| LN532 | not mine | T3's |
| LN533 | taken | Read as one rule with LN498, LN509, LN521 and LN522 |
| LN534 | taken | The description says one thing |
| LN543 | taken | The quoted hook is in no file a player reads |
| LN535 | taken | Checked `hook` to the letter, the test, `owner-words.json` and the research's row; reading 3 |
| LN536 | not mine | T7's |
| LN537 | not mine | T7's |
| LN538 | not mine | T3's |
| LN539 | not mine | T7's |
| LN540 | not mine | T3's |
| LN541 | not mine | T1's |
| LN542 | not mine | T3's |
| LN544 | not mine | T3's |
| LN545 | not mine | T3's; what the story must change with it is tuning 3 |
| LN546 | not mine | T3's |

## 9. Decisions

- **LN535 is held as answered, and the description is not sent to the stop page.** Alternative: a finding against
  LN274 and B5.26-send-up, or a question to him. Evidence: his row is later and exact, BRIEF 5.56 records it with no
  decline, and he has asked not to be stopped over a name in a game's words. Overrule: the session, under 5.39.
- **The lord's staff is a gate finding, not a reading.** Alternative: a reading under LN519, which asks for the
  setting called to mind more directly. Evidence: the research's row says "no such staff" in so many words, LN519
  itself keeps the designs the game's own, and LN526's staves are the Attendants'. Overrule: keep the staff and say
  so in the research's row.
- **The test on Velvet's wording is a gate finding.** Alternative: read it as LN523's regression test and leave it.
  Evidence: WORDS, on a line kept so that a check passes. Overrule: keep the test.
- **Only two readings go to the stop page.** Alternative: all eight. Evidence: the others stood in the build he
  played, and he faulted none. Overrule: ask them too.
- **I filed no ask.** This seat writes its report and its notes only.
- **The game's id carrying the title is not held.** The id is the harness's and came first.

## Done and open

**Done.** The synthesis and the bible held against every owner row this brief names and every late note; the gate,
the tests and the names checks run; both parity tables matched to the marks; every line read aloud; three findings
for the fixer, seven for later stages, and the readings listed.

**Open.**

- The gameplay loop's client step is red in this lane: nine tests read an art run the lane does not hold, and one
  wants the loss line this round cut (asks `T2-lane-art`, `T2-client-pins`). The stage's end will meet it.
- `story.seams` lists the pack's seams until T4 places the page before each act's first fight (ask `T7-act-seams`).
- 35 ways out are pictures nothing draws (ask `T2-close-picture`).
- Ten string paths and one party key carry a cast word (ask `T7-story-ids`).
- No line has been judged by a reader who has not seen the plan. The cold read does that at T7.
