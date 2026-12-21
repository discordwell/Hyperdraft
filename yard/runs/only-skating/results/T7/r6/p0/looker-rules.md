# T7 r6 p0: looker-rules

Stage T7 (the slice) of `only-skating`, round 6, part 0 (look-fix), 2026-12-21. Lane: graphics, at `2b3d1a4f4` (the r5
checkpoint, a clean tree). I changed no file of the lane. Paths are from the lane's root (`yard/...`) or the run folder
(`run/...`); `client/` is `yard/games/only-skating/client/`.

**My lens.** The rules and the owner's rows: does the slice do what they say.

## How I looked

- **In the browser, by mouse,** on the head's build (its `build.json` names `2b3d1a4f`), served by my own play server,
  in the machine's browser slot:
  - 1440 by 900, Regular, from the title: New run, the three intro screens, the first fight played by the page's
    gestures (cards clicked, a ride by END TURN, landings by a drag of the line), to its reward.
  - 1024 by 768, Hard, from the title: the same, against two Wrights, to the reward.
  - At both sizes, 34 frames loaded through the page's hooks, each looked at by hover, click and right click.
  - My browser and my play server are stopped.
- **In Node:**
  - The text game on seeds 7 and 11, the second with rides. Every Land and Ride price was held to what the step did.
  - A census of every anchor of words on the 155 scripted frames, and the wiki page each names.
- I read the builders' reports only as what they say they built. I did not run the gate.

## In one line

The fixer's work mostly holds by mouse. The net reads 25, a held card lights the stage, both endings play, and the
prices come true. But a foe, a part or a deck card still opens no page on a first click: the wiki file loads only after
a right click. The secret ending draws one picture where the owner asked for a kiss and a drop ship. The Wright's Mend
chip says 0 and then undoes her landing.

## Found

Worst first. Each says where it shows and how to see it again. The shots are in my scratch folder's `shots/`.

1. **A click on a foe, a part or a deck card opens nothing until the player has right-clicked once** (LN496; worst 2).
   - On a fresh page, a click on a Trooper's plate or figure opens no page. So does a click on Organ Trucks on the run
     bar, or on an Ollie in the deck drawer.
   - Right-click the coin, click outside, and the same click on a Trooper opens `e:trooper`.
   - Cause: the shell reads `wiki/ask.json` only when an explanation is first held (`packages/shell/src/ui/Tip.tsx`
     `hold` calls `wantPages`). Until then, `wiki/pages.ts` `hasPage` knows only the terms' pages (`t:`).
   - So every `e:`, `r:` and `c:` page is dead to a first-time player who never right-clicks. Pages that are terms
     (health, coin, the kinds, the piles) open at once.
   - The fixer's test (`client/test/fixer-r5p1.test.tsx`, "gives each foe's plate its wiki page") checks the plate's
     `page` and never a click, so it passes.
   - To see it: frame `fight` on a fresh page, both sizes. Click a Trooper's plate: nothing happens. Then right-click
     the coin, click outside, and click the plate again: its page opens (shot `A-foe-wiki-after-held-1440x900.png`).
2. **The secret ending draws one picture under all its lines** (LN622, LN578; worst 2).
   - The bible's `a4-free` holds five pictures: the signs go out; Velvet skates the air; the kiss; Velvet in a naval
     officer's coat flying a drop ship of the Unbending; the ship setting down.
   - The slice draws only the first, Scuff and Velvet in the park, under every line.
   - So the kiss, the coat and the drop ship the owner asked for never show. "Hold on to something, lads. I don't do
     landings." plays over the park, with no ship and no lads.
   - Cause: `client/slice.tsx` `bibleScene` keeps one art key a scene (`scene/<key>`) and drops the wordless pictures
     (`text !== ""`). The finals hold one picture, `scene.a4-free`.
   - Frames `ending-secret` to `ending-secret-5`, both sizes (shots `A-ending-secret-2-1440x900.png`, `-4`).
3. **The Wright's Mend chip says 0, then the Wrights undo her landing** (L74, B5.29-page-says; worst 2).
   - On their turn 2, each Wright's chip reads "Mend 0", with the words "Bless the Wheels: heals Wright for 0.". The
     move mends every Wright 5.
   - I landed 6 on Wright 1. Its mark said "Wright 1 stands at 16. You take nothing." After their turn it stood at 22.
   - Cause: core prices a mend at the state before her end, short of full health (`packages/core/src/parts.ts`,
     `mend`). `client/table.tsx` draws that number, and the landing's words (`client/line.tsx`, from `turn.tsx` `took`)
     say nothing of a mend that leaves a foe's health where it was.
   - When the mend leaves a foe lower, the mark gives two numbers for one foe: "Wright 1 stands at 10. Wright takes 2."
     (Hard, 1024 by 768, from the title).
   - To see it: frame `encounter-a1_hung` at 1024 by 768. Play two cards, ride, then read the chips and land on Wright
     1 (shot `A-wright-turn2-1024x768.png`).
4. **Wheels and Velvet at the stash show no tooltip** (LN496; worst 1).
   - Their anchors (`client/views.tsx` `HomePerson`) stand in the home layer, which is `aria-hidden`, under the reward
     page's region.
   - A hover at their centres reaches `[data-region=reward]`, so their words ("She runs the cart") never open.
   - Frame `stash`, both sizes (shot `A2-stash-1440x900.png`).
5. **A Trooper's trait says one less than its hit** (B5.29-page-says; worst 1).
   - The trait reads "Its hits are 1 more for each other Trooper standing."
   - The hit counts the Trooper itself (`yard/games/only-skating/content/act1.ts`, `perStanding(4, "trooper")`). Three
     Troopers hit for 7, which is 4 + 3.
   - The wiki's page has it right ("plus 1 for each Trooper on the board").
   - The words are the pack's (`LEVY`). Frame `fight`: hover a Trooper.
6. **"They close in for 0"** (B5.21-words; worst 1). In the Last Park the End turn price reads "End turn: they close
   in for 0." (frame `last-velvet`) and "they close in for 0, and you take 43." (frame `last-receiver`). A hit of
   nothing is said as a hit. These are the line's words (`mechanics/line/observe.ts`), the gameplay lane's.
7. **Things with a meaning that open nothing and have no ask** (LN496; worst 1).
   - The map key's Fight shows its parties' faces. A hover over one says "The Sisters of the Stair: A fight against the
     Sisters of the Stair.", and a click opens nothing.
   - The Shop's prices (a coin and a number beside each card) anchor no words at all.
   - Frames `run` and `shop`, both sizes.

No defect I found stops a player going on.

### Still open from round 5, each on a filed ask

- **The Shop lays the deck out for removal at rest, with no way back** (LN539; worst 2). Ask `T7-removal-back`. Frame
  `shop`: 11 removal cards at rest.
- **An intent chip opens no page** (LN496; worst 1). Ask `T7-intent-page`.
- **Act 3 and 4 foes, Velvet and the Receiver name pages the built wiki lacks** (`e:mummer`, `e:seer`, `e:velvet` and
  six more; LN496; worst 1). Ask `T7-foe-pages`. The people have no page kind: ask `T7-people-pages`.
- **The prices' words** (B5.29-page-says, B5.21-words; worst 1). Ask `T7-price-words`.
  - The Ride on price leaves out the coin taken: "Ride on: you take 18 and wipe out", while coin went 99 to 81.
  - "End turn: they close in for 2, and you take 23." reads as two hits.
  - A landing with no trick is said as "0 + 12 = 12".
- **A scene's words marked as rule words** ("I can't LAND.", "I don't do LANDINGS.", "Nice LINE"; worst 1). Ask
  `T7-story-terms`.

### What holds, by playing it

- **The title** says ONLY SKATING and the owner's line exactly (LN535).
- **A new run** opens on three pictured intro screens, each with a line or two, on Regular and on Hard (B5.24-intro-pictured).
  Hard deals the Pebble.
- **The prices came true.** Every Land and Ride price I took matched the step, at both sizes and in the text game:
  - The ride: 70 to 48, which is 18 and 4 more for the wipe-out.
  - Hard: 70 to 64.
  - Each landing's "You take N, and lose N coin".
- **Riding** keeps the line, 12 points and then 18 (LN501, LN502). The closing-in hit goes 2, then 4 (LN619).
- **The Huntsman's Net** reads net 25 (L74).
- **A card held with no foe** lights the stage in a dashed outline, stronger over it, and drops to play (LN503, LN508).
- **The endings.**
  - *Down at Last* plays `a4-down` and the last page, then "You won / Down at Last".
  - The secret ending plays its lines, then "You won / Free and Clear". Its pictures are found 2.
- **Fight won** heads the reward with its coin.
- **A right click** on a reward card or a Shop card holds it with its upgraded face (LN528).
  - A rule word inside opens beside it, and a click opens its page (LN536, LN537).
  - The Fix page's tooltips say what changes ("It costs 0 energy, not 1.").
- **The bar.** Each kind says what it is for and opens its page (LN606, LN598, LN604, LN607, LN609, LN610). Grip stands
  beside the bar (LN600). The counter says "Land 3 more to clear the debt" (LN615).
- **The gods.**
  - Each blessing wears its god's name and its kind's sign, cracked (LN624, LN617).
  - DON'T is stamped on each gift, and the gods speak in lower case (LN577).
  - A 720 that lets a debt go says "yeah, consequences are for other people." (LN264).
- **The stash and the Rest.** The stash offers three parts drawn at random, and the gods' two blessings with Walk on
  (LN545, LN597). The offer stays open on the map.
- **The run page** is the zine's double page. Every stop's kind is drawn ahead, and the hard fight is larger, with its
  pay tag (L20, LN22, B5.24-harder-shown, B5.27-run-page).
- **The look** is dark and heavy (LN518). The Troopers hold rifles with bayonets (LN520), and every party reads as its
  trope (LN269).

## The owner's rows, one by one

| Row | Holds? | How I read it |
|---|---|---|
| L20, LN22, B5.24-harder-shown, LN379, B5.21-one-way-board | Yes | Every stop's kind is drawn ahead; the hard fight larger, with its pay |
| L57, L58, LN267, LN269, LN518, LN519, LN520 | Judged by look | Dark, heavy, menacing; weapons read as weapons; the band is `art.screens` |
| L60, L108 | The gate's | Fight pages hold numbers, glyphs and card words |
| L74 | No | Found 3 (Mend 0); the net now reads 25 |
| L100 | Moot | No card of the pack's base makes a pending choice (Scout draws 2) |
| L140, B5.13-resize, L57-figure-size, LN4011 to LN4014 | The gate's | Not swept by me |
| B5.21-words, B5.22-period-talk | Mostly | Found 6; open on `T7-price-words`, `T7-story-terms` |
| B5.24-intro-pictured | Yes | Three pictured screens, a line or two each |
| B5.26-licence | The gate's | |
| L61-dress, L61 | Yes | END TURN keeps its words in the game's mint, with the ride's sign |
| B5.14-scene-shown | Mostly | Found 2 (the secret ending's pictures) |
| B5.29-page-says | Mostly | Prices came true; found 3, 5; open on `T7-price-words` |
| B5.29-renders, B5.29-look-alike | The gate's | |
| B5.4-tip-every-control | Yes | Every control I met has a tooltip |
| B5.21-card-words | The band's | |
| LN294 | Yes | Coin is on every page of a run I played |
| LN381 | Yes | The T5 cards wait on T5's merge (asks `T5-card-*`) |
| B5.27-run-page | Yes | The zine's double page, the way taken, the ways open and shut |
| B5.26-send-up, LN266, LN412 | Yes | No name of Warhammer 40,000 on any page |
| LN496 | No | Found 1, 4, 7; open on `T7-intent-page`, `T7-foe-pages`, `T7-people-pages` |
| LN501, LN502, LN619 | Yes | As above |
| LN503, LN508 | Yes | The stage lights for a held card; no card of the pack takes a foe |
| LN509, LN611, LN615 | Yes | ULTIMATE on the rings; the feats are terms; the counter |
| LN528, LN536, LN537 | Yes | As above |
| LN539 | No | Open on `T7-removal-back` |
| LN577 | Yes | DON'T, the violet crack, the gods' lines |
| LN578, LN622 | No | Found 2 |
| LN613, LN614, LN620, LN621 | Planted | The park, Velvet at 1, the Receiver and Skate with her are frames; Act 4 waits on `T2-fourth-act` |
| LN600, LN604, LN606, LN607, LN609, LN610, LN617, LN624 | Yes | As above |
| LN661, LN665, LN666 | Not yet | T5's work, not merged: the starter is still five Ollies, four Braces and a Boneless, so a first fight holds no trick |
| LN372, LN527 | Yes | No flat picture batch; the stage is Codex's Theatre |
| P17 | Yes | This report ends with what was done and what is open |

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Found 1 is worst 2 and the fixer's | Call it the harness's alone | The client can ask for the wiki file at start, or the shell can; the row fails for every player who never right-clicks | Mark it worst 1, or file it to the harness |
| Found 2 is worst 2 | A picture batch for Act 4 later | LN622 names the kiss and the drop ship; the bible already writes their four pictures, and the line spoken over the park refers to them | Drop to worst 1 until Act 4 is built (ask `T2-fourth-act`) |
| Found 3 is worst 2 | Worst 1, the chip being core's | The landing's choice is the turn's decision, and the page says a foe will stand where it will not | Mark it worst 1 |
| Took the frames through the page's hooks, beside two runs from the title | A whole run by mouse | The browser slot was held about two hours by the other lookers; the frames reach Acts 3 and 4, which a run by mouse would not | Play a whole run |
| Did not run the gate | Run `pnpm yard check` | A looker plays; the fixer gates | Run it |

## Late notes

Read at the start (239 rows, LN257 to LN669), at each append to my notes, and before finishing (241 rows). LN749 and
LN750 were added while I worked. Both are placed at A6, so they are not mine. Every id is in my result.

## Done and open

**Done.**
- Played the head's build by mouse at 1440 by 900 (Regular) and 1024 by 768 (Hard) from the title, through the first
  fight to its reward.
- Looked at 34 frames by hover, click and right click at both sizes.
- Held every Land and Ride price I took to what the step did, in the browser and in the text game.
- Took a census of the anchors and their pages on 155 frames.
- Stopped my browser and my play server.

**Open**, worst first, all for the fixer:
- Found 1 (a first click opens no `e:`, `r:` or `c:` page).
- Found 2 (the secret ending's pictures).
- Found 3 (Mend 0).
- The Shop's removal (ask `T7-removal-back`).
- Found 4 to 7.
- The round-5 items still on their asks.
