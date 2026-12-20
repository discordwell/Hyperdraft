# T6 r4 p0: looker-first-timer

Stage T6 (style) of `only-skating`, round 4 (a look-fix round), part 0. Lane: graphics, at 4dca2c834 (the T6 r3
checkpoint). The tree's only change is the untracked `yard/games/only-skating/look/`. I changed no file of the lane.
Paths are from the lane's root unless they start with `run/`. `skin/` is `yard/games/only-skating/client/skin/`.

**My lens.** A first-time player who has read nothing: what is unclear, what is hidden.

**What I looked at.** The kept look `vigil` as round 3 left it:

- the composed screens in `art-runs/yard-only-skating/style/vigil/screens/`: 1 to 5 at 2560 x 1440 and 1024 x 768,
  and 2 and 7 side by side at 1024 x 768;
- both scenes, the lineup in `style/vigil/proof/`, and the finals of Wheels, Velvet, the gift, the Bailiff, the
  knights, the troopers and the five cards in `final/vigil/`.

I looked at each screen whole first, as a player would, then cropped and enlarged the chips, the read-out, the hand
and the map's marks. I then read the code that draws what I could not name: `skin/ui.ts` (`icons`, `battles`,
`plaque`, `lineReadout`, `kicktail`, `hand`), `skin/map.ts` and `skin/theatre.tsx`. I also read the client's live
glyph set (`client/glyphs.tsx`, `client/table.tsx` `WANT`), the Troopers' moves (`content/act1.ts`), sections 6 and 7
of the packet (`docs/yard/only-skating/style/packet-vigil.md`) and the wagon scene in `bible/story.ts`. The gate's
verdicts are `run/verdicts/T6.json`, at this same commit: three checks pass.

**In one line.** At a glance the look is dark, heavy and plainly a skater among soldiers, brutes and metal dead. A
first-timer still cannot read several marks:

- the status chips reuse the want and Block drawings;
- the debt's chip looks like spin's arrow;
- every Levy hit wears the coin sack;
- the Stash is the same X as a shut stop;
- the end of a turn shows no choice between landing and riding on;
- the bar shows no gifts, debts or board parts.

## Found

Worst first. Each says where it shows and how to see it again.

1. **The end of the turn shows no choice.** Promise 2 says the end of a turn is one choice: land the line on a foe,
   or ride on. The packet (section 6) says the plate reads Continue or Land while the line rides. On screens 1 to 3 the
   line holds four tricks and has ridden two turns (Scuff's chip, ride 2). The one plate still says END TURN. A
   first-timer cannot tell whether ending the turn lands her line or rides it on. No screen draws riding on, landing,
   or the foe a landing goes to. `kicktail` (`skin/ui.ts`) draws one plate with one word. LN501 and LN502 make this
   the game's priced choice each turn. To see it: screen 1 at 1024 x 768, the line over the hand and the plate at
   bottom right. Worst 2.

2. **Status chips use the drawings of wants and Block.** Under each foe the chip's icon is one already used
   elsewhere with another meaning (`battles`, `skin/ui.ts`):
   - the Sergeant's chip is the sack, which is also his intent's want;
   - the Greedygut's chip is the jaw, also his want;
   - the Unbending's chip is the shield with 12. The same figure shows Block 12 as a shield beside his name and a
     shield 12 intent above him. Three shields with one number mean three things.
   - Lord Alabaster's chip repeats the shield the same way (block 6, chip 6, intent 11).

   A first-timer reads "sack 3" as coin taken and "shield 12" as Block shown twice. To see it: screens 1, 2 and 3,
   the row under each plate. Worst 2.

3. **The debt's chip looks like spin.** The Bailiff's chip (`icons.debt`) is a gold hook bent round into an arrow.
   At 1024 x 768 it is a mirror of spin's arrow, and spin's arrow is gold too in the 540 / 720 read-out on the same
   screen. The packet gives everything of the gods' a black crack with violet edges (section 1's table). The 3D
   figures carry it: Velvet's board, the wagon, the Bailiff's hooks. The 2D debt mark does not, so the one sign of a
   debt reads as "spin 1" and is not linked to the gods. The live client's debt glyph is a ring with the crack
   (`client/glyphs.tsx`). To see it: screen 2 at 1024 x 768, the Bailiff's chip beside the read-out's spin arrow.
   Worst 2.

4. **Every Levy hit wears the coin sack.** The intent draws the party's want beside every hit: sword, number, sack.
   In the game only some Levy hits take coin. The Trooper's Bayonet and the Sergeant's Shakedown are `loot`; Rifle
   Butt is a plain hit (`content/act1.ts`). With the want on every intent, a first-timer cannot tell the hit that
   takes coin from the one that does not. The live client separates them (`sack` for a loot hit, `sack_hit` for a
   plain one; `client/table.tsx` `WANT`). That split came from T7 r1's first-timer, and this overlay drops it. The
   jaw and the keep-off plate have the same question: is it an effect or a party's mark? To see it: screen 1, the
   Trooper's and the Sergeant's intents. Worst 2.

5. **The line read-out has room for four tricks.** `lineReadout` (`skin/ui.ts`) puts each trick's symbol 31 units
   apart, starting 125 units left of the sword. A fifth trick lands on the sword and the line's worth. The kinds are
   one symbol each, with no count. The owner's rows make the count of each kind the thing to read:
   - LN599: the line loses one trick of each kind each turn she rides on;
   - LN509: four of a kind is an Ultimate;
   - LN611: feats of four of a kind, then 4 x 4 (seven tricks), then four of each (sixteen).

   A first-timer with a long line would see symbols over the damage number and could not count the kinds. To see it:
   screen 1, the read-out, against the code's spacing. Worst 2.

6. **The bar hides the gods' gifts, debts owed and board parts.** The fight's top bar holds only coin, deck and
   MAP (`bar`, `skin/ui.ts`). Nothing in a fight shows which gifts she holds or how many debts she owes. A first-timer
   meets the bargain only as a Bailiff who walks in. LN577 asks the bargain to read as sinister in its look. The live
   client's bar draws parts, debts as the crack with a count, and each gift (`client/bar.tsx`). The look gives those a
   style nowhere. To see it: the top bar of screens 1 to 3. Worst 2.

7. **The Stash is drawn as a shut stop.** On the run page the Stash is a big X (`symbol`, `skin/map.ts`). The shut
   Shop at the top left is shown by a black X drawn over it. The visited Stash at the bottom left, an X with her path
   through it, reads as crossed off. The open Stash ahead, another X, reads as closed. To see it: screen 4 at
   1024 x 768, the Shop at the top left against the two Stash stops. Worst 2.

8. **Faces on the map are not in the key.** Fights wear their party's face: a helmeted trooper, a bell helm
   (on the hard fights) and a skull (Rail, Floor). The key shows only the trooper's face, for Fight and for Hard
   fight. A first-timer reads the skull as "a deadly fight", not as the metal dead's party. The key's Hard fight face
   is also not the face the two hard fights wear. To see it: screen 4, the stops Rail (top) and Floor against the key
   at the bottom. Worst 2.

9. **The wagon scene makes Velvet look like the speaker or the wagon's owner.** The caption is Scuff, "Why is his
   wagon glowing?", then Wheels, "Velvet's sold him something." The only person drawn is a woman in black on a
   glowing board. She stands beside the wagon, facing out, a hand on her hip. Neither speaker is in the picture, and
   nothing names her. A first-timer takes her for Scuff, who speaks first, or for the "him" whose wagon it is. The
   story has the figure skating away from the wagon (`bible/story.ts`, the gate's opening). To see it:
   `scenes/2-the-wagon-gate.1024x768.png`. Worst 2.

10. **Wheels reads as a heap.** The packet calls her "a small old woman" in a shawl. In the home screen and the
    lineup she is an olive mass wider than Scuff, with a small head and hands coming out of it, on a stool with
    wheels. At a glance she is a sack with a head, not an old woman. She is in every home scene. To see it: screen 5
    at 1024 x 768, the figure left of Scuff; `final/vigil/char.mentor.idle`. Worst 2.

11. **Nothing on screen says "far future".** The knights wear medieval plate with hammers. The Levy carry bolt
    rifles and bayonets in WWI greatcoats and helmets. The places are gothic spires, field guns, searchlights,
    sandbags and a dome. The Attendants' glaives, with their lit white cores, are the only far-future cue. A
    first-timer would place this in a gothic First World War, not the grim dark far future. LN258 and B5.25-kind ask
    for the far future, and LN519 asks for it "far more directly". The research allows powered armour, a helm that
    hides the face, energy weapons and machine parts (the referee's reading B in round 3), so the session's limit
    (LN266) is not the reason. To see it: the intro scene and the lineup. Worst 2.

12. **The kinds change colour from place to place.**
    - On a card each kind has a strip of its own colour: flip teal, grind amber, Hands pale blue, spin violet
      (`edgeInk`).
    - In the line read-out and on the map, every kind's symbol is the same teal. That teal is also Scuff's colour, her
      path's and a foe's block intent's.
    - Spin's violet is the gods' colour: the crack, Velvet's board, the Bailiff's hooks, The Gift's label. So spin
      alone reads as the gods' kind.

    A first-timer who learns a kind by its colour on a card loses it in the line. To see it: screen 1, the card
    strips against the read-out. Worst 1.

13. **The rarity mark reads as an eye.** Each card's rarity mark is a small shape in a pill at the bottom edge: a dot
    in a rounded box. At 1024 x 768 it looks like an eye or a toggle, not a rarity. The 540's gold diamond is the only
    one that reads as a mark. To see it: the hand on screen 1 at 1024 x 768. Worst 1.

14. **Three map marks a first-timer cannot read.**
    - The lifted spot, a black square on a chain, has no label and no key entry.
    - The Shop is concentric rings, which reads as a target in a war game. The packet calls it a wheel.
    - Nine large stain rings over the page read as zones round the stops.

    To see it: screen 4. Worst 1.

15. **The gift at home looks like a joke present.** The fourth stash thing is a grey parcel with a ribbon bow and a
    DON'T label. The bow makes it a gag gift. The gift's own picture (`final/vigil/relic.gift`: a cracked bearing in
    gaunt hands, eyes in the dark) is the sinister one LN577 asks for, but the first meeting with the bargain on every
    run is the parcel. To see it: screen 5, bottom right. Worst 1.

16. **For T7: vigil's symbols are not the client's.** `skin/theatre.tsx` exports the 3D stage only. Vigil's 2D
    symbols (the kinds, wants, chips, the read-out) live in `skin/ui.ts`, which nothing in the client imports. The
    client's glyph set (`client/glyphs.tsx`) is round 1's:
    - flip, grind and grab are drawn as a board with an arc, a rail or a hand, and spin as another arrow;
    - the spot shapes `bowl` (a U) and `rail` (a rail on posts) are now vigil's flip and grind.

    Until one set is drawn, a player of the slice sees two symbols for each kind, and a Bowl spot that looks like a
    flip. LN617 asks for one symbol for each kind wherever it is shown. The packet gives no table from its symbols to
    the glyph names the shell draws. Worst 2, for T7, with a line in the packet from the T6 fixer.

## What reads well

- Every party is known at a glance: the trooper, the giant knight, the green brute, the horned Bailiff, the metal
  dead in coats, the lord in white. Every weapon reads as one (LN520): bayonets, hammers, a cleaver, hooks, glaives.
- Energy as a wheel with its word, END TURN on an iron kicktail, Draw and Discard with words, UNDO. A first-timer
  finds them.
- One symbol for each kind on the cards, in the read-out, on the map and in the map's key (LN617), and the key names
  the four kinds.
- The run page reads as a place, with her path, the ways ahead marked and the boss drawn large (B5.27-run-page).
- Scuff reads as a small grown woman and Velvet as a woman in every picture I opened (LN629).

## Done

- Looked at all five kept screens at both sizes, both scenes, the lineup and 17 finals. Crops are in my scratch
  folder.
- Read the code that draws each mark I could not name, and checked three marks against the game's content.
- Wrote 16 findings, worst first, each with where to see it.

## Open

- The look is not on the shell's stage yet (asks `T6-cinema-pose`, `T6-cinema-colours`, `T6-cinema-pass`). I judged
  the composed screens and finals, not a played fight.
- LN624's four gods are not in the story yet. When T2 names them, the look needs each god's mark tied to its kind.
  Today the gods are one violet crack (finding 12).
- I did not judge the "one step beyond" screens (6 to 8). They are shown, not kept.

## Late notes

Read at the start (200 rows, LN257 to LN628), at each append to my notes, and before this report (201 rows: LN629
was added while I worked). The result lists each row. Mine to take as a looker are the rows a T6 judge reads against
(LN258, LN267, LN269, LN271, LN272, LN518, LN519, LN520, LN524, LN577, LN617, LN624), the rows on what the look
draws (LN259, LN266, LN270, LN274, LN281, LN526, LN553, LN600) and the cast rows the pictures show (LN614, LN620,
LN622, LN629). The rest are other stages' or directions to the session.
