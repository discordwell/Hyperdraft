# The fight, as code

Two hands build it, on one set of names. The rules are `fight/`, the page is `client/board.tsx` and `client/board/`.

- **State.** The names and shapes of the toy's rules (`yard/design/broadside/gunline/rules.mjs`): `me, foes, ports, helm, plan, hand, wakes, due`, a foe's drawn course, `forecast(s).events`, and the pure helpers the hand needs (`track, reach, most, clamp, room, used, fits, drift, sideOf`). A page that runs on the toy's rules runs on these. New things get new names; the old ones keep their meaning.
- **Keys.** `end`, `sail:<length>:<turn>`, `swing:<degrees>`, `load:<card>:<side>`, `helm:<card>`, `unload:<side>:<place>`. A card in hand is its own one, so `<card>` is the card's `uid`. The door's `read` takes any course the wheel allows, not only those `legal` lists.
- **Words.** A card is data (`does: [{ v, n }]`), and its text, its tuned-up text and the rule itself all come from that data through the verb table. No number is written twice.
- **The door.** `rules/fight-door.ts`: the run knows nothing else about a fight.
- **The page's side.** `FightBoard` in `client/fight.tsx`: a `View`, `ms(step)`, `piles(see)`.
