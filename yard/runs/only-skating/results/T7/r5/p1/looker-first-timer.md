# T7 r5 p1: looker-first-timer

Stage T7 (the slice) of `only-skating`, round 5, part 1, 2026-12-20. Lens: a first-time player who has read nothing.
I fixed nothing. Paths are from the lane's root (`yard/...`) or the run folder (`run/...`). Shots are in this seat's
scratch folder (`pnpm yard stage scratch T7 --game only-skating --round r5 --part p1 --seat looker-first-timer`),
named below by file.

## In one line

The fight reads by eye and its previews are exact: a first-timer learns to land by the rings and to ride by End
turn's words. What the game hides is its costs. Winning a fight with a debt unpaid quietly takes 4 most health, a
Shop click on your own card removes it at once, and the 3D figures answer neither hover nor click. In this lane's
content the starter still has no trick card, so the first fight is Ollie and Brace alone, and the four trick counts
cannot move: that turn is dull.

## What I played

- **Build.** The lane's client build of 19:56 (`build.json`: `10c0ea97-dirty`; no source in `yard/games/only-skating`
  or `yard/packages` is newer). I copied it to my scratch and served it there with the bundled play server, one
  browser slot held. Server and browser are closed.
- **Run 1.** Regular, 1440 by 900, mouse. Full intro, fight 1 (three Troopers), the first part pick and the gods'
  offer (took Edge), the a1-home scene, the map, fight 2 (two Sisters and the Carver's Bailiff), fight 3. Lost in
  fight 3 at 1 health.
- **Run 2.** Hard, 1024 by 768, then 1280 by 720, mouse. Skipped the intro, fight 1 (two Wrights), part pick and Walk
  on, the Shop (bought one card), the stash, fight 2 (Wrights), fight 3 (Provost's Man and a Trooper), the a1-mid
  scene, a Rest (Fix opened and backed out of, then Rest), then the page reloaded with `?nowebgl` and the hard fight
  (the Provost) won on the 2D fallback.
- **Phone.** 844 by 390, touch: title, new run, intro, one card tapped in fight 1.

## Found

Worst first. "Worst" is the result schema's 1 to 3; none blocks play.

1. **Winning with a debt unpaid takes 4 most health, and nothing on the screen says so** (worst 3). Run 1: took Edge,
   felled the Carver's Bailiff without the feat, won fight 2: health went from 1/70 to 1/66. The offer's tip, the
   debt badge, the Debt, Bailiff and Blessing terms and the fight-won page never mention it. The only words are in
   the page's screen-reader live region: "The Carver's Bailiff takes 4 of your most health for the debt you left
   unpaid." The cost is in the engine (`yard/games/only-skating/mechanics/types.ts` `cut`) and not on the page
   (B5.29-page-says, LN262, LN577: what the bargain does to her). Shots 86-won2, 87-hover-heart, 90-hover-debtbadge2.
2. **The figures on the 3D stage answer neither hover nor click** (worst 2). Hovering or clicking a Sister, the
   Bailiff or Scuff shows nothing and opens nothing; only the plate and intent chips do (LN496: every thing on screen
   that has a meaning). The figures are the largest things on the fight. Shots 74, 76, 77, 78.
3. **The map's key drops the parties' icons from "Fight" partway through Act 1** (worst 2). Run 2 after the a1-mid
   scene: the key showed only the star for Fight while the map still drew fights as a bell, a dome, a helmet and a
   skull; after the Rest the five icons were back. A first-timer cannot read those stops from the key then (L20,
   LN22). Shots 252-map5, 252-key-zoom, 258-after-rest.
4. **The a1-home scene comes after the choice it warns about, and its picture contradicts its line** (worst 2). The
   first offer page draws Velvet and the old man with no names; the player takes or refuses the gods' gift there.
   Only then does Wheels say "That's Velvet. She sells for the dark gods. Don't buy anything off her." In the same
   picture Velvet's boots rest on the stone step and her board floats in front of her shins, so Scuff's "How are you
   doing that?" points at nothing (LN578, LN631 item 2). Shots 31-after-pick, 36-after-part, 37-scene2, 36-zoom-cast.
5. **A bought card stays on the Shop shelf** (worst 2). After buying Kick Turn it still stands in the row, price
   greyed, and its tooltip is an empty box. A first-timer reads it as still for sale (B5.4). Shots 229-after-buy,
   230-hover-bought.
6. **The Bailiff's hit is said with its bonus twice** (worst 2). Intent tip: "Hook: 6 damage; half again as hard";
   plate: "Next: Hook 24 (half again as hard)". The number already holds the half (12 Block took the whole 6), but
   the words read as 9 and 36 (B5.29-page-says). Shots 57, 62, 75.
7. **The first fight has no trick to play, so the slice's turn is dull** (worst 2). This lane's starter is five
   Ollies, four Braces and a Boneless (`yard/games/only-skating/content/keys.ts` `STARTER`). LN661's starter, one card
   of each kind, is in the gameplay lane's content and not here. A first-timer meets four kind counts, Grip, the
   closing count and the debt counter that nothing in hand can move, and plays Ollie and Brace for two fights. It
   reaches this lane with T5's merge; the look should be repeated then. Shots 07, 20, 55.
8. **On a phone a hand card shows only its name and glyph** (worst 2). The face below the glyph is empty; what the
   card does is behind a hold, and nothing on the page says to hold. I did not test the hold. Shots 303, 304.
9. **Two ways out on the first offer page** (worst 1). "Leave" (tip: "LEAVE THEM") and "Walk on" (tip: "Leave their
   blessings. You owe nothing for it.") stand on one page; neither says whether the other choice stays. Picking a
   part keeps the offer open on the map, which a first-timer finds out only by trying. Shots 31, 34, 35, 39.
10. **After the Shop the run walks into the stash without showing the map** (worst 1). Run 2: Leave at the Shop
    opened a "STASH" page; the stash was the only way on. The player never sees the step. Shot 232-map2.
11. **The pages between fights are flat and bare** (worst 1). The Rest is two cream tiles on an empty page; the stash,
    the reward pages and the part pick are plain panels; the part page and the card page after the hard fight carry
    no heading and no coin line (87 to 114 coin passes unseen); a loss is "YOU LOST" and TITLE over the empty stage,
    with no line or picture (B5.27-run-page, LN518). Shots 101-loss-b, 232, 254, 270, 271.
12. **The Fix page shows only the upgraded faces** (worst 1). Nothing marks what changes: Long Rail+ reads as Long
    Rail but for its cost, Ollie+ the same but for 0 energy; the tip says only "UPGRADE KICK TURN". Shots 255, 256.
13. **The bar's line number is not the hit** (worst 1). The bar showed "18" while each ring showed 24 (12 x 1.5 + 6).
    The multiplier is said only in a ring's tip. A first-timer reads the bar as the damage. Shot 69.
14. **Things pop in** (worst 1). After a foe falls, the remaining foe's plate, intents and the debt counter vanish for
    about two seconds and come back; Ollie's card art drew blank and filled in seconds later. Seen under software
    WebGL at load 75; check on a GPU. Shots 82a, 82b, 64, 65.
15. **A fully blocked hit floats "-0" over Scuff** (worst 1). Shot 264.
16. **The 2D fallback is not grim** (worst 1). With `?nowebgl` the Provost is a flat beige stand-in with a blank face
    over the rendered backdrop, and Scuff stands about a third of his height (LN518, LN519). Shot 261.
17. **Intro screens 2 and 3 are flat stand-ins after screen 1's grim render** (worst 1). Screen 2 is a beige flat
    figure and pool; screen 3 is the notebook road, its "DON'T" drawn across the four god sigils. Shots 05, 06.
18. **Words a first-timer trips on** (worst 1, B5.21-words):
    - the wiki rule "Seen" is an internal name, and its line "In Act 1 a feat that has let a debt go lets no other
      go" reads as a riddle (shot 53);
    - "The Carver: He collects for the Carver." says nothing (shot 67);
    - Pebble's face, "Hard puts it in your deck, and nothing takes it out. A stone under your wheels. It does nothing.
      It takes a place in your hand.", runs 26 words on five lines at 11 px (shot 213);
    - "Mend: Bless the Wheels: heals Wright for 5" reads as the cast member Wheels (shot 214);
    - the Rest rule says the gods make their offer at a rest, but the first offer comes at the home stop (shot 31);
    - "LAND 3 more to clear the DEBT" does not say three kinds; its tip does (shot 56).
19. **The rules list spells out the secret ending** (worst 1). The "?" list in Act 1 holds "Skate with her ... only with
    the 8x4 in the line and all eight blessings free and clear." A first-timer reads the whole recipe of a secret on
    the first map (LN613, LN621, LN664). Rules text in my scratch, rules-text.txt.

## The owner's rows, read in play

- **LN267, LN269, LN518, LN519, LN520.** The fight stage and the scenes are dark, heavy and lit like a film: cathedral
  spires, chains, pink haze. Troopers in greatcoats with bayonet rifles, armoured Sisters with swords and bells, the
  robed Wrights, the Provost's Man with a pistol, the horned Bailiff with a hooked blade, Lord Alabaster's metal dead
  with a spear: each reads at once, and each weapon reads as a weapon. The flat pages (finding 11), intro 2 and 3
  (finding 17), the map's cream discs and the 2D fallback (finding 16) are not grim.
- **LN496, LN536, LN537, LN606.** Every rule word, chip, ring and control I hovered has a tip. A right click holds it;
  a rule word inside opens its own tip beside it; a click opens the Rules page. Each kind's tip says what it is for
  ("Spin is the best kind for big damage", "Grind is for Block", Hands and Grip, flip saves a symbol). The figures are
  the gap (finding 2).
- **LN501, LN502, LN619, LN599.** Ride on keeps the line; the tip prices it ("you take 20 and wipe out: 4 more, and 2
  energy next turn"). The closing hit went 2 then 4. On a ride, decay took a spin and a grind. Whistled turns End
  turn off and says how to land.
- **LN503, LN508.** A click and a drag both play a card. Pressure Flip now takes no foe; I held it but did not play it.
- **LN528.** A right click on a reward card shows its upgrade as a card, with a Wiki button.
- **LN539.** Not met (open item 1).
- **LN545.** The first selection is three parts, after fight 1.
- **LN593, LN596, LN597.** Walk on is drawn beside the offer and works; it answers with "suit yourself. we'll be there
  when you fall."
- **LN577.** The gods' lines are sinister and short. What the bargain does to her is hidden (finding 1).
- **LN600, LN609, LN615, LN617.** Grip is a count beside the bar. The counter under the bar says how many more to land.
  Each kind has one symbol on the map, the bar, the spot and the cards.
- **LN611, LN612, LN624.** The Feat tip names the feat by act; the Blessing tip says two an act and eight a run; the
  four gods are the game's own (the Carver, the Scab, the Catch, the Kick), each with its kind.
- **LN661.** Not in this lane's content (finding 7).
- **LN535.** The title's line is exactly "In the grim darkness of the far future, there is only skating".

## Open

Each waits on an ask already filed.

1. **LN539: the Shop lays out the whole deck as its removal row** (worst 3). One click on a deck card removes it,
   pays 75 and can end the visit ("Ends your visit"); there is no back-out. Ask `T7-removal-back`. Shots 224 to 227.
2. **Story captions mark rule words mid-sentence** ("Nice LINE down the steps.") (worst 1). Ask `T7-story-terms`.
3. **The title and new-run pages are the shell's flat slate** (worst 1). Ask `T7-front-pages`.
4. **One card in two faces, small in the deck panel, the Fix page and the upgrade peek** (Lockdown's name at 10 px,
   rules at 11 px) (worst 1). Ask `T7-button-face`. Shots 28, 94, 255.

## Left

- No boss, no Act 2, no won ending: run 1 lost in fight 3, run 2 stopped after the hard fight.
- I did not replay my run logs to their final state.
- On the phone I played one card by tap; I did not test a hold, the map or the offer there.
- Motion levels were not checked.
- I ran no gate, cold read or loop: those are the builders'.

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Played the lane's built client, copied to my scratch and served there | `pnpm yard play --build` in the lane | The build is newer than every source; building in the lane writes its tree and the build folder all lookers share | Build with `--build` and look again |
| Took a blessing in run 1 and walked on in run 2 | Refuse in both | The debt loop is the mechanic a first-timer meets first | None needed |
| Filed the missing trick starter (finding 7) though the content is the gameplay lane's | Leave it to T5 | The brief makes a dull slice a finding, with the turn | Drop it once T5's merge reaches this lane |
| Filed the secret ending in the rules list as a finding (19) | Ask the owner | LN664 makes the ending rare; a recipe on the first map undoes that | Say the list may name it |

## Late notes

Read at the start, at each append to my notes and before finishing: 239 rows, LN257 to LN669, unchanged.
