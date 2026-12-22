# Sound: how to ask for one, and what was decided

Hear it all: open `bench.html` (`node bench/build.mjs` makes it again). See it all, as pictures and numbers: `node bench/ears.mjs <dir> <what>` (its head says what).

## For whoever builds a page

`audio: SOUND` (`sound/index.ts`) in `client/index.tsx`, and the beds follow the pages by themselves: title, the chart of each act, its fights, a hard one, its boss, quiet water, a port, the end won and lost.

Three places ask for the rest, and a page seldom has to:

- **What a step of the run did** (`heard.ts`): `...heard(cue.event, at.before ?? null)` among the beats of the client's cue table. Days, eating, healing, containers, parts, people, arms, a fight begun, an act.
- **A press on an act's button, and UNDO** (`mouth.ts`): heard from the click itself.
- **The fight** (`client/fight/voice.ts`): a sound for each thing the board plays.

Anything else a page says at its moment: `import { sound } from "./sound/mouth.ts"`

| Call | When |
|---|---|
| `sound.blood(share)` | A fight's page, each time her blood changes: 0 to 1. Her heart beats by it. `sound.blood(null)` as the page goes |
| `sound.grown(share)` | Only to overrule: the beds read how grown she is from her racks and arms. `null`: read it again |
| `sound.breath()`, `sound.groan()` | Now and then where she is seen close; a groan too as an act begins, or something heavy joins |
| `sound.arm()`, `sound.grip()`, `sound.squeeze(harm)`, `sound.letGo()` | An arm goes out; it closes on something; it presses; it opens |
| `sound.wound(harm)`, `sound.shut()`, `sound.seal()` | A wound opens, by the blood it cost; a hand holds it shut; it is sealed, or she is healed |
| `sound.leaves()`, `sound.tumble()`, `sound.burst(harm)` | A container out of its rack; in the air; on its mark |
| `sound.eat()`, `sound.grow()` | She eats a wreck; a part joins, or grows further, or another arm does |
| `sound.aboard()`, `sound.home()` | Somebody comes aboard; somebody goes home |
| `sound.bell()`, `sound.clicks()`, `sound.chord()` | The Orders: before they fire; they do something exact to her; they say something polite |
| `sound.gun(harm)`, `sound.dent(harm)`, `sound.caught()`, `sound.hull()` | They fire; something lands on them and they hold; a ship is held fast; it breaks |
| `sound.dreadnought()` | The last of them is met |
| `sound.take()`, `sound.lay()`, `sound.choice()`, `sound.no()` | Something taken up; put down; a choice made; it cannot be done |
| `sound.day()` | One light goes out: once for each, some 450 ms apart |
| `sound.hush()` | The act was skipped |

Every call takes `{ after, gain, dip, rate }` last: ms from now, dB, dB the bed sinks, speed.

## Decided

- There is one song. Her half is six notes, A D E A G E, and stops on the wrong one. The city has the other half, A B A F# E D: the Roads are where it is first heard whole, and the end, won, opens on its last notes.
- The tune has no third in it, so it is the same tune over the bright chords of the Lanes and the dark ones of the Ring.
- `day` plays the city's half a note at a time, each stopped before it has finished: whoever loses six lights has heard it go out.
- She keeps the time of breath and the Orders keep time. In a fight she pulls in threes and they click in fours.
- The prisoner in a hard ship hums her tune through a bulkhead, a note further each time.
- Somebody whistles it, once in the Lanes, once in a port, and the whole of it at the end, won.
- A port plays the whole tune on a squeeze-box and has three endings for it, none of them the city's.
- How grown she is makes each bed again in four steps of the same length and the same notes, so the shell goes from one to the next in step: more voices, lower, a fourth under, rougher.
- `mass` (choir.ts) is a crowd on one note: each overtone a band of noise as wide as they are out of tune. `hum` is people one by one. A line held past four seconds goes flat if they are tired.
- A bed is a score of records made in a worker (`press.ts`, `worker.ts`) and drawn at 24 kHz. Where there is no worker they are made on the page, one at a time.
- Beds are 184 to 203 s and 20 LUFS under full scale, the quiet places 2 less (`LEVEL` in beds.ts: measure again after a change).
- Every sound passes a shelf that takes 6 dB off its bottom before it is levelled: otherwise a gun was all sub and a laptop played nothing.
- In a fight: a grip creaks as it presses, and a ship that is caught locks, strains its engine and is told to stop. A container bursts when it is no more (`gone`), whatever ended it; the hull it struck has a dent of its own. The bell is said as a turn ends in which somebody will fire, and not otherwise.
- `Bench.gain` has no default target. It had one, and everything that only moves a number was heard as well: under each groan lay a bare reed.
