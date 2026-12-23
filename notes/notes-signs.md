# notes-signs (lane signs, from 20:36 UTC 23 December)
- docs/yard/pelagic/CLIENT.md is gone from the tree; own.md and the code's heads are what there is.
- The rule plate: client/board/water.tsx OwnRule, client/board/own.ts (ownOf, plateOf, shortRule), client/board/stand.ts ruleFoot/folds (layout below it), mechanics/fall/own.ts (the words' data).
- 21:05 built: client/board/signs.ts (table word -> sign, beadsOf), client/board/sign.tsx (RuleSign, SignRow, ROW), marks crowd/biggest/smallest/away/life/ring/dive, slice `met`/`greeted` (device), Hunter.greets, OwnRule is a boss's alone. Engine: OwnView.owes, OwnView.ahead. Tools: ~/play/signs/{up,d,tour,sheet,zoom}.sh, saves.ts, page on 5366, browser on 5397.
- Families by the right cell: ITS strike (more/harder), YOUR strike (held down), yours (tapped, eaten, bitten), its life, away.
- Words changed: Blackfish and Swallower say their rule in one sentence (", and").
- 22:24 landed part 1 on pelagic/screen 6237665d7e.

## The glyphs, each once, and what it means (for lane wiki; skin/marks.ts, names in client/glyphs.tsx; state 22:30)
Colour says whose: pink = Maren's side, teal = the hunt's. A lit cell (filled) = this turn does it. "a → b" = now, and by your plan. "×n" = so many. "+n" / "−n" = so much more or less. "≤ ≥" = at most, at least. "½" = half. A stroke across = it does not happen. "n/m" = n of the m it needs.
- glow, drift, heat: the three colours; on a price, mana of that colour. generic (pearl): mana of any colour.
- source (bowl with a bead): a source. stones (cut stone): a mana stone.
- health (a curled arm): Maren's health. life (a bar): the hunter's health, in its own rule.
- catch (fish): catch, the money of a run. keepsake (bottle): a keepsake. depth, map, gang (cards): the run's bar.
- strike (claw): a strike; pink one of yours, teal one of the hunter's. Teal with "+n": each of its strikes is n stronger.
- toughness (shell): toughness. guard (shield): a guard, one of yours that stands before a strike; teal, the hunter guards itself.
- through (arrow through a broken shield): what a guard cannot hold of this strike hits Maren.
- eat (round mouth, two crumbs): eats food. Eating only, nothing else.
- fall (flakes over the ground): food on the bottom.
- swallow (round window with a fish): swallowed, and still alive inside. Never the mouth.
- dies (arrow down to the sea bed): dies this turn. wait (shut eye): does nothing in the hunt's turn; of the hunter, it sleeps. wakes (open eye): it wakes. tapped (eye half shut): tired.
- act (bolt): does something once you tell it to. rise (card with a fish): back to your hand. practise (card with a plus): made better.
- ink (cloud): the ink. new (sprout on the ground): came this turn.
- call: more of the hunter's kin come. grow (arrow up): one of the kin grows, power and toughness both. grown: it has.
- tail: its tail comes down. air (up to the surface, bubbles): goes up for air. dive (tail over a wave): goes under. gape: its jaws open. beckon: Auntie Glim calls one over.
- circles / hunts (one fin, going round / straight): the stages of a hunt. frenzies (angry face): from here on it is stronger every turn.
- dazzled (rays): Dazzled. stung (hook with a drop): Stung, with what it takes.
- hidden (question mark): not known. dark (a light struck out): Dark, its numbers show only while the floor glows (no hunter is dark today).
- crowd (three fish): your followers, all. biggest / smallest (the one meant is solid, the other pale). away (fish from behind, its wake): it swims off and the hunt is over. ring (ring of bubbles): the hunter's net of bubbles, how many places it leaves you.
- sword, lamp, clasp: the three bosses' own things.
- stop-fight, stop-hard, stop-unknown, stop-shop, stop-rest, stop-treasure, stop-last: the stops of the map. rarity (star): a card's rarity.
- 23:15 landed part 2 on pelagic/screen fac9668bb7: ways of an unknown stop as signs (stops.tsx WaySign, gang.ts waysHere), least of an act >=n, Practise one / Give one up / Take one, settings notes under the pointer, NEW RUN, TITLE. Font has >= and half. Dark has its own mark. List tool: letters.browser.ts --said [--shots DIR].
