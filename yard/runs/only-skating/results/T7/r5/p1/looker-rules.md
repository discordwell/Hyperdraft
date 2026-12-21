# T7 r5 p1: looker-rules

Stage T7 (the slice) of `only-skating`, round 5, part 1, 2026-12-21. Lane: graphics, at `10c0ea97c` with the p0
fixer's changes uncommitted on it. I changed no file of the lane. Paths are from the lane's root (`yard/...`,
`art-runs/...`) or the run folder (`run/...`); `client/` is `yard/games/only-skating/client/`.

**My lens.** The rules and the owner's rows: does the slice do what they say.

## How I looked

- **In the browser, by mouse**, on the lane's own build (`pnpm yard play --game only-skating --build`, from the
  head's client with the fixer's changes), in the machine's browser slot, each action by the page's own gesture:
  - 1440 by 900, Regular, from the title: the three intro screens, the first fight (a ride that wiped out, then a
    landing dragged onto a foe), the reward, the stash (took Regrowth and Patchwork Deck), the home scene, the run
    page, the second fight with the Scab's Bailiff, and a loss.
  - 1024 by 768, Hard, from the title: an empty turn ended, and its next price.
  - At both sizes, frames loaded through the page's hooks: the first fight (hover, then click, on every kind of thing),
    a no-foe card held in a drag, the Huntsman, the counter while a debt is owed, the Shop, the three endings, a
    reward card held by a right click with a rule word followed in, the Last Park, and the run page.
  - My browser and my play server are stopped.
- **In Node**: the text game played from seed 3 to Act 2 (every Land and Ride said against what the step did:
  `textrun-3.jsonl`), and a census of every anchor of words on all 147 scripted frames at 1440 by 900, drawn as the
  client's own `tips.test.tsx` draws them, with the wiki page a click would open and whether the build's wiki holds it
  (`census.json`, `texts.json`). Both are in my scratch folder.
- I read the builders' reports only as what they say they built. I did not run the gate.

## In one line

The turn does what its buttons say: every Land and Ride price I took came true to the point, the ride keeps the
line, an empty turn closes in, and the right click shows a card's upgrades and holds and nests explanations. But
most things on the fight that explain themselves open no wiki page on a click (every foe, every intent, health,
coin), the Huntsman's net is a question mark, a card held in a drag with no foe to pick shows nowhere it can go,
and a run won by *Skate with her* ends on a bare "You won".

## Found

Worst first. Each says where it shows and how to see it again. Shots are in my scratch folder's `shots/`.

1. **Things with a meaning open no wiki page on a click** (LN496; worst 2). A hover shows each one's words, but a
   click does nothing on every foe's plate and figure, every intent chip, Scuff's plate, the run bar's health, coin
   and act, the draw and discard piles, the map's stops and parties, and the people at the stash. The wiki holds a
   page for every foe of Acts 1 and 2 (`e:trooper` and the rest), and the shell's `Plate` takes a `page`
   (`packages/shell/src/ui/plate/Plate.tsx`), but `client/table.tsx` gives none to a foe's plate or its chips. The
   Dues chip names the term `dues`, which has no page in the wiki, so its click also does nothing (frame `last`).
   The census: of 187 anchors on the 147 frames that do nothing else, 99 name no page. The kinds on the bar, Grip,
   the closing-in hit and the spot do open theirs. To see it: the first fight, hover a Trooper's plate, then click it;
   the same with its "7" intent, the health and the coin (both sizes).
2. **The Huntsman's net is a question mark with no number** (L74: an intent is a symbol and a number; worst 2). His
   *Cast the Net* part draws the `unknown` glyph, titled "Unknown", and not the 25 points it reads.
   `client/table.tsx MECH_GLYPH` maps `mark` to the net glyph, but the pack's move puts `net`
   (`yard/games/only-skating/content/act2.ts` `NET`: `onLine("net", 25)`). Frame `encounter-a2_hunt`, both sizes:
   chips `["unknown", no number]` and `["burst", 6]` (shot `b1-hunt-1440x900.png`). Last round's Pay Wagon "?" was
   this same class.
3. **A card with no foe, held in a drag, shows nowhere it can go** (LN503, LN508; worst 2). The owner's row: the
   screen shows where a card can go while it is held. Dragging a no-foe card (Boneless here; Pressure Flip plays the
   same way) over the stage lights nothing: no ring, no lit stage or line, the plates unchanged. Only a card with a
   foe to pick rings its foes (`client/fight.tsx`, `aimedAt`), and the stage's drop (`data-drop="stage"`) has no look.
   The shell's ghost records what it is over (`data-drag-over`) and draws nothing for it. Frame `fight`, both sizes
   (shot `b1-drag-held-1440x900.png`). A click still plays it, as LN508 asked.
4. **A run won by *Skate with her* ends on a bare "You won"** (LN622, LN613; worst 2). Frame `ending-secret`
   (the control pressed in the Last Park): "YOU WON" and TITLE over Act 3's dome, with none of the secret ending the
   bible writes (`a4-free`: Velvet free, the kiss, the drop ship). `ending-won` is the same, so *Down at Last*
   (`a4-down`) never shows either. The bible places both in Act 4, which core lacks (ask `T2-fourth-act`). Act 3's
   own ending is fixed in T5 r7, which has not merged.
5. **The Shop lays the whole deck out for removal at rest** (LN539; worst 2). Under "75, Ends your visit", all 11
   cards of the deck stand as removal buttons, with no click to open them and no way back (frame `shop`, both
   sizes). Open on ask `T7-removal-back` (harness).
6. **The End turn price reads as two hits** (B5.21-words, B5.29-page-says; worst 1). On Hard at 1024 by 768 the
   first turn's button said "End turn: they close in for 2, and you take 12." I ended it empty, and health went 70
   to 58: 12 in all, the 2 inside it, where the words read as 2 and then 12. The next turn's said "they close in for
   4, and you take 4", one hit of 4. The words are `mechanics/line/observe.ts ridePrice`, the gameplay lane's.
7. **The Ride on price leaves out the coin their hits take** (B5.29-page-says; worst 1). First fight, 1440 by 900:
   "Ride on: you take 14 and wipe out: 4 more, and 2 energy next turn." Health went 70 to 52, as said. Coin went 99
   to 85, and the button said nothing of it. The Bayonet's chip says it ("whatever your Block doesn't stop, you lose
   in coin"); the price on the button does not.
8. **The home scene says "Don't buy anything off her" after the stash's offer** (LN578, B5.14-scene-shown;
   worst 1). Played at 1440 by 900: the stash offered two blessings and I took Regrowth. Then `a1-home` played.
   Wheels says "That's Velvet. She sells for the dark gods. Don't buy anything off her," and Velvet says how a debt
   is let off. The warning and the way out come after the first chance to buy. Velvet's "Nice LINE down the steps."
   still marks LINE as a rule word (ask `T7-story-terms`).
9. **The map key's six stops explain nothing** (LN496; worst 1). The key's Fight, Rest, Stash, Shop, Hard fight and
   Boss glyphs carry no tooltip on any run page (31 frames). The wiki has a page for a Rest (`t:rest`).
10. **Words a person would not say** (B5.21-words; worst 1). The Pay Wagon's trait: "its cannon fires twice a round
    of five moves" (frame `boss-act-1`). Walk on's spoken name, once a blessing is taken: "Walk on, for take no more"
    (its `aria-label`, core's words). The landing's sum with no trick: "0 + 22 = 22".

No defect I found stops a player going on.

### What holds, by playing it

- Every Land and Ride price I took came true: the wiped-out ride (14 and 4 more, two energy), the landing that felled
  a Trooper and carried 9 into the next, the empty turn's 12, and every landing I checked of the text game's run
  to Act 2 (a mend or a Block between explained each gap).
- Riding keeps the line (10 points through the ride). The closing-in hit goes 2, then 4.
- The title says ONLY SKATING and the owner's line exactly (LN535).
- The intro is three pictured screens. The stash offers three parts drawn at random (another three than the frame's)
  and the gods' two, and Walk on stays (LN545, LN597).
- A right click on an offered card holds its words with the upgraded card drawn (Revert+ adds a flip; LN528, LN529).
  A rule word in it opens beside it, and a click on it opens its page (LN537). A right click on the coin holds its
  words through a move away, and a click outside closes them (LN536).
- Each kind on the bar says what it is for and opens its page (LN606, LN598, LN604, LN607, LN609, LN610). Grip stands
  beside the bar (LN600). The counter says "Land 3 more to clear the debt" and outlines the kinds it needs (LN615).
  A spot wears its kinds' symbols (LN617, LN638). Each blessing wears its god's name and mark (LN624).

## The owner's rows, one by one

| Row | Holds? | How I read it |
|---|---|---|
| L20, LN22, B5.24-harder-shown, LN379, B5.21-one-way-board | Yes | Every stop's kind is drawn ahead; a hard fight is larger, ringed twice, with its pay tag |
| L57, L58, LN267, LN269, LN518, LN519, LN520 | Judged by look | The fights read dark and heavy; the troopers hold rifles. The band is `art.screens`, the look's |
| L60, L108 | The gate's | Fight pages hold numbers, glyphs and card words |
| L74 | No | Found 2 |
| L100 | Moot | No card of the pack makes a pending choice |
| L140, B5.13-resize, L57-figure-size, LN4011 to LN4014 | The gate's | Not swept by me |
| B5.21-words, B5.22-period-talk | Mostly | Found 6, 8, 10 |
| B5.24-intro-pictured | Yes | Three pictured screens, a line each |
| B5.26-licence | The gate's | |
| L61-dress, L61 | Yes | END TURN keeps its words; the ride glyph beside it while the line holds cards |
| B5.14-scene-shown | Mostly | The home scene plays (found 8 is its order); the endings do not (found 4) |
| B5.29-page-says | Mostly | Prices came true; found 6, 7 |
| B5.29-renders, B5.29-look-alike | The gate's | |
| B5.4-tip-every-control | Yes | Every control I met has a tooltip |
| B5.21-card-words | The band's | |
| LN294 | Yes | Coin is on every page I played |
| LN381 | Yes | The T5 r7 cards wait on T5's merge (asks `T5-card-*`) |
| B5.27-run-page | Yes | The zine's double page, the way taken, the ways open and the ways shut |
| B5.26-send-up, LN266, LN412 | Yes | No name of Warhammer 40,000 on any page I saw |
| LN496 | No | Found 1, 9 |
| LN501, LN502, LN619 | Yes | The line kept on a ride; a priced choice; the closing-in hit doubling |
| LN503, LN508 | Partly | A click plays it; found 3 |
| LN509, LN611, LN615 | Yes | ULTIMATE on the landing's ring; the feats by act in the wiki; the counter |
| LN528, LN536, LN537 | Yes | As above |
| LN539 | No | Found 5 |
| LN577 | Mostly | DON'T on each gift, the violet crack on her board, "there. you won't feel the next one." |
| LN593, LN594 | Withdrawn | LN597 keeps Walk on |
| LN600, LN604, LN606, LN607, LN609, LN610, LN617, LN624 | Yes | As above |
| LN613, LN614, LN620 to LN622 | No | Act 4 is planted frames only (ask `T2-fourth-act`); found 4 |
| LN661, LN665, LN666 | Not yet | Built in T5 r7, which has not merged: the starter is still five Ollies, four Braces and a Boneless |
| LN372, LN527 | Yes | No flat picture batch; the stage is Codex's Theatre |
| P17 | Yes | This report ends with what was done and what is open |

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Counted things whose click opens no page as one finding at worst 2 | One finding a thing | One cause: the client hands the shell no page for them | Split found 1 |
| Read LN496 as asking every thing's own page, a foe's included | Accept a tooltip alone where no page exists | The row: "clicking should bring up the wiki", and the wiki already holds the foes' pages | Mark found 1 worst 1 |
| Took the census from static markup of the frames, beside the browser | The browser alone | 147 frames by mouse would hold the one browser slot for hours; I confirmed each kind of thing by mouse at both sizes | Run the census in the browser |
| Did not run the gate | Run `pnpm yard check` myself | A looker plays; the fixer's gate is on this head | Run it |

## Late notes

Read at the start, at each append to my notes and before finishing: 239 rows, LN257 to LN669. No row was added while
I worked. Every id is in my result.

## Done and open

**Done.**
- Played the lane's build by mouse at 1440 by 900 and 1024 by 768, from the title, and looked at 12 frames by mouse
  at both sizes.
- Held every Land and Ride price I took to what happened, in the browser and in the text game.
- Took a census of every anchor of words on the 147 frames and the page each opens.
- Stopped my browser and my play server.

**Open**, worst first, all for the fixer: found 1 (no wiki page on a click), 2 (the net's "?"), 3 (a held no-foe card
shows nowhere to go), 4 (the endings; ask `T2-fourth-act`), 5 (the Shop's removal; ask `T7-removal-back`), then
6 to 10.
