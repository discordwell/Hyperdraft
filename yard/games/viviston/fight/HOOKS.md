# How a part, a person, an arm and a foe are written

The exact shapes are in `fight/types.ts`; this page is the order of things and how to begin. A record is data and hooks. A hook reads the
state, answers, or acts **through the verbs of `c`**. It never writes to the state (the types forbid it).

## A part

One file for each section, `content/parts/<section>.ts`, one export a part, and one line for the file in `content/parts/index.ts`.

```ts
import { part } from "../../fight/types.ts";

/** A moment: it lets go. */
export const whip = part({
  id: "whip", name: "Whip", family: "taken", rarity: "uncommon", looks: "cable", grip: 2, places: 1, n: { x: 4, wound: 0 },
  text: "Lets go: {x} to every foe.",
  job: "pays for an open hand",
  on: { letGo: (c, a, n) => { for (const f of c.s.foes) c.hurt(f, n.x, a); } },
  own: { name: "Whiplash", text: "Once more for each other empty hand.", on: { letGo: (c, a, n) => { for (let i = c.emptyHands().length; i > 0; i--) for (const f of c.s.foes) c.hurt(f, n.x, a); } } },
  metal: { name: "Snap", n: { x: 6 }, text: "Instead: slips: {x} to every foe.", on: { letGo: (c, a, n, l) => { if (l.why === "slip") for (const f of c.s.foes) c.hurt(f, n.x, a); } } },
});

/** A question: what its grip is. The words say twice, and the number is in `n`. */
export const mother = part({
  id: "mother", name: "Mother", family: "grown", rarity: "rare", looks: "arm", grip: 2, places: 1, n: { x: 2 },
  text: "A hand it holds has {x:times} the grip.", job: "...",
  on: { lend: (c, a, n, g, b) => (c.held(a).includes(b.id) ? g * n.x : g) },
});

/** Work: it answers what goes into the squeeze. 0 is none. */
export const hug = part({
  id: "hug", name: "Hug", family: "grown", rarity: "common", looks: "arm", grip: 3, places: 1, n: {},
  text: "Squeezes a foe's pull, not its hull.", job: "...",
  on: { work: (c, a, n, id, g) => { const f = c.foe(id); if (!f) return; c.pull(f, -g); return 0; } },
});
```

- **`n` holds every number.** `{x}` prints `n.x`. Also `{grip}`, `{places}`, `{x|hand|hands}` ("1 hand", "2 hands"), `{x:word}` ("two"),
  `{x:times}` ("twice", "three times"). A digit or a number word typed in a text fails the test ("one" and "once" may be typed).
- **A way** (`own`, `metal`) gives `name` and `text`, and only what differs. Its text is **what it adds**: it is printed under the part's own words, or, if it begins
  with `Instead:`, in their place. The printer makes the first letter of a sentence large. The other fields: `n`, `grip`, `places`, `on`. A hook in it takes the place of the part's hook
  of that name; the others stay. To take one away, give one that does nothing. A number only a way uses stands in the part's `n` too.
  A part can have grown **both ways** (`a.way === "both"`): where both ways give the same hook, both run, `own` first. So ask `a.way === "own" || a.way === "both"`, never `=== "own"` alone.
- `now: { text: "+{sum} now.", n: (c, a, n) => ({ sum: ... }) }` is a line under the words for what the board changes. `or`: what stands there instead while `n` answers null (Burning Glass: "Not again in this fight.").
- `seat: { bays: () => [2], text: "Pull {was} to {is}", n: (c, a, n, id) => ... }` for words that ask where something stands. `bays`: those its words speak of. `n`: its numbers if `id` stands
  where it stands now, or null; it is asked of every hand on the board as it would be, `seats(k, s, id)`, so it never works out an "as if". The page lights those bays while the ship or the thing is in the hand.
- `bruises: (c, a, n, x, rib, by) => ...`: a blunt blow of `x` has got through there. Answer how large a wound it opens instead of taking blood; 0: none. The first hand that answers more does it, once. It is a question, and the page asks it, too:
  what comes of it is done in `bruised(c, a, n, x, rib, by)`, `x` being the wound.
- `brief: true`: made in a fight (a Finger), gone when empty. Rarity `burden`: never offered.
- `a.memo` / `c.memo(a, key, v)`: remembered until it is spent. `a.ever` / `c.ever`: for the whole fight. Forget by writing 0.

**A person** (`content/people.ts`) and **an arm**, a kind of place (`content/arms.ts`), carry `fight: rule({ n, text, on })` with the same
hooks. A person's hook is asked and told **of every hand**, `a` being that hand, so they need no `other…` hooks; for a moment that is
nobody's hand (`W` in types.ts: `turn`, `after`, `night`, `room`, `hurts`, ...) `a` is null and it comes once. An arm's hooks are those of
whatever hand is in that place; `room`, `fits` (which hands may sit there) and `fills` (which card comes into it) are asked once with `a` null, a hand in it or not.
`asks: { text, on }` on a person is what they ask for it (the half after the bar): done right after `on`, once however many hands hold them, and not while a hand that `excuses` them does.
`c.note(id, key, v)`, `c.noted(id, key)`: a person's memory for this fight. What a person counts from fight to fight: `c.tally("cook", "eaten", 1)`, `c.count("cook", "eaten")`.

## A foe

`content/foes/<file>.ts`, one export a foe. Its id is its export's name.

```ts
import { foe } from "../../fight/types.ts";
export const pike = foe({
  act: 1, hull: 26, pull: 6, wreck: 6, parts: ["hook", "vise"], n: { small: 7, big: 14 },
  text: "Every third shot is {big}.",
  plan: (f, turn, roll, n) => [{ t: "shot", rib: roll(5), n: turn > 1 && (turn + f.slot) % 3 === 2 ? n.big : n.small }],
  on: { hurt: (c, f, n, x, by) => { /* ... */ } },
});
```

`plan` is asked as each turn begins; what it answers stands in `f.acts` and is drawn. Its numbers are the ship's own: the engine takes the difficulty's share of them (`foeHits` in `content/numbers.ts`) and adds
the siege (`rules/siege.ts`: +1 to +4 by the lights left), to every act with a `rib` and an `n`; `f.acts` has the sum. A text that says a part of a shot prints it as `{more:hits}`: as large as the difficulty makes it.

| act | what happens |
|---|---|
| `shot {rib,n}` | hits that rib now. `rib: null`: unknown until it happens, or until a hand takes hold of the foe |
| `lob {rib,n}` | a shell in the air: down at the end of the next turn, and a hand can take it first. It hits as its foe (`by`) |
| `blast {rib,n,in}` | at `in` 0 it goes off at the rib it is held in front of, else at `rib`: it is gone, with no wreck, and what else stands there is hit |
| `load {n,in}`, `none` | nothing now; the page shows what comes |
| `call {of,most}` | a foe of kind `of` comes, if fewer than `most` are there |
| `seize {id}` | takes that thing (`f.has`); it drifts when the foe is caught or broken |
| `stick {id}` | has that hand fast (`a.stuck`) until the foe is caught or broken |
| `cut {id,n}` | that hand loses n grip |
| `lift` | takes the top container of her highest stack |
| `mend {n,id?}` | hull back, for itself or for foe `id` |
| `light`, `leave` | a quarter goes out; it goes off with what it has |
| a name of your own | `does: { name: { text, run: (c, f, n, act) => ... } }` |

`in` on any act: it waits, `in` falls by one each turn, and at 0 it is done; while a foe has one that waits, `plan` is not asked. `if: foeId`: only while that foe is there and was not caught as the turn ended. `always: true`: done though this foe is caught. `light: true` on the record: once caught it can be thrown the same turn. `look` comes after every act of hers and as a turn begins, once
the foes have planned. In `putsOff`, `c.s.did` has every act of this turn before this one, those that were put off too. A foe that brings others when it is hurt or broken says so in `owes` (their kinds), or the test players leave it whole; what it says of its `call` is `calls` ("The next in the queue steps up."), or "Calls a Clerk."; it is not said when nobody can come; one that keeps another out of reach has `bars: 1` (less when only some things cannot reach it), or they never see to it. Foe hooks (`FoeHooks`): `canGrab`, `canHit`, `caught`, `squeezed`, `hurts`, `pull`, `thrownAt`,
`putsOff`, `forbids`, `room`, `weight` (thrown), `tire` (a hand on it), and the moments `enter`, `look`, `turn`, `grab`, `letGo`, `threw`, `hurt`, `after`, `broke`, `anyBroke`, `night`. A counter: `c.memo(f, "k", v)`,
`f.memo["k"]`. `meek: true`: the fight is won without breaking it. `rooted: true`: held, it still cannot be set before another bay, being fast at both ends. `rises(c, f, n)`: it breaks, and is back whole with that many turns from
now (0: it stays broken); it leaves no wreck then, and none of the moments for a ship that breaks is asked, unless `c.staysBroken(slot)` says later in the turn that it stays broken after all. `felt(c, f, n, x, by)`: so much
came at it, asked before `hurts` says what it loses by that; for one that hands it on, as the chain of The Winch does.

**Places:** one for each arm the run gives her: 5 in act 1, 6 after the first boss, 7 after the second. **Containers** lie on ribs 0, 1, 3, 4, 2, 0, 1, ... in that order: nine are stacks of
2, 2, 1, 2, 2; only the top of a stack can be taken; each is 7.

## Ids

By the first letter: `a` hand, `c` container, `k` wreck, `s` shell, `p` plate, `g` gun, `h` scrap, `b` a fruit that hangs on a ship (`c.hang`), `f` foe, `w0`-`w4` a wound, `r0`-`r4` a bare rib, `xf2.0` a shot
not yet fired (foe f2, act 0), `o` the spent, `d` the deck, `q<id>` a person. A hand can take a foe, a thing, a wound that is open, or a hand that holds something. For
anything else `canGrab` must say `true`: a bare rib (then `grab` comes with `r2` and the hand holds nothing until you `give` it something), a shot (it
becomes a shell in the hand), an empty hand, a hand among the spent (`a7`; it comes back into play), `o`, `d`, a person (who then does everything twice).

## The order of things

For each moment: **the hand itself** (its part, then parts it has learned, then its place), **her other hands** in order (`other…`), **the people** as they came aboard, **the foes**.
A question that carries a number goes through the same line, each changing what the one before answered. Power: own `power`, then every other hand's `lend`, then people.

**A grab**: `putsOff`? → it holds → `grab(c, a, n, id, stack, was)`, `otherGrab`. **A move**, a full hand that goes over to something else: `putsOff`?, asked as for a grab → the hand opens (`letGo`, why `drop`) → a grab, and it is not limp. `c.s.did` has both, the drop and then the grab;
it is forbidden wherever one of them is, and what the hand can take is asked of the fight as it is once it has let go. Where it can throw what it holds, there is no move. **A pass**: the giver opens (`letGo`, why `pass`), the taker holds, then the taker's `grab` and `passed`, the giver's `gave`.
**A throw**: how hard it is (`c.weighs(id)`): its own number, multiplied by what `multiplies` of every hand on it, `multipliesOther` of the rest and `multiplies` of whoever is aboard answer, and then what `adds` and `addsOther` answer on top, once, whichever hand came first (a person is asked with no hand, of every throw, also of what no hand held); `hurls` (true: it did it its own way, nothing flies); `thrownAt` of the foes; the way it flies (`gathers`, `fliesOn`; with `pierces` it loses nothing by a ship while it flies on to another; a ship may come twice, and one that has broken on the way is flown past); the hands open (`letGo`, why `throw`) unless
`comesBack`, and of a wound that stays only the one that threw it. Of a ship none opens if any hand of hers, or somebody aboard, answers `keepsHold` (and it loses nothing by being thrown if somebody aboard answers `spares`): it comes back with all of them on it, and only the one that threw it has had its act. A hand that has it back, or that threw a hand nobody held, has let go of nothing and hears no `letGo`; the others hear `otherLetGo` of it all the same, after those of the hands that opened, and it is one more in `now.let`; both lose the smaller number; then `threw`, `otherThrew`, and `alsoThrown` of what is still in the air and carries words. A thing thrown down to nothing has broken on what it hit (`broke`, `anyBroke`, `by` = that foe). `t.act` is true only for an act of hers. `throws`: false, this hand cannot be
the one whose act it is. `tosses`: an empty hand that nobody holds can be thrown.
**A hand opens**: it is limp; hands holding *it* open too; what nobody holds drifts (`drifts`, which is told that hand if she opened it to be rid of the thing), and is gone at the third end of a turn; then `letGo`, `otherLetGo`. `l.why`: `drop`, `slip`, `throw`, `pass`, `gone` (what it held is no more), `made`
(by another part's words; a hand that cannot let go does not). So a slip and a throw are lettings go: look at `l.why` when the words mean less. `l.caught`, `l.tame`: how the foe was just before.
**A hand stows**, also what it took this turn (but not out of a cubicle), once a turn → the thing stands in its cubicle, the hand is empty, not limp, and has lost its grip → `stowed`, `otherStowed`. With no cubicle free a wreck goes into the place of a container, and the hand holds that then → `grab`, `otherGrab`, as if it had taken it out. No hand opens by it. A part's or a person's `c.stow` is no hand's stowing, tells nobody, and does nothing with no cubicle free.
**A ship is put before another bay**: `hauls` of every hand on it, in order: the first that answers a number drags it there, bay by bay (an event `haul {id,rib,n}` for each, `n` from 1), and no answer sets it down. At each bay all hands on it squeeze as at a turn's
end (`work`, with `ends` true), then `hauled` of each, then each loses so much grip. One with none left stays on the ship, does nothing more, and slips at the end of the way: only there can the ship come loose. The way ends early only where the ship breaks. What stands at the last bay changes places with it only if it stays there (Keelhaul).
**A hit at a rib**: `blanks` (true: nothing happens), then what stands there, or `covers` it from beside: `stop`, `stopOther` (change `h.loss`, `h.through`; a loss under 0 grows it), it loses, `hitOnHeld`, `hitOnOther`; the rest: `wounds`, a wound, `wounded`.
**A foe's act**: `foeActs` of every hand and person, for any foe (false: it does not); a shot, or a lob as it leaves: `aimed` (not of a ship whose record says `aims`), then `foeFires`; if the foe is gone by then the shot does not come. A caught foe's turn: `idles`. After the last foe, and the hands that squeeze late: `foesDone`.

**The end of a turn**
1. Who is caught is noted. `ends`. Every hand's power is taken at once; `work` for each; what they answer is added up for each foe, wound and gun, and done (a gun fires). A wound that closes: `closed`, and its other hands open.
2. `empty` for each empty hand; `after` for every hand, person and foe. Then `mended`, once, with what her wounds got smaller by in the whole turn. The city fires.
3. Wounds bleed what the hands left of them (`bleeds`), `bled`. Foes that nobody holds bleed. Blood at 0: `dying`, or she is lost. (The same after step 5, for what a foe's act takes.)
4. No foe left (but the meek), and nobody says `mayWin: false`: won. `fightEnd` for the hands in play, then `won` for each card of hers, wherever it lies, also one that was thrown away.
5. What is in the air lands (what stays up longer: `aloft`). Each foe that was not caught at 1 acts. One that was does nothing, though a hand has let go of it since; one that is caught only since then still acts. If the last of them has left by it, it is won here. Hands that `worksAt` "late" squeeze. `foesDone`.
6. Every hand that holds tires by 1, unless a hand holds it (`tire`, `tireOther`); at 0 `slip`, then it opens.
7. What drifts goes. A hand that holds has held a turn more (`a.turns`), and so has a foe been caught that was so all through the turn's end (`f.turns`, `c.stayed(f)`). `night`. Empty hands go among the spent (`stays`, `spent`). From the ninth turn a quarter of the city goes out.
8. The next turn: acts that were put off; `room` places are filled (`drawn`), and each change to their number is an event `room {by, n}` (a hand, `q<person>`, `place<i>`, a foe, or how the fight began); foes plan; `turn`; hands that `worksAt` "dawn" squeeze.

`forecast` is steps 1 to 7 on a copy: the same code.

## The verbs of `c`

Foes: `hurt mendFoe breakFoe pull weaken bleedFoe still keep loose setActs firesAt cross enter leave seize drops stick out`. Her: `heal lose wound close hit`. Hands: `give swap letGo draw more born fetch asThing away grip refresh plus tire rest again
squeeze hurl become learn memo ever`. Things: `wreck shell guard gun scrap crate hang like grow change remove smash stand stow loft words bundle fire point pays`. The rest: `lure tally count note noted darken earn carry win`. To read: `c.s` (the state), `foe thing hand
holders held power gripOn pullOf caught front openWounds bareRib adrift bleeding back hulled weakest nextFoe lets emptyHands taken part own roll`. Each has its line in `types.ts`.

- `cross(rib, blows)`: blows that meet before a bay; each lands on the ship it names (False Rib). `hurt(f, x, "ram")` is she herself, `"city"` the city's fire: an event of that name is told before the hurt, and the page shows it.
- `remove` is gone without a break, `smash` is a break. `letGo(a, "made", id)` opens a hand; `swap(a, from, to)` changes what it holds without opening it.
- What a hand's words leave behind goes on the thing: `c.words(x, a)`, then the part's `aloft`, `lands`, `flung` are asked of that thing, by any hand. `loft(x, on, 1)`: down at the end of the next turn; what is left of it drifts.
- Flags the engine reads, set with `c.memo`: on a hand `free` 1 (takes no place while it holds); on a thing `dry` 1 (standing alone, the wound behind it does not bleed), `each` 1 (every wreck in the bundle pays), `free` 1, `swift` 1 (a hand can throw it the turn it took it); on a thing a foe has (`seize`): `gift` 1 (it
  keeps it until it breaks), `ticks` 1 (goes off as the foe next acts); on a foe `thrown` 2 (the next throw at it hurts twice, and uses that up). `c.pays(x, 0)`: it does not pay.
- A hand that is a thing (`asThing`): `x.card`; it takes a place, goes among the spent when nobody holds it as the turn ends. Thrown, its `goesHome` says with what number it comes back; `ever.soon` 1 puts it on top of the deck.
- A foe bleeds by her own rule: what is on `bleeds` is lost at each end of a turn on which **nobody holds it**.
- What a card calls a squeeze is `c.squeezes(a, f, x)`, one by one, and what it will come to `c.squeezeOn(a, f, x)`: the ship's line has its say in it. `c.hurt` is a hit. Whoever hears of a hurt asks `c.squeezing`.
- `c.hurt` inside `hurtHeld` comes back to you: check `by` so that an echo ends. After 600 hooks in one act the engine stops calling them and the test fails.
- What a ship takes to be caught: every `pull` first, then the least of every `pullMost`. `c.catches(f)` catches a ship also while the turn is ending; `c.keep` then counts from the next turn only, and `c.still` stops what it does though it is caught as well. Nothing of this catches a ship that another one `guards`.
- An act of its own (give a thing to a foe, eat a wreck, point at a target): `uses` answers the ids it can be done to, `use` does it; it takes the hand's act, or a person's once a turn. With `usesNow` it can do it in the turn it has grabbed, too.
- For a choice that waits (whom a puppet shoots), `use` can `c.memo(a, "aim", id)` and `c.again(a)`.

## Testing one

A new part, person, place or ship needs no test of its own. `test/fight.test.ts` plays every one of them in random fights, in each of its ways, saved and opened between any two acts, and holds what the page foretold against what
came; it says which hook never ran and which number of a text nothing read. A board like this one is for a fault that was met, or a rule that the owner made (`docs/yard/TESTS.md` on `yard-trunk`), and it goes to the file of its kind, with its date.

```ts
import { board, press, end, night, ask, events, allowed } from "./board.ts";
const shot = { t: "shot", rib: 2, n: 6 };
const s = board({ hand: ["whip", "palm+own"], foes: ["picket", { hull: 20, pull: 3, acts: [shot] }], things: [{ kind: "wreck", n: 6 }, { kind: "plate", n: 5, in: "a1" }], crates: 9, wounds: { 2: 5 }, on: { a0: "f1" } });
const after = press(s, "drop:a0");                 // throws, and lists what can be done, if a key cannot
expect(after.foes[0]?.hull).toBe(26 - 4);
expect(end(after).blood).toBe(65);                 // the next turn has begun; night(after): the end of this one, before the draw
expect(ask(after).caught(after.foes[1]!)).toBe(false);
```

Hands are a0, a1, ... in that order, then the spent and the deck; foes f1, f2, ...; containers c0, c1, ...; other things as `s.things` lists them. A foe given as an object is a post: it does `acts` every turn and nothing
else (hull 100, pull 99 unless you say). Also `deck`, `gone`, `people`, `places`, `blood`, `lights`, `city`, `turn`, `seed`.

Keys: `grab:<hand>:<id>`, `move:<hand>:<id>`, `pass:<taker>:<thing>:<giver>`, `throw:<what>:<foe, or w0-w4>`, `strike:<hand>:<foe>`, `use:<hand or q-person>:<id>`, `drop:<hand>`, `put:<what>:<rib>`, `sit:<hand>:<place>`, `end`.
One act a turn for each hand (grab, move, pass, throw, strike, use); `drop`, `put` and `sit` are free. `node_modules/.bin/vitest run --project game --maxWorkers 1 games/viviston/test/<yours>.test.ts` from `yard/`.
