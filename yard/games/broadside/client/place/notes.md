# The pages, one line a decision

- Every page stands in a place drawn in 3D from the fight's own road, ships and light (`place/`); what is read or pressed is real HTML over it, or pinned to a plane of it (`Pinned`), so it stays sharp, clickable and readable by a screen reader.
- Three materials for what is flat: a paper plate (cream, ink outline) for facts, a road sign for what you press or where you are, road paint for what lies on the road. Green sign = go on. Yellow = a price, or your hand is on it. Red = stop, or it hurts.
- One canvas for all pages; it draws at most 30 times a second, lowers its own sharpness when it is slow, and shrinks to nothing during a fight.
- `?still` draws only when something changed. Pictures are taken that way: `test/see.ts` for pages, `design/broadside/_bench/sets.mjs` for a set alone.
- A set lends its own haze only while it draws: the light of a road is one object shared with the fight.
- The title's name is the sign on the ship's roof. Pressing the ship honks. The h1 is there for a screen reader.
- A card is drawn once (`card.tsx`) for the hand, deck, gift and shop: name and picture at the top, because a hand sunk below the edge shows only those.
- A souvenir is an enamel charm: round when it always works, six-sided when it waits for its moment.
- A page without a place of its own stands on an empty street in its road's light.
- The offers after a fight are the driver's seat (`cabin.js`): the mirror hangs to the right when there is only something won on it, in the middle and wide when there are souvenirs to choose from.
- The map (`map.js`): the page lays out the stops in its own pixels and tells the set where the ways run; the town is what is left over when the streets are cut out of the ground, so any chart fits. A stop's sign is the same on the map and in the legend; where you can go next is a mint ring and a sign that grows, never another colour.
- Shops: looked at straight on (`ahead` in shops.js shifts the picture instead of tilting the eye), so a shelf in the set is a shelf on the page. Where the shelves are is in plan.js, in the page's pixels, and both sides read it.
- Gas station: a real rack with the price on the board's edge, Wes and the pumps beside it. Throwing out a card is a can on the last shelf, not a line of text. A slot takes a ship's part as well as a card, when there are parts.
- Garage: the ship is up on the lift with as many plates off as hull is missing. Pointing at the repair shows her mended.

## Where she stands
Your ship is being built anew for her true size. Every page gets her from `client/her.js`, one function with a line for each place, so the new one goes in there. After that each place needs a look, for these reasons.

| Where | File | What it needs of her | What to do for a giant |
|---|---|---|---|
| Title | place/sets.js `kerb` | her whole side at 2 m from the lens, the roof sign as the game's name, a horn that answers a press (`honk`) | move the eye back or let her run out of the picture; the signs must not grow with her |
| After a fight, gift shop, first morning | place/cabin.js `seat`, `gift` | only her bow under the dash | raise the eye; the dash is drawn apart from her and stays |
| Map | place/map.js | 6 units long on roads 4.6 wide, turned along the way she came | she may cover a whole block here: check that no sign is hidden |
| Gas station | place/shops.js `station` | her side between two pumps, 10 units | the pumps and Wes stay small and stand under her; the rack stays as it is |
| Garage | place/shops.js `garage` | `damage()` by side and bow, on a lift 7 units long | perhaps only her bow comes in at the door |
| Roadside stops | stops/stage.js `you()` | her side, pulled over | the other hand's scenes, 35 of them |
| The fight | board/scene.js `ME` | makes her itself, not through her.js | goes with the old board |
| The bar, the pages after a fight | pictures.tsx `hull` | a small side view, one colour | redraw to her new outline |
| The roof sign at a stop | stops/scenes/streets.js | takes the sign off a ship of its own | keep `parts.sign` |
