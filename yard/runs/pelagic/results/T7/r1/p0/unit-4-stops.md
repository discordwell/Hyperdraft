# T7 r1 p0: unit-4-stops

The stops between fights: a fight's reward, a boss's keepsake, the Treasure, a Rest and its practice, an Unknown, the
cleaners (the Shop) and its clean-out, the Gang strip and the Gang drawer. Built to the architect's contract
(`run/results/T7/r1/p0/architect.md`, "stops"), in the unit's paths only.

## What was done

- `yard/games/pelagic/client/gang.tsx`
  - `GangStrip({ gang, send, box })`: for each colour, its remove control, its mark with its count, and its add
    control. Each control is `data-control="setting:<key>"` and carries the setting's key, and is 44 px square on a
    phone. The setting's `now` ("3 Glow Sources") is the mark's label and its tooltip. A colour with nothing to take out
    has no remove setting listed, so it shows a shut control that says why. Any other module's setting is drawn as a
    button with its own name. The button is `data-control="button"`, with its line (`HubView.gives`) beside it.
  - `GangDrawer`: the deck by card, each with how many the gang holds and its wiki page, the deck count, and the strip.
  - `GANG_DRAWER` (bar.tsx and views.tsx import it) and `stripOn(m)`: no page draws its own strip while the drawer is
    open, so each setting has one control on the screen.
- `yard/games/pelagic/client/stops.tsx`
  - `StopPage`: the run bar, a body that scrolls (with the shell's cue while more is below) holding the title, the
    page's offer and the strip, and a foot holding the controls that move the run on (SKIP, LEAVE, DONE, BACK).
    `stopLayout(box, o, foot)` sizes the parts to the box: on a phone a row of cards stands whole under the title, and
    every control is at least 44 px.
  - Every legal action has a control: the page's own, the strip's, and any other the page has no place for, named by
    the engine in the foot (`othersOf`, `Foot`).
  - `Reward`: one card of three, with SKIP. A keepsake choice is shown as `ThingOffer`s, each keepsake's words on it.
    A boss's keepsake is its act's one, with no way to leave it, so it is drawn alone as itself and taken by a touch
    (LN2045).
  - `Treasure`: its keepsakes, and LEAVE.
  - `Rest`: two large controls, Rest with what it heals (the `gains hp` claim) and Practise. Once Practise is chosen,
    the practice page shows each card beside what it becomes, the pair the button that improves it, and DONE or BACK
    (`StudyView.back`).
  - `Unknown`: a picture, the scene's title and its opening line by its speaker (bible/story.ts, read through the way
    keys' piece), and each way as a button that says its name, what it costs and what it gives (LN2045). A way that asks
    a card next shows those cards (a practice shows each beside what it becomes).
- `yard/games/pelagic/client/shop.tsx`
  - `Shop`: the shrimp's one line ("Next! Open wide.", story `shop/line`), the cards for sale and the keepsakes for
    sale in rows that wrap (room for a wider stock, LN2064c), each with its price and a `costs gold` claim. A keepsake
    tile shows what it does in words. Then the clean-out and LEAVE.
  - The clean-out (LN2064b): `data-control="removal"` shows its price and carries the `costs gold` claim for every
    removal. It is shut, with the reason, where the catch is short. Pressed (`Local.removal`), it shows the cards it can
    take out, each the button that does, and BACK (`data-control="back"`). BACK shuts the list with nothing removed
    and nothing paid, as Escape does.
  - `removalEnds(f, gold, deck, uid)`, `CLEAN_OUT`, `SHOP_WORDS`, `Price`.
- Tests, all green (65): `client/test/gang.test.tsx` (7), `client/test/stops.test.tsx` (48),
  `client/test/shop.test.tsx` (8), `client/test/removal-ends.test.tsx` (2, rewritten for shop.tsx). tsc reports no
  error in these files on either client config. The errors left are in other units' template files.
  - Each setting's control carries its key and stands beside its `now`. A setting taken by that key is drawn at its
    new count. With the drawer open each setting has one control. Every setting control is 44 px on a phone.
  - On every stop page, at 1440x900, 1024x768, 750x340 and 932x430, every legal action has a control. The one
    exception is the cleaners' removals while the clean-out is shut (LN2089).
  - Every claim a stop page draws matches the engine's step, and a Rest claims its heal.
  - A boss's keepsake is one, drawn with its words, taken by touch, with no LEAVE.
  - An Unknown's way buttons say their cost and gain. The cards a way asks for next are all drawn.
  - The clean-out shows no removal at rest. Pressed, it shows them on desk and phone. Its way back and Escape remove
    nothing and cost nothing. A removal shuts the list. It is shut and says why with too little catch.
  - Every part of a stop page stands in the box at every size of `SIZE_GRID` and `PHONE_GRID`.

## A defect found and fixed

The template's `removalEnds` counted only what is left to pay for. Pelagic's fall lists its button at the cleaners
while the deck's basics differ from the button's answer, and core's `leaveIfOneWay` keeps the visit open while any
module act is listed. Removing a card changes the answer, so across 12 seeds the page would have said "Ends your visit"
in 192 cases where the visit went on. The predicate now asks the module's own `heldAsAnswered` of the deck without the
card, card by card. The page says "Ends your visit" at rest only where every removal ends it, and marks each card that
does in the open list. Regression: `client/test/removal-ends.test.tsx` checks every removal of three shops, as come to
and with the button pressed, against the engine's step. In this pack no removal at the opening ends the visit.

## For the integrator and the other units

1. `shape.tsx`: add `VALUE.deck = "deck"`. The drawer draws the deck count as `data-value-of="deck"`, the field the
   template's facts give. The frames unit's truth should keep it.
2. `shape.tsx` `GLYPHS` has no mark for practise, so the Practise choice is drawn with its word alone (one mark for one
   thing, LN2088). A `practise` mark would go to the look unit and to `GLYPHS`.
3. The Unknown's picture asks the art table for `ART.backdrop(<depth>, "passage")` (`bg.blue.passage`, `bg.sparks.passage`,
   `bg.bottom.passage`; skin/places.ts lists `passage`). Until the look unit answers it, the table's stand-in is drawn.
4. The words unit: `words.drawers.gang` ("The Gang") titles the drawer. Without it, the shell's fallback "GANG" is
   shown. The pages' strings are in `STOP_WORDS` (stops.tsx), `SHOP_WORDS` (shop.tsx) and `GANG_WORDS` (gang.tsx),
   ready for `WORDS`.
5. `stops.tsx` `printedView` builds a card's plain face by id, as cards.tsx's private `printedFace` builds a practised
   one. If cards.tsx exported a view-level builder, `printedView` could go.
6. views.tsx (run unit) already routes here: the reward, the Rest and its practice, `service:fence`, `service:unknown`
   and `service:treasure`.
7. T4-settings-client is met by engine (legal) and this unit (the strip). The integrator answers it on a green build,
   as the architect's list says.

## Asks

None filed. `T7-snow-stop` is not needed: `wayOpen` refuses a way that is not built (a fight or a tip), so a2-snow's
"Follow the thickest fall" way, whose gain names the snow-eaters, is never dealt. No button says "snow".

## Open

1. LN2089: while the clean-out is shut, each `removeCard:N` action is legal but has no control on the page, so the
   frames runner fails them. As LN2089 says, this failure stands until the harness's gesture for a control behind a
   click lands. Nothing works round it.
2. The Unknown's picture key and the practise mark are not answered yet (items 2 and 3 above). A stand-in is drawn
   for the picture, and the word alone for the mark.

## Left

- No browser has drawn these pages yet. They are held only by the markup and layout tests above. `pnpm gfx`,
  `pnpm gfx:input` and the gate are the integrator's. Other units' template files (facts.tsx, beats.tsx) still fail
  tsc mid-round, so the client does not load in a browser yet.
- After a way that asks a card, an Unknown's page shows the map's word "Unknown", not the scene's title. The
  observation no longer names the piece once its way is taken (the pending piece is the module's run state, and it is
  not observed).
- When a removal ends the visit only for some cards, the page says so only once the clean-out is open, under each such
  card. In this pack no such case was found at the opening.

## Decisions

See the result's `decisions`.
