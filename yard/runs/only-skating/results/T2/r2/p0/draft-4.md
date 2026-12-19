# T2 r2 p0, draft-4: the story, written again

Stage T2 (story, cast and world) of `only-skating`, round 2 (sent back), seat draft-4, written blind on 2026-12-19.
Lane: gameplay. The story is `docs/yard/only-skating/story/draft-4.md` in the lane (it replaces round 1's draft-4 at
that path). I changed no other file in the lane and wrote no code. Notes: `run/notes/T2-r2p0-draft-4.md`.

## What the draft does

- **Keeps the frame, the cast and the world** of round 1: Scuff, Wheels, Velvet, Nibs, Sergeant Tolley, the Colonel,
  Suet the Cook, Lord Alabaster, the zine, the Deep End, three acts, fifteen parties. The owner's send-back faults the
  words, the bail, the tooltips, Pressure Flip, the upgrades and (since) the look, not the story's frame.
- **Writes every player line again** to the rules in its section 9 (LN494, LN505, LN506): one thing a sentence, no
  made-up sayings, no sting on every line, pictures first (35 of 43 ways out of a fight are pictures), names before
  they are used. Section 9 lists each faulted line of the 2026-12-16 build beside what replaces it, using the slice's
  cold read (`run/results/T7/r2/p0/fixer-cold-read-list.txt`: 21 story lines it would cut, 4 more it could not follow).
  The line count stays near round 1's (about 150 lines, with four more fights); what changes is how each is said.
- **Shortens the hook** to one sentence the title screen can hold: "You're a skater crossing a grim far future at war
  to skate the oldest pool there is, and everyone on the way wants something off you." The cold read failed round 1's
  54 words there, 3 of 3. The owner's list stays in the friend's telling.
- **Makes the way out a class** (LN498, LN509, LN521 to LN523, LN533): the gods let a debt go for a trick worth
  watching, an Ultimate of any kind; the 720 is spin's. The owner's line plays at every debt let go. The ending's fact
  is "any debt let go".
- **Makes riding a priced choice** (LN500 to LN502): riding on keeps every trick and costs skin; no line speaks of a
  bail losing anything; the screen list's bail, chain, session and combat marks say so.
- **Mends round 1's referee findings** that are the story's: Act 2's home breaks a board off Wheels's cart (finding 1);
  Act 3 drops in once, in the ending, with the boss on the pool's deck (finding 2); the knights at the gate on every
  run (finding 4); two hard fights added, *The Kitchen Hands* where the Field Kitchen's tip points and *The Polisher*
  in Act 3 (finding 9).
- **Follows the new look rows** (LN518 to LN520, LN524, LN526): each place's ground and light written grimdark with no
  screen led by orange; every party's weapon reads as a weapon of its kind; the Attendants carry long staves with a lit
  blade, and their brooms, cloths and the brutes' ladles are gone from every picture.
- **Renames one party:** the Owing become the Bought. `names.py` found *The Owing*, a gothic western roguelike announced
  on Steam on the theme of debt ("Every drifter owes something.").

## Checks run

| Check | Result |
|---|---|
| `belongs.py check` over the draft's section 11 | No hit |
| `belongs.py check` over the whole draft | founder-19 only, on the two parity rows that quote the founder table's own screen names, as round 1 |
| `names.py search`, five sources, 2026-12-19, in a copy of `names/searched.json` in the seat's scratch folder | Titles and new names: nothing (*Only Skating*, *Consequences Are for Other People*, *Off His Ground*, *The Kitchen Hands*, the Bought, Bought Skater). Carried names: Nibs is a Lost Boy in Barrie's *Peter Pan*, kept and on record; *The Owing* is a game, renamed; the rest are plain words other works hold |
| Every table's rows against its header, by a script | No row off |
| `pnpm yard check --stage T2 --game only-skating`, in the lane, on the base bible (the draft changes no file it reads) | 15 of 17 pass. `research.names-searched` (gate) fails: 96 bible names never searched, the base's. `story.seams` (advisory) fails: the content deals each act's first fights straight after its opening, the base's |

I read the plan, so by WORDS.md I am not a cold reader of these lines. I read every one aloud.

## Late notes

Read at the start (LN257 to LN511), at each append to my notes (LN512 to LN515, then LN516 to LN533 were new) and
before finishing: 105 rows, unchanged at the last read.

| Row | Status | How, or why |
|---|---|---|
| LN257 | not mine | The game was started at T0 |
| LN258 | taken | A grim far future at war; she skates in every picture and says "I'm only skating it" once |
| LN259 | taken | The Levy and Sergeant Tolley; "booty" in earnest, four times a run at most |
| LN260 | taken | The Greedyguts; Suet the Cook is Act 2's boss |
| LN261 | taken | Lord Alabaster lifts every great spot to keep it; no lawn |
| LN262 | taken | The gods' offer at the stash and every Rest, given first, always collected |
| LN263 | taken | A trick worth watching lets a debt go; the rule handed to T3 (section 13) |
| LN264 | taken | The owner's line to the letter, dated 2026-12-13, at every debt let go |
| LN265 | taken | No name or design chosen for fear of an objection |
| LN266 | taken | Nothing of the setting; the names check over the draft |
| LN267 | not mine | The finish is T6's |
| LN268 | taken | No notice on any screen |
| LN269 | taken | Each party a trope known at a glance in its own design; the knights at the gate on every run |
| LN270 | taken | Lord Alabaster's own name and design |
| LN271 | not mine | T6's style candidates |
| LN272 | not mine | T6's style candidates |
| LN273 | taken | Fifteen parties, each with its own want, and no cut order |
| LN274 | taken | Every party a role and a want under the game's own name |
| LN281 | taken | The Unbending at the gate in Act 1's late picture, cued by smooth bell helms and war hammers, none of the barred cues |
| LN282 | taken | One rule for the opening choice (6.4); the knights on the spine; every line read aloud; new keys for the named identifiers (13) |
| LN283 | taken | Act 2's home breaks a board off Wheels's cart; Act 3 drops in once |
| LN314 | not mine | T7's pictures; the run page still draws each stop by its shape (6.1) |
| LN315 | not mine | T3's simulation |
| LN316 | not mine | T3's findings; the story keeps the cans (6.7) and the stash's wrapped gift (6.4) |
| LN317 | taken | Any number of the gifts shown, or none (6.5) |
| LN318 | taken | A line for a gift given unasked, if T3 keeps it (8.6) |
| LN319 | not mine | T3's offer shape |
| LN320 | not mine | T3's measure |
| LN321 | taken | The offer can always be refused (6.5) |
| LN322 | not mine | T3's |
| LN323 | not mine | T3's players |
| LN326 | not mine | T3's |
| LN324 | taken | Refusing is a live choice with its own lines in every act (8.6) |
| LN325 | not mine | T3's growth systems |
| LN327 | not mine | T3's |
| LN329 | not mine | T7's 3D stage |
| LN331 | not mine | T7's |
| LN343 | not mine | T7's |
| LN344 | not mine | T4's |
| LN345 | not mine | T4's |
| LN346 | not mine | T5's |
| LN347 | not mine | T5's; the story makes every kind's Ultimate a way out |
| LN348 | not mine | T5's |
| LN349 | not mine | T5's |
| LN350 | not mine | T5's; the story writes riding as a priced choice (6.6) |
| LN351 | not mine | T5's |
| LN352 | not mine | T5's; each party's want handed to T3 as a change to the turn (13) |
| LN353 | not mine | T5's |
| LN358 | taken | Every name searched with `names.py`, new and carried, in a scratch copy; the lane's file is the synthesis's |
| LN361 | not mine | A1's; the page gives each fight's party and spot |
| LN369 | not mine | T7's |
| LN372 | not mine | T7's |
| LN373 | not mine | T5's |
| LN391 | not mine | A3's |
| LN392 | not mine | A6's |
| LN393 | not mine | A1's; LN501 has since changed the ride |
| LN396 | not mine | A6's |
| LN397 | not mine | F3's |
| LN398 | not mine | A6's |
| LN404 | not mine | T7's |
| LN406 | not mine | G2's |
| LN407 | not mine | G1's |
| LN410 | not mine | J2's; the shorter hook takes words off the first screen |
| LN492 | not mine | No build started here |
| LN493 | not mine | G1's |
| LN494 | taken | Every line written again to section 9's rules |
| LN505 | taken | The build's story, scene and flavour lines of the faulted kind listed with what replaces each (section 9) |
| LN506 | taken | No line of the example's kind: no stacked clauses, no made-up saying |
| LN495 | not mine | T4's card text |
| LN496 | not mine | T7's; the Combat mark names it |
| LN497 | taken | No trick renamed |
| LN498 | taken | An Ultimate lets a debt go as a 720 does (6.5) |
| LN499 | not mine | T3 settles it on measurement (13) |
| LN500 | taken | No line speaks of a bail losing the line; the bail's founder row marked again |
| LN507 | not mine | T3's rule; the story agrees with it |
| LN501 | taken | Riding on keeps every trick and costs skin (6.6) |
| LN502 | taken | 6.6 writes the ride as a priced choice; the rule is T3's |
| LN503 | not mine | T7's gesture |
| LN508 | not mine | T7's |
| LN504 | not mine | A3's tuning; the story names the 540 nowhere |
| LN509 | taken | The Ultimate named in the owner's word, dated 2026-12-19, with the gods' reason for it (3.2) |
| LN510 | not mine | T3's sizes; the chain's mark names it |
| LN511 | not mine | T3's measure |
| LN512 | not mine | T3's |
| LN514 | not mine | T3's |
| LN513 | taken | Every kind's Ultimate a way out; the sample run that pays a debt plays grinds (7.6); sizes are T3's |
| LN515 | not mine | T3's |
| LN516 | not mine | The hosted ask's key |
| LN517 | not mine | The graphics' agent |
| LN518 | taken | Each place's ground and light written grimdark (5.2) |
| LN519 | taken | Each party's cue carries the setting's weight in its own design (5.3) |
| LN520 | taken | Every weapon reads as a weapon of its kind; brooms, cloths and ladles gone from every picture |
| LN524 | taken | The Attendants carry long staves with a lit blade |
| LN521 | taken | Every kind has its own build-up and Ultimate, named as a class; the mechanics are T3's |
| LN522 | taken | The 720 is one god trick among several (3.2, 6.5) |
| LN523 | taken | The draft builds the class; Velvet gives the 720 as an example ("like a seven-twenty") |
| LN525 | taken | The story's part of the instance mended: the way out is every kind's, not spin's alone |
| LN526 | taken | 5.2's ground and light written for the grimdark look; drawing it is T6's |
| LN527 | not mine | T7's |
| LN528 | not mine | T7's |
| LN529 | not mine | T3's |
| LN531 | not mine | T3's |
| LN530 | not mine | T3's |
| LN532 | not mine | T3's |
| LN533 | taken | The 720 is spin's Ultimate and each other kind gets its own (6.5, 13) |

## Decisions

The draft's section 15 gives each with its overrule. In short: the frame kept; the hook shortened; the owner's line at
every debt let go; the gods' reason is boredom; Velvet gives the 720 as his one example; fifteen parties and no cut
order; the Owing renamed the Bought; the Attendants fight with lit-bladed staves; Act 3's boss on the pool's deck and
the drop in the ending.

## Done and open

**Done.** A whole story at `docs/yard/only-skating/story/draft-4.md`: the hook and the friend's version, three titles
searched and the pick, the villain and why each boss must fall, ten recurring people with wants, fears, lines and who
introduces whom, three places with their ground and light, fifteen parties with wants and weapons, the run between
fights on the zine's page, each act's spine and pool with every line, the turn and its five hints, three runs told by
players, the intro, both seams, the ending and the loss, the screen list against both parity tables, every name
checked, the owner's rows, the hand-offs and the decisions.

**Open.**

- The lines are unjudged by a cold reader. The cold read at T7 reads them once a bible holds them.
- `T2-ending-by-fact` still says "a landed 720"; the fact the ending reads is now any debt let go. The synthesis
  amends the ask.
- The other kinds' Ultimates have no names yet. T3 names them; the story needs none.
- The base fails two checks this draft does not touch: `research.names-searched` (96 bible names never searched) and
  `story.seams` (the content's first fights come straight after an act's opening).
