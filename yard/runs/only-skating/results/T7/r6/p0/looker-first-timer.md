# T7 r6 p0: looker-first-timer

Stage T7 (the slice) of `only-skating`, round 6, part 0 (shape `look-fix`), 2026-12-21. Lens: a first-time player who
has read nothing. I fixed nothing. Paths are from the lane's root (`yard/...`) or the run folder (`run/...`). Shots are in
this seat's scratch folder (`pnpm yard stage scratch T7 --game only-skating --round r6 --part p0 --seat looker-first-timer`),
named below by file.

## In one line

The fight still reads by eye, and most of last round's hidden costs are now on the page: the gods' cut is said on the
gift, the debt chip and the fight-won page, a bought card leaves its place, and the fix says what changes. What a
first-timer still cannot see is where the run is taking him and what its people say: one-way steps skip the map (once
straight into a hard fight), every fight's spoken line sits only in the screen reader's region, and a scene with Lord
Alabaster opens a fight with the Provost. The starter still has no trick card in this lane, so the first fights are
Ollie and Brace, and a blessing taken in Act 1 cannot be paid.

## What I played

- **Build.** The lane's client build at `2b3d1a4f` (the lane's head, clean; built in the lane at 06:20). I copied it
  to my scratch and served it there with the bundled play server, holding one browser slot. Server and browser are
  closed; the lane's tree is unchanged.
- **Run 1.** Regular, 1440 by 900, mouse. The intro, fight 1 (three Troopers), the reward, the part pick and the gods'
  offer (took Up the Sleeve, the Catch), the a1-home scene, the map, fight 2 (the Pressed Men and the Catch's Bailiff),
  fight 3 (two Wrights and the Bailiff), fight 4 (the Provost's Man, a Trooper and the Bailiff). Lost in fight 4.
- **Run 2.** Hard, 1024 by 768, mouse. Skipped the intro. Fight 1 (two Wrights), Walk on at the offer, the Shop, the
  Wrights' Shrine, the Wrights, the stash, the a1-mid scene and the Provost (hard), the Attendants, the a1-late scene,
  Wanted, a Rest (Fix opened and backed out of, then Rest), the boss (the Pay Wagon). Lost on the boss's last turn.
- **The rules.** The Rules list, and one question in its Ask box.
- **Phone.** 844 by 390, touch: title, new run, intro, fight 1 (a tap, a hold, a landing), turned upright and back.
- **Replay.** I replayed run 2's log through the lane's own engine (`replay/last-land.ts` in my scratch) to read the
  ring's words on the boss's last turn, which I had not hovered. They said the run would end. No defect there.

## Found

Worst first. "Worst" is the result schema's 1 to 3; none blocks play.

1. **The starter still has no trick, so the first fights are dull and an Act 1 debt cannot be paid** (worst 2). The
   lane's starter is five Ollies, four Braces and a Boneless (`yard/games/only-skating/content/keys.ts` `STARTER`);
   LN661's starter is in the gameplay lane (ask `T5-client-starter`, open). Fight 1 is Ollie, Ollie, land; the four kind
   counts and Grip cannot move. In run 1 I took a blessing after fight 1. The Act 1 feat is a Hat Trick (three kinds) or
   an Ultimate (four of one). My deck held one Hands card, and three rewards in a row offered no grind, so the debt
   could not be paid. The Catch's Bailiff came to every fight, doubling 4, 8, 16, 32, and the run died in fight 4. The
   pages say the feat; nothing says this deck cannot make it. Shots 06, 28, 39, 55.
2. **Every fight's spoken line is hidden from a sighted player** (worst 2). Each fight opens with its party's line,
   and some won fights end with Scuff's: "That's her off the poster! Stop, in the Colonel's name!", "Give us those
   wheels. We'll bless them.", "This rail is spoken for, miss.", "Get your own!". Each sits only in the page's
   screen-reader live region (a 1 px box clipped to nothing), and no caption draws it. These lines are the game's way of
   talking (B5.22-period-talk), and they tell who is after her and why (LN578: the story hangs together). To see it:
   start any fight and read the `[aria-live]` region. Shots 101-start, 82-fight2.
3. **A day's scene plays beside a fight it has nothing to do with** (worst 2). Run 2: the stash's only way on was the
   Provost's hard fight. Lord Alabaster's a1-mid scene played first ("Please get off. You're standing on my
   collection."), then the fight was the Provost and no collector. A first-timer reads the scene as the fight's cause
   (LN578). Ask `T5-story-seams` named this third seam and is closed. The r5 fixer called it the map's placing of
   scenes, not a line. Shots 90-after-stash, 91-scene2, 92-provost.
4. **On a phone, a tap plays a card whose face is blank** (worst 2). The hand's cards show a name and a glyph only. A
   tap on Boneless played it at once (line 4, Block 4). Its words open only on a hold, which shows the face, "Tap it to
   play it, or drag it up onto the stage", and the upgrade. Nothing on the page says to hold. A first-timer plays cards
   without knowing what they do (LN4012 holds by the letter; the slice's turn does not read). The r5 fixer's decision
   says "a tap shows its face"; in this build a tap plays. Shots 122, 123, 124.
5. **The run page between fights is still the pale zine map with a flat cartoon skyline** (worst 1). The fights,
   scenes and intro are grim. The map is cream discs on slate under a teal and navy skyline. The stash, the reward,
   the part pick, the Rest and the Shop are flat slate tiles over the darkened place (LN518, LN519, B5.27-run-page).
   It is drawn in code (`client/standins.tsx` `mapPage`). Shots 26-map, 89-stash, 105-rest.
6. **The desk's loss page is bare** (worst 1). "YOU LOST" and Title over the darkened place: no line, no picture, no
   word of how far she got. The brief asks for an ending either way. Shot 59c-end.
7. **Hard fights wear a badge in the map's art that nothing explains** (worst 1). Under each double-ringed hard fight
   the map image (`map/act1`) draws a small rail-like mark. It is not in the key, has no tip, and a click on it opens
   nothing (L20, LN22, B5.4-tip-every-control). Shots 26-map-z, 27b.
8. **The Pay Wagon's "Pays health" chip is a plain heart and 13** (worst 1). It means the Wagon loses 13 of its own
   health for each Trooper it calls; a first-timer reads a heart and a number as a heal (L74). Shot 111b.
9. **The Sergeant looks like a Trooper** (worst 1). In the Pressed Men the 28-health Sergeant is the Trooper model
   with a lighter helmet. Which of the three soldiers is the strong one shows only on the plates (L74, LN269). Shot
   28-sgt-z.
10. **The Closing In tip is narrower than the rule** (worst 1). The bar's count says "If you ride on, they close in and
    hit you for 2 more". End turn on an empty line also closes in ("End turn: they close in for 2, and you take 23"
    before any card is played). The Rules list says it right: "Every turn you end without landing"
    (B5.29-page-says). The words are `client/line.tsx` `Count` for `closing`. Shots 07c, 08c.
11. **The boss stop and the star fights name no one** (worst 1). A fight's tip names its party
    and spot. The boss's says "Boss: 95 to 105 coin, a part and a card" and not who (the Pay Wagon), and a star fight
    names no party. Shots 109a, 54a.
12. **Uncommon cards wear the hover colour** (worst 1). An uncommon card's border is the same teal as a hovered or
    picked card. In run 2's first reward, two of three cards looked already picked. Shots 74-offer, 75a.
13. **The Rules list opens on its narrowest words** (worst 1). The first two entries are Dues and Strongbox, before
    Spin, Line and Land. The same order shows from the title. One question in the Ask box ("how do I pay a debt")
    gave two buttons both named "Debt" side by side. The Cut's page says "never under 30", which no tip on the fight
    says, and its comma wraps to the start of a line. Shots 60-rules, 62-ask, 63-cut.
14. **Words a first-timer trips on** (worst 1, B5.21-words):
    - the Trooper's "whatever your Block doesn't stop, you lose in coin" reads as coin instead of health; the step takes
      both (70 to 58 health and 99 to 87 coin), as the ring rightly says (shots 08a, 12b);
    - the Catch's Bailiff says his grip loss twice: "if it gets through, it takes 1 grip. The Catch: if his hook gets
      through, you lose 1 grip" (shot 29b; the class of ask `T7-hit-counted`);
    - a ring says "spend a Grip" when it is the Bailiff who takes it (shot 33a);
    - "Fells The Catch's Bailiff", with a capital The mid-sentence (shot 46a);
    - "Mend: Bless the Wheels: heals Wright for 0", shown as an intent "+0" while both Wrights are whole (shot 43a;
      ask `T7-pack-words`);
    - Pebble's face is still 26 words on six lines, opening "Hard puts it in your deck" (shot 71-pebble-z);
    - the Rest rule says the gods offer "at the stash where the run starts", but the first offer comes on the part page
      after fight 1, and the map calls only the X stops a stash.

## Fixed since last round, seen in play

- The cut a debt left unpaid is said on the gift's tip, the debt chip, the Debt term and the fight-won page ("♥ -4":
  "The gods took 4 of your most health"). Shots 21a, 23c, 38a.
- A bought card leaves its place empty. Shot 80-bought.
- Each fix's tip says what changes ("It costs 0 energy, not 1"). Shots 107a, 107b.
- The figures on the stage open their plate's words on hover. Shots 08b, 29d, 40c, 56b.
- Every reward page a fight pays heads "Fight won" and its coin, the hard fight's part page too. Shot 94-hardwon.
- Intro screens 2 and 3 are drawn in the grim style. Shots 04, 05.
- The a1-home picture has Velvet on her board in the air; Wheels' warning holds on either side of the offer. Shots 24,
  25a, 25b.
- The rules list no longer spells out the secret ending: "It shows only when you have earned it."
- After the Shop the map showed (run 2); Leave and Walk on each say what they do.

## The owner's rows, read in play

- **LN267, LN269, LN518, LN519, LN520.** The fight stage and the scenes are dark, heavy and lit like a film. The Troopers
  carry bayonet rifles, the Provost's Man a pistol, the Wrights claw poles and censers, the Attendants glaives, the
  Bailiff hooked blades; each weapon reads as a weapon. The Pay Wagon is a riveted strongbox on tracks with a cannon.
  The map and the pages between fights are not grim (finding 5), nor are the title and new-run pages (open 3).
- **LN496, LN536, LN537, LN606.** Every rule word, count, ring, chip and figure I hovered has a tip. Each kind's tip
  says what it is for ("Spin is the best kind for big damage"). A right click on a reward card holds its words with the
  upgrade and a Wiki button (LN528).
- **LN501, LN502, LN599, LN610, LN619.** Ride on keeps the line and prices the ride ("you take 14 and wipe out: 4
  more, and 2 energy next turn. Their turn takes 1 grip. Decay takes a hands."). Decay took a flip when the line held a
  flip and a grind. Closing in went 2, 4.
- **LN600, LN609.** Grip is a count beside the bar; Hands tricks raise it.
- **LN615.** The counter under the bar says "Land 3 more to clear the debt", and counted down as I played kinds.
- **LN617, LN616.** The spot's kinds show by the same symbols on the map, the bar and the cards. A spot's tip says it
  "favours" its kinds; the line showed ×1.33 for a spin on a spin spot.
- **LN577.** The gods' lines are short and sinister ("we've got you now. we won't let go."); the cut is now said.
- **LN593, LN594, LN596, LN597.** Walk on is drawn beside the offer and works ("suit yourself. we'll be there when you
  fall."). Moving on from the map refuses the offer.
- **LN539.** Unmet (open 1).
- **LN545.** The first part pick offers three parts, after fight 1.
- **LN661.** Not in this lane's content (finding 1).
- **LN535.** The title's line is exactly "In the grim darkness of the far future, there is only skating".
- **LN4012, LN4014.** A hold opens a card's words on a phone. Held upright, the page says "Turn the phone."; turned
  back, the fight was where it was.
- **LN503, LN508.** A click and a drag both play a card; while dragged, the stage is ringed. I did not meet Pressure
  Flip.

## Open

Each waits on an ask already filed.

1. **LN539: the Shop lays the deck out for removal at rest, with no way back out** (worst 3). Run 2's Shop drew the
   whole deck under "75, Ends your visit" before anything was clicked. With 61 coin the row stays as bright as a row I
   can buy from, and only its tip says I need 75. Ask `T7-removal-back`. Shots 79-shop, 80b, 80c.
2. **One-way steps skip the map** (worst 2). Three times in two runs a reward page led straight into the next fight:
   the Pressed Men to the Wrights (run 1, at 11 health), the Wrights' Shrine to the Wrights, and the stash into the
   Provost's hard fight (run 2). A first-timer never sees the step or gets a moment at the map. Ask `T7-one-way-seen`.
   Shots 39, 86, 90.
3. **The title and new-run pages are the shell's flat slate** (worst 1). Ask `T7-front-pages`. Shots 01, 02.
4. **Story captions mark rule words mid-sentence** ("Nice LINE down the steps.") (worst 1). Ask `T7-story-terms`.
   Shot 24.

## Left

- I won no boss and saw no Act 2: run 1 lost in fight 4, run 2 on the Act 1 boss's last turn.
- I did not click a foe's intent chip or a person (asks `T7-intent-page`, `T7-people-pages`).
- I did not check motion levels or the 2D fallback this round.
- On the phone I played one turn by touch; I did not reach the map, the offer or the Shop there.
- I ran no gate, cold read or loop: those are the builders'.

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Played the lane's built client at its head, copied to my scratch and served there | `pnpm yard play --build` in the lane | The lane's build was already at its head; building again in the lane writes the tree all lookers share | Build with `--build` and look again |
| Replayed run 2's log in my scratch to read the boss ring's words | Report the boss turn as a preview that lied | I had hovered the plate, not the ring; the replay shows the ring said the run would end | None needed |
| Kept the missing trick starter as a finding (1) though the content is the gameplay lane's | Leave it to T5 | The brief makes a dull slice a finding, and it decided run 1 | Drop it once T5's merge reaches this lane |
| Rated the hidden fight lines worst 2 | Worst 1, as flavour | They carry who is after her and why, which LN578 asks to hang together | Lower it in the fixer's triage |

## Late notes

Read at the start, at each append to my notes and before finishing: 239 rows, LN257 to LN669, unchanged.
