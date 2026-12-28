# The Beast's new figures, 2026-12-21

Pictures of every new foe in its own fight, at 1728 by 934: the whole page, then at rest, at the top of its attack, and
struck, at the size a player sees it. Nothing here is loaded by the game. All are drawn in code (three.js); no picture was
generated.

| Sheet | Who is on it |
|---|---|
| `bosses.jpg` | The Grey Man, O-5, the Doorman, the Doorman Unlocked |
| `scp-3125.jpg` | SCP-3125's room: the open door, SCP-3125, the portal, a spider entity, Ruth at the terminal |
| `act1.jpg` | SCP-173, SCP-096, SCP-1048, Little Bear |
| `act2.jpg` | SCP-914, SCP-049, its Cured Patient, SCP-106 |
| `act3.jpg` | SCP-079, SCP-035, SCP-682 |
| `redrawn.jpg` | Four older foes drawn new: the Same Thing, the Thing in the Old Wing, the Thing in the White Room, the Quiet Thing |
| `two-hands.jpg` | The Grey Man and SCP-682, each drawn by Codex and by Opus |
| `lineup.jpg` | All 53 foes of the game at their own sizes, act by act |
| `acts-2026-12-22.jpg` | His act for each of the 127 cards, just after its blow lands |
| `gate-two-2026-12-26.jpg` | The two whom the Doorman Unlocked lets in, the Celebrant and the piece of SCP-457, each drawn by Codex and by Opus |

Codex (`gpt-6.3-astra`, xhigh) drew all of them but one: the Grey Man in the game is Opus's (Opus 5.6, xhigh). The two
figures that are not in the game are kept: Codex's Grey Man on `play/beast-figures-bosses`
(`yard/games/beast/client/skin/grey_man.ts`), Opus's SCP-682 on `play/beast-figures-opus2`
(`yard/games/beast/client/skin/elites3.ts`). To swap one, take that file.

The two small ones of 2026-12-26 were drawn twice as well, and each hand has one of them in the game: the Celebrant is Opus's, the
piece of SCP-457 Codex's. The other two are kept: Codex's Celebrant on `play/two-small-astra`
(`yard/games/beast/client/skin/fodder/celebrant.ts`, `celebrant_metal.ts`, `sprinkles.ts`, `vestment.ts`), Opus's piece of SCP-457 on
`play/two-small-opus` (`burning_piece.ts` and `blaze.ts` in the same folder).

To take the sheets again: `node games/beast/look/figures.mjs` from `yard/` (its head says how). Restart the dev server first:
it can hold on to an older figure after a checkout.
