// The six steps of the lesson, as data: each a state of the real rules with one thing to do. What came of it is read from
// the rules playing it. Who leads through them: lead.ts. test/lesson.test.ts plays every open order of every step.

import { book } from "../../content/game.ts";
import { nameOf } from "../engine.ts";
import type { Door } from "../../fight/door.ts";
import { copy, Fight, lay } from "../../fight/engine.ts";
import type { State } from "../../fight/types.ts";
import type { Step } from "./lead.ts";

const door = book.door as Door, { start } = book.numbers;

type Ship = { readonly kind: string; /** What is left of its hull. */ readonly hull?: number; /** The rib it strikes this turn; none: it keeps still. */ readonly strikes?: number; /** It was caught as the last turn ended. */ readonly tame?: true };
type Lying = { readonly hands: readonly string[]; readonly ships: readonly Ship[]; readonly wounds?: Readonly<Record<number, number>>; /** What hands hold as it begins, and the grip they have left. */ readonly on?: Readonly<Record<string, readonly [string, number]>> };

/** What a ship strikes for in the lesson: one container stops it. All of them cut there, as the Raider does, for it is a wound that is closed (asked for so, 2026-12-23). */
const BLOW = 6;
/** Whether two blows come in the second step, one that cuts and one that is blunt, so that one chooses which to let through. It goes on with the table of the ships' numbers (asked for so, 2026-12-23). */
const BOTH = false;
/** Hands are a0, a1, ..., ships f1, f2, ... She is as she sets out. Only the first of them is the first turn of a fight, in which her doors fall; and what strikes now gets ready in the turn after (asked for so, 2026-12-23). */
function position({ hands, ships, wounds = {}, on = {} }: Lying, turn = 2): State {
  const f = new Fight(door.known, lay({
    seed: 1, group: "", act: 1, rank: "fight", foes: [], deck: hands.map((id) => ({ uid: null, id, way: null })), people: [], places: Array.from({ length: start.arms }, () => "plain"),
    blood: start.blood, max: start.blood, containers: start.containers, lights: start.lights, city: 0, hits: 1, begins: [], carry: {},
  }));
  f.s.turn = turn;
  for (const c of [...f.s.deck]) f.fetch(c);
  for (const { kind, hull, strikes, tame = false } of ships) {
    const x = f.enter(kind);
    if (x === undefined) throw new Error(`no room for ${kind}`);
    const at = f.s.foes.find((y) => y.id === x.id) as State["foes"][number], rules = door.known.foes.get(kind), n = rules?.blunt === true ? (rules.n["hit"] ?? BLOW) : BLOW;
    Object.assign(at, { hull: hull ?? at.hull, tame, turns: tame ? 1 : 0, next: null, ...(strikes === undefined ? { still: 99, acts: [] } : { acts: [{ t: "shot", rib: strikes, n }] }) });
  }
  for (const [rib, n] of Object.entries(wounds)) f.s.wounds[Number(rib)] = { n, was: n, by: null };
  for (const [a, [id, grip]] of Object.entries(on)) { const hand = f.s.arms.find((x) => x.id === a); if (hand !== undefined) { hand.grip = grip; f.give(hand, id); } }
  f.look();
  return copy(f.s);
}

const hand = (s: State, id: string): State["arms"][number] | undefined => s.arms.find((a) => a.id === id);
const ship = (s: State, id: string): State["foes"][number] | undefined => s.foes.find((f) => f.id === id);
const wounded = (s: State): number => s.wounds.reduce((n, w) => n + w.n, 0);
const gripOn = (s: State, id: string): number => door.ask(s).gripOn(id);
const box = (s: State): State["things"][number] | undefined => s.things.find((x) => x.id === hand(s, "a0")?.on);
const struck = (s: State, id: string): State["foes"][number]["acts"][number] | undefined => ship(s, id)?.acts[0];
const PALM = book.cards["palm"]?.grip ?? 0;

const cover = (): Step<State> => ({
  // "The container took the blow": the lead's words, 2026-12-23.
  over: "Cover", state: position({ hands: ["palm"], ships: [{ kind: "picket", hull: 13, strikes: 4 }] }), // Only before the rib that is struck it is done, and nowhere else (asked for so, 2026-12-23).
  moves: /^(grab:a0|put):c/, also: /^put:c/, given: (s) => box(s) !== undefined && box(s)?.rib === ship(s, "f1")?.acts[0]?.rib,
  asks: (s) => (box(s) === undefined ? `The ship will strike for ${ship(s, "f1")?.acts[0]?.n}. Drag the hand onto a container.` : "Drag it in front of the bay that is struck."),
  then: ["The container stands in front of the bay. End the turn."],
  // Her hand puts it back into a cubicle then, and nothing is said of it (asked for so, 2026-12-23).
  good: (s) => wounded(s) === 0, answer: (s) => `The container took the blow, and has ${Math.min(...s.things.map((x) => x.n))} left.`, shows: /^stow:c/,
});
/** The same with a second blow. Its four sentences were asked for so, 2026-12-23: change none of them alone. */
const coverOfTwo = (): Step<State> => ({
  ...cover(), state: position({ hands: ["palm"], ships: [{ kind: "picket", hull: 13, strikes: 4 }, { kind: "wrecker", hull: 13, strikes: 1 }] }),
  asks: (s) => (box(s) === undefined ? `An edge comes for ${struck(s, "f1")?.n}, a hammer for ${struck(s, "f2")?.n}. Drag the hand onto a container.` : "Drag it in front of the edge."),
  then: ["The hammer gets through. End the turn."],
  answer: (s, was) => `The container took the blow. The hammer took ${was.blood - s.blood} blood, and leaves no wound.`,
});

/** Laid when the lesson begins, and not before. Its ships are of the first act, as they are met right after it; of what only they can do nothing happens here. */
export const steps = (both = BOTH): readonly Step<State>[] => [
  {
    over: "Hold", state: position({ hands: ["palm"], ships: [{ kind: "picket", hull: 13 }] }, 1), moves: /^grab:a0:f1$/, given: (s) => hand(s, "a0")?.on === "f1",
    asks: "Drag the hand onto the ship.",
    // "7 to catch" stands at the ship from the first moment on (asked for so, 2026-12-23).
    then: [(s) => `The hand stays there. Its grip is ${gripOn(s, "f1")}, and it takes ${ship(s, "f1")?.pull} to catch the ship. End the turn.`, (s, was) => `It took ${(ship(was, "f1")?.hull ?? 0) - (ship(s, "f1")?.hull ?? 0)} off the hull, and is 1 weaker now. End the turn again.`],
    good: (s) => hand(s, "a0")?.on === "f1", answer: "A hand stays where you put it. It squeezes as each turn ends, and gets 1 weaker each time.",
  },
  both ? coverOfTwo() : cover(),
  {
    over: "Catch", state: position({ hands: ["palm", "palm", "palm"], ships: [{ kind: "picket", hull: 13, strikes: 1 }] }), moves: /^grab:a\d:f1$/, given: (s) => door.ask(s).caught("f1"),
    asks: (s) => (gripOn(s, "f1") === 0 ? `It takes a grip of ${ship(s, "f1")?.pull} to catch it. Drag all three hands onto it.` : `That is ${gripOn(s, "f1")} of ${ship(s, "f1")?.pull}. Drag the next hand onto it too.`),
    then: ["Caught. It can't strike now. End the turn."],
    good: (s) => wounded(s) === 0, answer: (s, was) => `It did not strike, and lost ${(ship(was, "f1")?.hull ?? 0) - (ship(s, "f1")?.hull ?? 0)}.`,
  },
  {
    over: "Throw", state: position({ hands: ["greatArm"], ships: [{ kind: "tagalong", hull: 6, tame: true }, { kind: "picket", hull: 4, strikes: 2 }], on: { a0: ["f1", 6] } }), moves: /^throw:f1:f2$/, given: (s) => ship(s, "f1")?.tame !== true,
    asks: "The ship in the hand was caught last turn too, so it can be thrown. Drag that ship onto the other one.", then: [],
    good: (s) => ship(s, "f2") === undefined, answer: (_, was) => { const n = ship(was, "f2")?.hull; return `The smaller hull was ${n}, so each lost ${n}. The ${nameOf(ship(was, "f2")?.kind ?? "")} broke.`; },
  },
  {
    over: "Wound", state: position({ hands: ["palm"], ships: [{ kind: "picket", hull: 13 }], wounds: { 2: 5 } }), moves: /^grab:a0:w2$/, given: (s) => hand(s, "a0")?.on === "w2",
    asks: (s) => `This wound bleeds ${wounded(s)} every turn. Drag the hand onto it.`,
    then: ["The hand closes some of it before it bleeds. End the turn.", (s, was) => `Only ${was.blood - s.blood} bled. End the turn again.`],
    good: (s) => wounded(s) === 0, answer: "It is closed, and bleeds no more.",
  },
  {
    over: "Let go", state: position({ hands: ["palm"], ships: [{ kind: "picket", hull: 13 }], on: { a0: ["f1", 1] } }), moves: /^drop:a0$/, given: (s) => hand(s, "a0")?.on === null,
    asks: (s) => `This hand is tired, with ${hand(s, "a0")?.grip} left of ${PALM}. Drag it back down, and it lets go.`, then: ["It does nothing more this turn. End the turn."],
    good: (s) => hand(s, "a0")?.grip === PALM, answer: `It is back with all ${PALM}. A hand that lets go comes back fresh.`,
  },
];
/** The lines of the first fight (client/fight/teach.ts) that whoever has finished the lesson has learnt, and how something is stowed. */
export const TAUGHT: readonly string[] = ["move", "cover", "half", "caught", "fling", "wound", "wreck shown"];
