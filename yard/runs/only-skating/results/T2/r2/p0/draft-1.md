# T2 r2 p0, draft-1: the story, written blind

Stage T2 (story, cast and world) of `only-skating`, round 2, the draft seat `draft-1`. Lane: gameplay. Paths are from
the lane's root or the run folder. Written 2026-12-19. I changed no code and committed nothing.

## What was done

- **The draft:** `docs/yard/only-skating/story/draft-1.md` (it replaces round 1's draft-1 at that path). It holds every
  part the brief asks for: the hook in one sentence and as a player would say it; three titles checked and the pick;
  the villain and why each boss must fall, in the words read before each fight; the cast with wants, fears, lines
  and who introduces whom; sixteen parties; the world act by act with ground and light; the run between fights, with
  the zine's page as the run page; each act's spine and pool with every line, way in, way out and optional trick; the
  turn and its hints; three sample runs; the intro, the seams, the ending and the loss; the strings; the screen list
  against both parity tables; every proper name checked.
- **The frame.** No seat frame is given (the five draft briefs differ only in the seat's name). The draft carries round
  1's frame, the research's Frame 1 with Frame 2's collector: the owner faulted the words, two rules and the look,
  never the cast, the places or the villain, and T6 draws that cast again this round (LN526).
- **The words (LN494, LN505, LN506).** Every line is new, written to one rule (draft section 12): the speaker talks
  about what is in front of them, in one or two plain sentences, with at most one "and" joining clauses and no line
  ending on a saying. There are fewer lines: a pool fight has one line in and mostly a picture out. Section 12 lists ten
  of round 1's lines that had the owner's pattern, each beside its replacement.
- **Mended in the story itself:**
  - Act 2's home broke Scuff's own board (LN283). Now Nibs snaps a spare off Wheels's cart.
  - Act 3 dropped her into the pool twice (LN283). Now the lord says he will fill the pool if she rolls in, the
    carts wait at the edge, and the boss is fought round the rim. The drop is the ending's first picture.
  - The home's talk plays before the stash it talks about (ask `T7-home-order`).
  - Act 1's hint was a picture that could not show it: Velvet sat with his board across his knees while Wheels
    remarked that his wheels did not touch the ground. Now he stands on his board on the rail, its wheels just off
    the iron.
- **The new rules in the story.**
  - The gods take a show as payment: an Ultimate of any kind, four of that kind of trick in a line. The 720 is spin's
    Ultimate, and every kind has its own (LN498, LN509, LN521, LN522, LN533). The owner's line is said at every
    let-off.
  - Velvet names the class by its example: "Land something big, like a seven-twenty, and they might let you off."
    (LN523).
  - Nothing in the story needs a bail. A ride is drawn as her taking the hits and keeping the line (LN500, LN501).
- **The look notes (LN518 to LN520, LN524, LN526).**
  - Every party's glance holds a weapon that reads as a weapon. The metal dead carry long ancient staves with a lit
    core and a blade.
  - The brooms, forks and a ladle are gone.
  - The places are written dark and heavy.
- **One more party, the Lantern Men** (witch-hunters), whose want is her debts (LN273, LN352). Two new hard fights
  give the tips somewhere to point: *The Taster* (Greedyguts) and *The Curator* (Attendants).

## What was carried from round 1, what was dropped, and why

- **Carried, since the owner faulted none of it:**
  - The title, the cast and their wants, Velvet and the turn.
  - The three places and bosses, and the fifteen parties.
  - The zine as hook object and run page, and the stash's one rule.
  - The services as stops of the page.
  - The owner's line to the letter, said in play only, and "booty" in earnest.
  - No kit and no clock, and every screen mark's value (ours, changed or absent). Five marks' reasons are rewritten for
    the new rules: Neow, Combat, the session, the chain, A bail.
- **Dropped:**
  - Every line, each rewritten (LN494).
  - The bail, in the story and in three screen marks (LN501).
  - Act 2's broken board and Act 3's double drop (LN283).
  - The loss's closing line, which three of three cold readers would cut.
  - The 54-word hook. The new one is 46 words, in the owner's own shape: a colon and his list of who wants what.

## Checks, with exit codes

| Check | Exit | Result |
|---|---|---|
| `python3 -B yard/tools/research/belongs.py check --dir docs/yard/only-skating/research docs/yard/only-skating/story/draft-1.md` | 1 | One row only, founder-19, on the two lines of section 10 that must quote the founder table's own screen names so the marks match (round 1's ask `T2-names-parity-row` closed this for `bible/screens.json`). Section 1's table first quoted the theme's own party names; they were replaced by roles before this run |
| the same, `--section "11. Every proper name, checked"` | 0 | No hit |
| A script matching section 10's marks to `yard/harness/reference/parity.json` and `docs/yard/only-skating/research/parity.json` | 0 | 15 of 15 and 24 of 24 marked once each, no stray mark, every mark ours, changed or absent |
| A line checker in the seat's scratch (it pulls every quoted line from the draft's tables and flags two or more "and", more than three sentences, clipped short beats, and the words a made-up saying leans on) | 0 | 204 distinct lines. None of the draft's own has a stacked "and", more than three sentences or clipped beats. 37 hold a word such as "every" or "never"; each was read aloud. Two were stings and were rewritten ("You leave a great many.", "Pools are for skating."). The rest are literal, such as "The Levy rob anyone they catch on this street at night." Run on round 1's story, the same checker flags its sayings ("The quick ones always taste best.", "There never is.") |
| `yard/tools/research/names.py search` into a copy of the research folder in the seat's scratch (`pnpm yard stage scratch T2 --game only-skating --round r2 --part p0 --seat draft-1`), never the lane's | 0 | Below |

`pnpm yard check --stage T2` was not run. Its story checks read `bible/story.ts` and `bible/screens.json`, which the
synthesis writes and this seat does not. The draft is written to their rules instead:

- Hints rise 1, 2 and 3 by act, each with its cover in the same scene.
- Every boss has a harm, a why and a tie to Velvet, each stated by a scene every run sees before the fight.
- Every encounter has a way in and a way out.
- Every optional trick pays at once.
- The seams run: boss's close, rewards, closing, heal, act card, opening, page.
- Every voice line plays.

**The names, searched in five sources on 2026-12-19** (English Wikipedia, Wikidata, Open Library, MusicBrainz, Steam):

| Name | Found | Judged |
|---|---|---|
| *Only Skating*, *Consequences Are for Other People*, *Off My Ground* | No work in any source | The pick is *Only Skating* (LN309) |
| Sergeant Tolley, Colonel Grimshaw, Lord Alabaster | No work in any source | as proposed |
| Scuff | Works that hold the word (a 2022 video game *SCUFF(ED)*, songs, a children's book) | A dictionary word; as proposed |
| Wheels, Velvet | Many works that hold the word | Dictionary words; as proposed |
| Nibs | One of the Lost Boys in Barrie's *Peter Pan* and Disney's; "his nibs" | An old nickname, and a different kind of character; as proposed |
| the Greedyguts, the Oathless, the Sisters of the Stair, the Pay Wagon | No work in any source | as proposed |
| the Lantern Men (new) | One book, *The Lantern Men* (1951); also a folk name for marsh lights | A plain phrase; as proposed |
| the Taster (new), the Curator (new) | Works that hold the word. *The Curator* is also a narrator in a horror game series and the title of small games | Common nouns, for a brute and a museum keeper; as proposed |
| the Owing | One small video game is titled *The Owing* | A plain word for skaters who owe; kept. If the synthesis wants no title equal to a game's, "the Owers" is the fallback |
| the Unbending, the Wrights, the Attendants, the Forewarned, the Teeming, the Licensed, the Mummers, the Levy, the Provosts, the Bailiffs | Works that hold the word: bands, books, a 1932 film *The Bailiffs* | Dictionary words, or a surname for the Wrights; as proposed |
| the Deep End, *Holy Ground*, *No Man's Land* | Many works each | Plain phrases, no one work's; as proposed |

31 names were searched. For 8 of them (Wheels, the Attendants, the Forewarned, the Teeming, the Mummers, the Levy, the
Bailiffs, the Deep End) MusicBrainz still answered 503 after its retries. The other four sources answered for every
name.

The plain scene titles (*The Gate*, *Wanted*, *The Wall* and the like) were not searched. The research treats a bare
dictionary phrase as free. The synthesis names the bible's final scenes, so it searches them for the gate
`research.names-searched` and records every row in `research/names/searched.json`. The rows above are in the seat's
scratch copy of that file for it to take.

## Asks

None filed. The draft leans on four asks round 1 filed, all open:

- `T2-party-mark`: each fight drawn with its party and spot.
- `T2-tip`: the two tips.
- `T2-ending-by-fact`: Velvet's two pictures. The fact is now any let-off, by an Ultimate of any kind, not only a
  720. The ask's shell part is unchanged.
- `T7-story-ids`: string paths by role.

## Decisions

Each is also in the draft's section 15.

- **Keep the cast and the frame, and rewrite every line.**
  - Alternative: a new frame.
  - Evidence: the owner's send-back rows name the words, the rules and the look, never the cast, the places or the
    villain. T6 draws this cast again (LN526).
  - Overrule: name what to change.
- **The owner's line at every let-off,** an Ultimate of any kind.
  - Alternative: at a 720 only.
  - Evidence: LN498 ("as a landed 720 does"), LN509, LN522, LN533.
  - Overrule: one string for each kind of let-off.
- **Velvet names the class by its example.**
  - Alternative: he names the Ultimate.
  - Evidence: LN523. Also LN499 and LN521 leave the rules to T3, and WORDS rule 5 keeps rules out of story text.
  - Overrule: add the Ultimate to his line once T3 settles it.
- **The hook keeps "unless you can do a 720".**
  - Alternative: "something like a 720".
  - Evidence: the owner's words. A pitch names one example, and LN523 binds the design.
  - Overrule: the longer phrase.
- **The drop is the ending's alone, and the lord's sand is a threat, never a clock.**
  - Alternative: drop at the late scene.
  - Evidence: LN283 and L75.
  - Overrule: move the picture.
- **Sixteen parties, the Lantern Men added.**
  - Alternative: fifteen.
  - Evidence: LN273, round 1's referee's reading 6, and LN352.
  - Overrule: cut the Lantern Men first.
- **No line after a loss.**
  - Alternative: Wheels's "She got further than most."
  - Evidence: three of three cold readers would cut it, and it is a saying.
  - Overrule: give her a line.

## Late notes

Read at the start (80 rows, LN257 to LN504), at each append to my notes, and before finishing. The table is the file
as it stood at my last read: 105 rows, LN257 to LN533.

| Row | Status | How, or why |
|---|---|---|
| LN257 | not mine | The game was started at T0 |
| LN258 | taken | A grim dark far future where she only skates; every fight is a session at a spot |
| LN259 | taken | The Levy want her bag and call it booty; Tolley carries the order through three acts |
| LN260 | taken | The Greedyguts want to eat her; Suet the Cook is Act 2's boss |
| LN261 | taken | Lord Alabaster wants her off every ground he counts as his, and lifts it from under her; no lawn |
| LN262 | taken | The gods' help is chosen at the stash and every Rest, given first, collected later, always refusable |
| LN263 | taken | An Ultimate, the 720 among them, lets a debt go; Velvet names it by its example before she owes; the rule is T3's |
| LN264 | taken | His line to the letter and in his lower case, dated 2026-12-13, at every let-off, in the strings |
| LN265 | taken | No choice gives a maker's objection as its reason |
| LN266 | taken | Nothing of that setting; the belongs check holds only the founder table's two screen names |
| LN267 | not mine | The finish is T6's |
| LN268 | taken | No notice anywhere |
| LN269 | taken | All five tropes, each with a glance of the game's own; the knights are in the intro and at the gate |
| LN270 | taken | Lord Alabaster has a name and a design of his own; the theme's name is nowhere |
| LN271 | not mine | T6's style candidates |
| LN272 | not mine | T6's style candidates |
| LN273 | taken | Sixteen parties, each with its own want, and a cut order |
| LN274 | taken | Roles and wants under the game's own names; the draft's own table names roles, not the theme's parties |
| LN281 | taken | The Unbending on the intro's first picture and at the gate, their glance from the trope's free parts |
| LN282 | taken | Round 1's referee's findings 3 to 8 stay mended in the fresh draft: one opening rule, the knights on the spine, the lord's line, the Cook's name, keys by role |
| LN283 | taken | A spare board off Wheels's cart; one drop, in the ending; the one-page summary agrees with the scenes |
| LN314 | not mine | T7's picture findings; the look is redrawn in code this round (LN526) |
| LN315 | not mine | T3's measures |
| LN316 | not mine | T3's revision; the story's cans and stash keep their place (6.4, 6.6) |
| LN317 | not mine | T3's offer shape; the story's words fit any number taken |
| LN318 | not mine | T3's |
| LN319 | not mine | T3's |
| LN320 | not mine | T3's |
| LN321 | not mine | T3's; the story's offer can always be refused |
| LN322 | not mine | T3's |
| LN323 | not mine | T3's |
| LN326 | not mine | T3's |
| LN324 | not mine | T3's |
| LN325 | not mine | T3's |
| LN327 | not mine | T3's |
| LN329 | not mine | T7's 3D stage |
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
| LN352 | taken | The story's part: every party's want is of a skater, and the new party's want is her debts, so T3 can make its fight ask more of a run that owes (5.3, 13) |
| LN353 | not mine | T5's |
| LN358 | taken | The new names searched with `yard/tools/research/names.py`, into a scratch copy; rows for the synthesis |
| LN361 | not mine | A1's; the story keeps each fight's party and spot |
| LN369 | not mine | T7's |
| LN372 | not mine | T7's |
| LN373 | not mine | T5's |
| LN391 | not mine | A3's |
| LN392 | not mine | A6's |
| LN393 | not mine | A1's; the bail it speaks of is gone by LN501 |
| LN396 | not mine | A6's |
| LN397 | not mine | F3's |
| LN398 | not mine | A6's |
| LN404 | not mine | T7's |
| LN406 | not mine | G2's |
| LN407 | not mine | G1's |
| LN410 | not mine | J2's |
| LN492 | not mine | Where builds run; this seat started none |
| LN493 | not mine | G1's |
| LN494 | taken | Every line rewritten to the draft's section 12 rule; the checker finds no stacked or clipped line of the draft's own |
| LN505 | taken | The build's story, scene and offer lines replaced; ten of round 1's lines in the pattern listed with their replacements (section 12) |
| LN506 | taken | No line in that manner: each line read aloud, and the checker's flags read again |
| LN495 | not mine | T4's card text |
| LN496 | not mine | T7's; the Combat mark names it |
| LN497 | taken | The tricks stand; the story changes none |
| LN498 | taken | The gods let a debt go for four of a kind as for a 720; the owner's line at every let-off |
| LN499 | taken | Left to T3; Velvet's line reads true either way |
| LN500 | taken | No bail in the story or the screen list |
| LN507 | not mine | T3's rule |
| LN501 | taken | A ride drawn as taking hits and keeping the line; the "A bail" and session marks changed |
| LN502 | not mine | T3's pricing; the session mark shows what riding costs |
| LN503 | not mine | T7's |
| LN508 | not mine | T7's |
| LN504 | not mine | A3's |
| LN509 | taken | The Ultimate pays a debt and draws the owner's line; a sample run uses the word |
| LN510 | not mine | T3's combo bonus; the chain mark names it |
| LN511 | not mine | T3's |
| LN512 | not mine | T3's |
| LN514 | not mine | T3's |
| LN513 | not mine | T3's |
| LN515 | not mine | T3's |
| LN516 | not mine | The hosted ask's model |
| LN517 | not mine | The session's Codex |
| LN518 | taken | The places written dark, heavy and menacing (5.2); the finish is T6's |
| LN519 | taken | Each party's glance carries weight and menace in a design of the game's own |
| LN520 | taken | Every glance holds a weapon that reads as one; brooms, forks and a ladle gone |
| LN524 | taken | The metal dead hold long ancient staves with a lit core and a blade |
| LN521 | taken | The story names the Ultimate as a class; what each kind's does is T3's |
| LN522 | taken | The 720 is spin's Ultimate, one of several, in the story's words |
| LN523 | taken | "something big, like a seven-twenty": the class, by its example |
| LN525 | not mine | T1's research fix; the story already names the class |
| LN526 | taken | The look notes match it (lit-core staves, grimdark places); T6 draws |
| LN527 | not mine | T7's |
| LN528 | not mine | T7's |
| LN529 | not mine | T3's upgrades |
| LN531 | not mine | T3's |
| LN530 | not mine | T3's |
| LN532 | not mine | T3's |
| LN533 | taken | Read as one rule in the draft: an Ultimate of any kind lets a debt go, the 720 being spin's; "god trick" and "Ultimate" are one thing throughout |

## Done and open

**Done.** One complete story written blind, with its checks run:

- the names check, clean but for the founder table's own screen names;
- the screen list matched to both tables by a script;
- every line checked by script and read aloud;
- the titles and the coined names searched in five sources.

**Open.**

- The lines have been read aloud by their writer only. The judges, the referee and the cold read come after.
- The plain scene titles were not searched. The synthesis searches the bible's final names for
  `research.names-searched`.
- The story checks cannot read a draft. They read the bible the synthesis writes.
- The ending's two pictures, the map's party and spot marks and the tips wait on round 1's open asks
  `T2-ending-by-fact`, `T2-party-mark` and `T2-tip`.
