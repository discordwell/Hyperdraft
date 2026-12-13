# T2 r1 p0, referee: the story, held to the owner's rows

Stage T2 (story, cast and world) of `only-skating`, round 1. Lane: gameplay. Paths are from the lane's root. Written
2026-12-13. I changed no file in the lane.

Read whole: `docs/yard/only-skating/story/synthesis.md`, `yard/games/only-skating/bible/story.ts`,
`bible/screens.json`, `bible/owner-words.json`, `game.json`, `test/story.test.ts`,
`docs/yard/only-skating/words/VOICE.md`, `docs/yard/harness/WORDS.md`, the three judges' reports, the synthesis's
report, BRIEF 5.39, the research's `what-binds.md` and its belongs rows for the collector, the knights and the zine.

## Verdict

No owner row is contradicted. The gate passes. The story is one a fixer can finish in one round.

Four rows are met in part, and nine findings go to the fixer. The four worst are faults a player would see:

1. Act 2's home breaks the hero's own board on every run, and nothing gives her another.
2. Act 3 drops her into the pool at row 10, rests her at row 11, fights on the pool's floor at row 12, and then drops
   her in again as the ending's first picture. `## On one page` tells a third order.
3. The screen list and the story give two different rules for the run's opening choice.
4. The armoured knights, the trope the owner named first, are on no act's spine and are drawn as medieval knights.

Ten readings of the owner's rows are listed in section 5, so he can overrule them before they are built.

## 1. Checks run

| Check | Result |
|---|---|
| `pnpm yard check --stage T2 --game only-skating`, in the lane | 16 of 16 pass: the 4 gates and the 12 advisory checks |
| `npx vitest run --project game games/only-skating/test/` | 41 of 41 pass |
| `npx tsc --noEmit -p games/only-skating/tsconfig.json` | No error |
| `belongs.py check` over `bible/story.ts`, `game.json`, `words/VOICE.md` | No hit |
| `belongs.py check` over `bible/screens.json` and `synthesis.md` | Row founder-19 twice in each: the founder table's own two row names. The ask `T2-names-parity-row` covers it |
| The hook in `game.json` against `## On one page` | The same sentence, letter for letter |
| Every row of both parity tables against `bible/screens.json`, by a script | 15 and 24 rows, each with one mark; no mark names a row no table has; every `changed` and `absent` gives its reason |
| The title, searched on the web once more | No game, film or book called *Only Skating* |

`test/story.test.ts` holds the other game's names in a deny-list on line 95. `belongs.py` lists eight rows there. No
names check reads `test/`, and the list is what the test is for.

## 2. The six things the brief asks besides the rows

| Asked | Verdict | What I found |
|---|---|---|
| The hook is one sentence in `game.json` beside the title | Met | One sentence, after `title`. It is 54 words. The other four games' hooks are 22 to 29 (finding 9) |
| No identifier in code or content carries the title or the hook | Partly | No bible key carries a title word. Ten string paths are `gods/...`, a word of a cast member's name and of the hook, and the helper `withTheZine` names the hook's object. The test reads no string path (finding 8). The game's id is the title's own words; the harness set the id before the title was picked, as it did for the first game |
| `## On one page` agrees with the story | Partly | Two places differ (finding 2) |
| Every name passes the research's list | Met | No hit but the two parity row names. One name is near a work the list does not hold (finding 7) |
| The screen list marks every line of both parity tables | Met | 39 of 39. One mark disagrees with the story (finding 3) |
| Every line reads aloud as its speaker would say it | Mostly | 204 lines and strings read. Seven fail or wobble (findings 5 and 6). I have read the plan, so by WORDS I am not a cold reader: the cold read at T7 still judges every line |
| No verdict or note asks a line to carry a fact or name a thing | One note does | judge-rows, "Across the drafts": the Act 2 opening should "move the naming up" because `story.seams` reads the opening scene. The synthesis met it with a question and its answer ("Who's banging that?" "That's Gristle the Cook, ringing his pot."), which is talk a person would say. No line needs to change for it. The synthesis's own notes ask nothing of this kind |

## 3. Findings for the fixer

Worst first. "Gate" fails this brief's own words. "Tuning" is data for a later stage.

### 1. Act 2's home breaks the hero's board (worst 2, gate)

`a2-home`, every run: Nibs "has stood on her board and snapped it in two, and is eating the half in his hand". In the
bible "her" is Scuff, and draft-3, which the scene comes from, says so outright. Wheels's "I'll make you one out of a
door." is said to Nibs. Nobody gives Scuff a board.

Her board is what the run is drawn on. It shows every part the run found and every crack she owes (synthesis 6.5,
6.6), and she is "on a skateboard in every picture". A player with four parts fitted watches the board eaten and
skates on.

Fix: the board Nibs breaks is one off Wheels's cart, and the picture says so.

### 2. Act 3 drops in twice, and `## On one page` tells another order (worst 2, gate)

- `a3-late` (row 10) closes on "The Attendants tip the first cart, and Scuff drops in."
- Row 11 is a row of Rest stops: she sleeps or fixes her board, with the sand tipping.
- `a3-boss` (row 12) is fought on the pool's floor ("the pool's floor cracks with dark light and heaves under her").
- The ending's first picture (synthesis 8.4) is "Scuff stands on the coping ... and drops in. No words."

The drop into the Deep End is the hook's whole promise. It is spent at row 10 and staged again as new at row 13.

`## On one page` says "it turns out that Velvet cannot come down. The lord buys the gods' power himself sooner than
see the pool skated, and Scuff drops in." The bible has the drop before the lord buys.

It also says the lord "keeps one mark he cannot polish out". In the ending he stops the Attendant's hand and chooses
to keep it: "Leave it. This one stays."

Fix: pick one place for the drop. Either `a3-late` closes on a picture that can hold through a rest (the carts rolling
up to the edge) and the drop stays the ending's, with the boss fought round the pool. Or the drop is `a3-late`'s, and
the ending opens on something else. Then `## On one page` is written from the bible.

Acts 1 and 2 have a milder form of it: the cannon turns on her, and Nibs is hung over the pot, and then she rests. The
yard's second and third games also put the late scene at row 10 and the boss at 12, so I do not hold the shape.

### 3. Two rules for the opening choice (worst 2, gate)

- `bible/screens.json`, the mark on "Neow (run start)": "three things left by earlier skaters, and she takes one. One
  of the three is always wrapped". One of three, and the gods' gift is one of the three.
- Synthesis 6.4, and the comment on `a1-home` in the bible: "two things ... of which she takes one, and a third ...
  she may take it as well or leave it." One of two, and the gift beside it.

T4 and T7 read the mark. LN262 is easier to meet under the second: the gift is never the price of a plain reward.

Fix: one rule in both places.

### 4. The armoured knights are a side party (worst 2, gate; LN269 partly)

LN269 names five tropes, and the knights first. The owner's words behind it: "You know what a Space Marine looks
like." Four of the five are on a spine. The Unbending stand in two pool pieces of Act 1 (`a1-orders`, `a1-bridge`) and
nowhere else. A run can finish without meeting them.

Their glance cue is "huge plate armour, great helms, tabards, two-handed hammers; they cannot turn fast". That is a
crusader. The research's row for the trope (grimdark-9) leaves free what a player knows it by: giants in powered
armour, a helmet that hides the face, a squad that moves as one.

Fix: put them in a picture every run sees (the synthesis's own 5.1 has them "on the walls"; the intro's first picture
or the gate would hold them), and write the cue from the trope's free parts. The design stays the game's own.

### 5. One line is there for the plan (worst 2, gate)

`a3-boss`, Lord Alabaster: "Whatever you sold the others, sir, sell it to me." He has no way to know there are
"others", and the phrase is the plan's count of bosses. It is the tie `boss-3.tie` said aloud (WORDS rule 2). The cold
read does not ask this question, so it is caught here or not at all.

He would say what a man who wants something from a salesman says: "You, sir. I am told you sell things."

### 6. Six lines that fail or wobble when read aloud (worst 1, gate)

| Where | Line | Why | A person would say |
|---|---|---|---|
| `a2-bigger`, way out | Scuff: "Still not signing it." | Nobody asked her to sign anything. In the first piece she asks who signed theirs | "Who signed this one?" |
| `a1-boss` | Scuff: "I've got four coins and a zine." | Every run hears it, and the coin count on the top bar says otherwise. It also brings back the first game's four dollars, the hook the owner sent back (B5.14-hook) | "I've got a board and a zine." "Then they'll have the board." |
| `a2-debt`, way out | Scuff: "I'm all right as I am." | False on a run whose board is cracked all over. *The Bailiffs* was written to read both ways; this was not | A picture, or a line true of both runs |
| `a3-oath` | Scuff: "No thanks." | The same | The same |
| `a2-road`, way out | Picture: "This is what is left of the road." | A caption. It tells an illustrator nothing to draw | What is left: a strip of road a board wide, say |
| `gods/offer/act-1` | "We watched the first skater in this city fall down those stairs." | Said at every Rest of Act 1, where there are no stairs in view | "down the cathedral steps", or a line of the Rest's own |

`a3-late`, Velvet: "You won't stay on that floor, kid." The floor does nothing until the lord buys at row 12. It passes
as a salesman's patter; the fixer may leave it.

### 7. A name near a work the research does not list (worst 1, tuning)

Gristle the Cook leads green brutes who want to eat the hero. A 2016 animated film has a King Gristle whose kind eat
the small heroes, and its villain is their cook, called Chef (read on the web, 2026-12-13). Two blind drafts both
reached for "Gristle" for a cook. The word is a dictionary word, and by the research's own practice a bare dictionary
word is no match string, so the names check will never hold it.

Fix: rename him (one name in `cast`), or keep him and file an ask to the words lane for a belongs row, so the choice
is on record.

### 8. Names in identifiers (worst 1, gate)

- Ten string paths are `gods/let-off`, `gods/offer/...`, `gods/taken/...`, `gods/refused/...`. The cast key for the
  dark gods is `sellers`, by the bible's own rule. `test/story.test.ts` gathers no string path, so it cannot see them.
- The helper `withTheZine` names the hook's object.
- The party key `collectors` is the Bailiffs. Everywhere else "the collector" is Lord Alabaster, and `keepers` is his
  servants. A later stage will take `parties.collectors` for his.
- Synthesis section 14 says that to drop the zine "nothing else in the bible changes" but `obj.hook`. Twelve ways in
  are zine notes and at least seven lines say the word.

Fix: `sellers/...`, a helper named for the role, another key for the Bailiffs, string paths added to the test's keys,
and section 14's cost said as it is.

### 9. Smaller things for later stages (worst 1, tuning)

- **Act 2's tip points at nothing.** Synthesis 7.2: *The Field Kitchen*'s tip "brings the camp running up the next
  road". Act 2's hard fights are the Huntsman and *The Teeming, Grown*. There is no hard fight of the Greedyguts, and
  the second cannot stand on the next row. Write one, or say the tip points at the Huntsman.
- **Hard fights are thin, and the cut order thins them.** Act 1 has three, Act 2 two, Act 3 one. The cut order in
  synthesis 5.3 cuts the Huntsman first and the Oathless third. That leaves Act 2 one and Act 3 none, on a page whose
  key says Hard fight. Give Act 3 a second hard fight of a party that recurs before anything is cut.
- **The hook is 54 words.** It is the owner's sentence with a goal added, and it is right. It is twice the length of
  any other game's.
- **Synthesis 5.4 bars "wax seals".** The Licensed are known by "a seal on a ribbon". The research bars wax seals
  with parchment strips on armour. Say that.
- **"zine" is on the voice page's list and on the top bar.** The cold read fails a control that holds a listed word.
  VOICE.md already gives this to T3 and T7.
- **Two marks disagree.** The top bar's mark says "no keys". "Combat rewards" is marked `ours`, and its row holds key
  choices.

## 4. The owner's rows, one by one

Verdicts: **answered** (where), **partly** (what is missing), **contradicted** (how), **read another way** (which
way, and whether it holds). None is contradicted.

### Rows for this stage

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L5` | answered | Synthesis 6.7 and section 9: the reference's run and all 15 of its screens, marked. One skater and one pool. Its rooms that are only a scene are left out (reading 8) |
| `L13-story` | answered | The outline is written, and T3 has not begun. Section 12 hands T3 wants and no rules |
| `L32` | answered | Every trope, spent story and engine cost is cited from T1. One knowing departure, the zine (reading 9) |
| `L80` | answered | 6.7 gives the reason for the map, the services and the scene rooms. The founder's clock is read and left out with its reason |
| `L111` | answered | The gate passes. All 41 fights have a way in and a way out: 24 ways out are pictures, 17 are spoken. Two seams join the acts |
| `B5.14-seams` | answered | 8.2, 8.3 and `seams`: the boss's close, rewards, a closing, a full or nine-tenths heal, the act card, an opening, the page, then a first fight chosen from two |
| `B5.14-outline` | answered | Ten recurring people, each with a want, a fear and a line that plays (section 4, `cast`) |
| `B5.14-boss-reason` | answered | Each reason is seen before the fight, and each boss has harmed someone she is with: the shop, Nibs, the pool (3.4) |
| `B5.14-pieces` | partly | The pieces name only what the spine has shown by their row; I checked each. Missing: findings 1 and 2, and three lines in finding 6 that are false on some runs |
| `B5.14-villain` | read another way | Reading 5 |
| `B5.14-tease` | answered | 7.4: one hint in Act 1, two in Act 2, two in Act 3, each with its plain reading in the scene, then the turn |
| `B5.14-optional-pays` | answered | 14 optional tricks, each a thing done, each paying at once |
| `B5.14-hook` | answered | One pool against a war, played straight. The zine carries it from the intro's second picture to the last page. Finding 6's "four coins" is the one echo of the hook he sent back |

### Lines this stage carries

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L14` | answered | A premise in three sentences; one spine an act; two follow-up pairs an act |
| `L15` | answered | A fixed spine an act; pools of 14, 11 and 9 |
| `L23` | partly | Each fight has a party and a spot's shape in `page`. Missing: the map cannot show them until the ask `T2-party-mark` is answered, and Acts 2 and 3 give a deck that wants hard fights one row to find them on |
| `L75` | answered | No line, picture or string counts down; the test reads for it. The owner's ask `T1-session-clock` is open (reading 7). For T3: sand "coming in" during the last fight must not become a fill the player races |
| `P17` | answered | The synthesis's report ends with what was done and what is open, and offers nothing. So does this one |
| `B5.14-tone` | answered | 5.4 names the darkest material, the gods' price on a body and the brutes' appetite, each touched once. Nobody is shown eaten. The holy stair climbed on knees is a real devotion; the joke is on her wheels and never on the pilgrims |
| `B5.14-office` | answered | Rest and Shop are stops of every act's page, each in place of a fight, with a row of Rest before every boss. Home holds no service. The row allows stops of the map |
| `B5.14-optional-list` | partly | Card 7, healing 3, coin 2, a tip 2: all from his list. Missing: Act 2's tip has no fight to point at (finding 9) |
| `B5.27-run-page` | answered | 6.1: the zine's double page, with the way taken, the ways open and the ways shut. T6 and T7 draw it |
| `B5.25-kind` | answered | For skating: every verb, place and goal is skating's, and nothing is the founder's own. For the far future the theme names: read through LN274 (reading 1) |
| `B5.26-send-up` | answered | No real skater, company, park or slogan. Nothing of the theme's setting under any name. The names check passes |
| `B5.17-hook-swept` | answered | The title did not change. The hook is new, and lives in the manifest and the synthesis. The scaffold pack holds neither. No wiki or picture exists yet |
| `LN258` | answered | A cathedral city at war, a front, a dome. She is on a board in every picture and never fights on foot |
| `LN259` | answered | The Levy, on Act 1's spine, and Sergeant Tolley after her in every act. How "booty" is played is reading 2 |
| `LN260` | answered | The Greedyguts, and Gristle the Cook as Act 2's boss |
| `LN261` | answered | Lord Alabaster counts every great skating ground as his and lifts it from under her, in every act, on the spine. "Off the floor, please." No lawn |
| `LN262` | answered | The gods' power is offered at the stash and at every Rest, can always be refused, is given first, and has landed or been let off by the last boss. Finding 3 must be settled for it |
| `LN264` | answered | "yeah, consequences are for other people.", to the letter and in his lower case, with a dated comment, in `strings` and `owner-words.json`. A test holds it. Where it is heard is reading 3 |
| `LN265` | answered | No name or design is chosen for fear of anyone's objection. The reasons given are the session's limit and the belongs list |
| `LN266` | read another way | Reading 1. It is the session's reading, and the story keeps to it |
| `LN268` | answered | No notice anywhere; a test reads every line for one |
| `LN269` | partly | Finding 4. The other four tropes are on a spine, each with a cue of the game's own |
| `LN270` | answered | Lord Alabaster: his own name, a tall thin silver skeleton in a frock coat with a lens on a chain. The theme's name is nowhere. 3.4 says how he differs from the theme's collector and from the yard's second villain |
| `LN273` | answered | Fifteen parties and the gods who sell, each with a want no other has. The count is reading 6 |
| `LN274` | answered | Every party is a role and a want under a name of the game's own. The theme's opening line is not used |

## 5. Readings the owner can overrule before they are built

Each is a place where the story reads a row its own way. I find every one defensible. None is a finding.

1. **Nothing of the theme's setting is taken** (`LN266`, `LN269`, `LN274`). The owner allowed plain likeness. The
   session declined (BRIEF 5.39), and the story builds tropes under its own names. This one he already knows.
2. **"Booty" is said deadpan** (`LN259`). A sergeant says it in earnest and means her bag. Scuff's "My what?" is the
   only sign of the joke. It is said four times in a run at most. To overrule: let someone on screen enjoy it.
3. **His line is heard only by a run that earns it** (`LN264`). The gods say it in a fight, when a landed 720 lets
   her off a debt. A run that never takes the gods' power never hears the best line in the game. To overrule: add it
   to the ending, or have the gods say it at any landed 720.
4. **"Other people" is one man** (`LN262`, `LN263`). Each debt a 720 lets her off cracks Velvet's board, and in that
   run's ending he pays for all of them and falls. So the best ending goes to the player who takes the power and
   lands the trick, which is the owner's sentence. It waits on the ask `T2-ending-by-fact`. To overrule: keep one
   ending.
5. **The villain is a salesman who is never fought** (`B5.14-villain`). The owner's example is a big bad who
   bankrolls the other bosses and is the last of them. Velvet sells one thing to each boss, sets nobody on her, and
   the last boss is the collector. The research asked for gods who sell and do not hunt. To overrule: make Velvet the
   one who told each party she was coming, as draft-3 had it.
6. **"As many factions as possible" is fifteen** (`LN273`). Two drafts had 27 and 25. The synthesis took fifteen, of
   which four stand in one fight each, and gives an order to cut to twelve if the art cannot carry them. Left out,
   among tropes a player would know: the young empire in battlesuits, the space dwarfs, the raider pirates, the
   hidden cult, the witch-hunters. To overrule: add from draft-1's table and strike the cut order.
7. **No session clock** (`L75`, `B5.25-kind`). The kind's founder times every session. The story keeps L75 and has
   goals only. His ask `T1-session-clock` is open.
8. **No rooms that are only a scene** (`L5`). The reference's "?" rooms are gone. Every pool piece is a fight at a
   spot, and the spot's optional trick is its choice. The reason given is that the engine has no such stop. To
   overrule: when the engine has one, `page` marks which pieces move.
9. **The zine is kept** (`L32`). The research parts this game from the nearest skating deckbuilder with "no ...
   zine". Its belongs row frees the form and holds only a zine of the player's falls with a centrefold; this zine is
   a map handed down, and 6.1 bars both. To overrule: the page becomes pencil on the army's survey sheet. That costs
   more than section 14 says (finding 8).
10. **"His lawn" is every great skating ground** (`LN261`). He does not guard one place. He takes the ground away
    from under her, and the last act is inside his collection. To overrule: nothing cheap; it is the story's frame.

## 6. Late notes

Read at the start, at each append to my notes, and before finishing: LN257 to LN274, 18 rows, unchanged.

| Row | Status | How, or why |
|---|---|---|
| LN257 | not mine | The sixth game was started at T0 |
| LN258 | taken | Held the world and the hero to it: answered |
| LN259 | taken | Held the Levy and the sergeant to it: answered; how the pun is played is listed as reading 2 |
| LN260 | taken | Held the Greedyguts and Act 2's boss to it: answered; the Cook's name is finding 7 |
| LN261 | taken | Held Lord Alabaster to it, act by act: answered; listed as reading 10 |
| LN262 | taken | Held the offer to it: answered; the opening choice's two rules are finding 3 |
| LN263 | taken | T3's rule. Checked that the story names the way out before she owes and hands T3 the rule and the fact the ending reads |
| LN264 | taken | Checked the line to the letter in `strings`, `owner-words.json` and the test; where it is heard is reading 3 |
| LN265 | taken | Checked that no choice gives a maker's objection as its reason |
| LN266 | taken | Ran the names check and read every cue for the setting's own designs; listed as reading 1 |
| LN267 | not mine | The finish is T6's |
| LN268 | taken | Read every line and string for a notice: none |
| LN269 | taken | Held each of its five tropes to the spine and its cue: four answered, the knights partly (finding 4) |
| LN270 | taken | Checked the collector's name and design against the research's rows for the theme's collector |
| LN271 | not mine | The style candidates are T6's |
| LN272 | not mine | The style candidates are T6's |
| LN273 | taken | Counted the parties and their pieces; the count is reading 6, the cut order is in finding 9 |
| LN274 | taken | Read every name and want as a role under the game's own name; the theme's opening line is not used |

## 7. Decisions

- **I filed no ask.** This seat writes its report and its notes only. Finding 7 names the one ask a fixer may file.
- **"Gate" is this brief's bar**: a kept row met in part, or one of the six things in section 2 not met. Everything
  else is "tuning".
- **LN269 is partly, not answered.** The row's check is not built, so this is my reading: a trope on no spine, drawn
  as another trope, is not known at a glance.
- **The Cook's name is tuning.** It passes the research's list, which is the brief's test. The film is evidence, not
  a rule.
- **The game's id carrying the title is not held.** The id is the harness's and came first.
- **The late scene before a Rest row is not held** in Acts 1 and 2. Two earlier games have the same shape.

## Done and open

**Done.** The synthesis and the bible held against every owner row this brief names and every late note; the gate,
the tests and the names check run; both parity tables matched to the marks by a script; every line read aloud; nine
findings written for the fixer; ten readings listed for the owner.

**Open.**

- `research.names` gates at F6 and fails on the founder table's two row names until `T2-names-parity-row` is
  answered.
- The ending's two tellings wait on `T2-ending-by-fact`. If it is declined, a run that landed the 720 sees nothing
  for it in the ending.
- The party and spot marks on the map wait on `T2-party-mark`, and the tip on `T2-tip`.
- The session clock is the owner's (`T1-session-clock`).
- No line has been judged by a reader who has not seen the plan. The cold read does that at T7.
- I searched the web for the title and for one name. The other names were checked against the research's list only.
