# Mothlight's own frame: what every builder of it reads first (after polish-common.md)

Ten card games of one house stand beside each other, and a player who goes from one to the next must not feel the same page in other colours. A strip on top, a row of equal cards, a headline over three cards with Skip, a sheet of numbers after a loss: five of the ten had these. Mothlight gets its own, made of its own things and in its own order, still read at a glance. What may stay the same everywhere: how quickly things answer, how they fly, what refuses, and letters one can read.

**The one idea of the game is light held back.** Pip, a moth in a buttoned coat, carries a lantern over a dark sea. What matters is lit, what does not lies in the dark. Its things: rope, brass, glass, wick, sailcloth, driftwood, buoys, paper lanterns, needle and thread. Its page is a night on the water, never a panel with a thin glowing edge.

## The whole frame (each part has its own builder)
1. **The string of lights.** No strip on top of any page. A slack line hangs across the top of the picture from shore to shore, as in a harbour at night. Each relic is a small lamp of its own shape on it, with its own words when pointed at; at the line's lowest point hangs Pip's lantern, as bright as it is strong (it stands in place of the count of lights). The purse and the deck lie in the boat with Pip. The book of rules and the settings are at one end of the line, on the quay. It takes no more than the top **70 px of 934** at its lowest point on a desk and **40 of 390** on a phone.
2. **The hand on the water.** Cards float on the swell in Pip's light; what can be paid for rides high and lit, the rest lies low in the dark.
3. **What a fight leaves.** No headline and no row. Where the foe sank, paper lanterns come up out of the water, each with its card or its find, near and far; one is taken, the others drift off and go out. They lie still while one reads, as easy to compare as three cards side by side.
4. **The shop is a boat** that comes alongside, its cards pegged on a line between two masts with its lamps behind them, its finds in the open hold, its fire in the stern.
5. **After a loss** (later) the way you came is a string of lights over the whole sea that goes dark up to where it ended.
6. **Money is coat buttons** (the lead does this): a card costs 5, 7 or 11, a relic 12 to 18. Write "gold" nowhere new; use the money glyph by its key `gold` and the number, both change under you.

## For every part
- The strip on top goes. Until the string of lights lands on `moth/next` the old strip lies over the top 36 px; the string's lowest point will be at 70 px (desk) and 40 px (phone). Put nothing there that must be read or pressed.
- **A stranger says within three seconds, from one still: how much health there is, what one can pay, which cards can be played, how the turn ends.** This is how the frame is judged.
- As many presses as before, or fewer. Every word at least as large as now, and **nothing one has to read stands under 16 px at 1728 wide**, in the hand too. On a phone nothing gets smaller than it is.
- What cannot be paid for refuses in the game's own way: its light gutters and it sinks a little into the dark. It does not shake from side to side (five other games do that).
- Everything the page could do before it still does: every key and control name (`data-control`, `data-action-key`, `data-region`, `data-value-of`, `data-goes`...), tooltips, right click for the upgrade, words of terms, keyboard, undo, what flies where (`turning.ts`, `taken.ts`, `sums.ts`, `road/home.ts`), the living parts (`road/living.ts`), sounds, still with motion off.
- Words: as few as can be. No headline that only names the page. A price is a number with its mark. The way on is always in sight and says where it goes ("Sail on").
- Drawn in code, by the hand of the page it stands on: the road's paintings are SVG in `client/road/skin/pictures/` (kit.ts), the sea behind open pages is the fight's own Three.js stage (`client/skin/`, `views.tsx` `behind`), Pip there is the fight's own Pip.
- It is a picture first. Before you write layout code, draw the page as one composition: where the light is, what is near and what is far, where the eye goes first (what is offered), second (what it costs), last (the way on). Uneven on purpose: near and far, high and low, never a grid, and nothing overlaps words.
- It moves as things on water move: a slow swell, each thing in its own beat, no two together. A gust or a wave on the way in and out.
