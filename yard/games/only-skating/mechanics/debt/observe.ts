// What a player sees of the gods (synthesis 2.6 to 2.8, 11.5; promise 23): the view (`DebtView`, eight places), the
// counts (debts, blessings), the rules, the narration, and the owner's line. Unit `debt-hub`.
//
// The gods say one thing, the owner's line, built as given (LN264). As a blessing is offered, taken or walked past they
// say nothing.

import type { CountDef, EncSim, Game, Json, MechEvent, MechRule, Words } from "../../../../packages/core/src/index.ts";
import { capitalize } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import { asked, askWords } from "../feats.ts";
import { barLands, withFirst } from "../line/bar.ts";
import { owedBlock } from "../line/park.ts";
import { daemonsStanding, featsInput, godsWatch, lineOf, looksIn } from "../state.ts";
import type { DaemonView, DebtState, DebtTuning, DebtView, Kind } from "../types.ts";
import { DEBT, DEBT_EV, KINDS, emptyBar } from "../types.ts";
import { blessingDef, blessingsOf } from "./blessings.ts";
import { DAEMONS, NAMES, sendOff, waitsFor } from "./daemons.ts";
import { GROWS, PUMP_ACT } from "./price.ts";
import { FREE, NO_ROAD } from "./road.ts";
import { OWNER_LINE, saidAsItWent } from "./said.ts";
import { DEBT_TUNING, debtTuning } from "./tuning.ts";

/** A god's name as a sentence opens with it ("The Carver"). */
const God = (k: Kind): string => gods[k].name.replace(/^the /, "The ");
/** "the Carver's". */
const godsOwn = (k: Kind): string => `${gods[k].name}'s`;
/** The small ones of a god by name, one and several, as his rules say them. */
const small = (k: Kind): string => NAMES[DAEMONS[k].small].many;

/** "a, b and c". */
const list = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

// ---- the view ------------------------------------------------------------------------------------------------------------

/** The acts the gods' screen has places for: eight a run, two an act (LN612). */
const actsOf = (t: DebtTuning): number => Math.max(1, Math.ceil(t.perRun / Math.max(1, t.perAct)));

export function debtObserve(es: EncSim, s: DebtState): Json {
  const t = debtTuning(es.game);
  const now = Number(es.run.act);
  const places: DebtView["places"][number][] = [];
  for (let act = 1; act <= actsOf(t); act++) {
    const mine = s.blessings.filter((b) => b.act === act);
    for (let i = 0; i < t.perAct; i++) {
      const b = mine[i];
      places.push({ act, blessing: b === undefined ? null : { id: b.id, name: blessingDef(b.id, t).name, god: b.god }, dark: b === undefined && act < now });
    }
  }
  const line = lineOf(es), watched = godsWatch(es);
  // With the last boss out there is no fight after it: what each debt asks is no aim of hers then.
  const asks = new Map(line?.receiver === true ? [] : asked({ ...featsInput(es, line === null ? emptyBar() : barLands(es, line)), first: line === null ? 0 : withFirst(es) }).map((a) => [a.id, a] as const));
  const up = daemonsStanding(es);
  const view: DebtView = {
    places,
    owed: s.owed.map((d) => ({ id: d.id, god: d.god, blessing: d.blessing, stands: up.find((x) => x.debt === d.id)?.uid ?? null, waits: s.waiting.includes(d.id), asks: watched ? askWords(d.god, "great") : "", ways: watched ? (asks.get(d.id)?.ways ?? []) : [], block: watched ? owedBlock(es, [d]) : 0 })),
    letGo: s.letGo.length,
    here: s.here,
    daemons: up.map((x): DaemonView => ({ uid: x.uid, key: String(es.enc.enemies.find((e) => (e.uid as number) === x.uid)!.enemy), god: x.god, size: x.size, debt: x.debt, bodies: x.bodies, waits: waitsFor(es, x), looks: looksIn(es, x), asks: askWords(x.god, x.size), ways: watched ? [] : (asks.get(x.uid)?.ways ?? []) })),
    // The state keeps which debts went this fight (`said`), not the step: what the gods said last stays up for the fight it was said in.
    line: s.said.length > 0 ? saidAsItWent(s, s.said.at(-1)!, Number(es.run.seed)) : null,
  };
  return view as unknown as Json;
}

export function debtNarrate(view: Json, _words: Words): readonly string[] {
  const v = view as unknown as DebtView;
  const lines: string[] = [];
  if (v.owed.length > 0) {
    lines.push(`You owe the gods ${v.owed.length === 1 ? "a debt" : `${v.owed.length} debts`}: ${list(v.owed.map((d) => godsOwn(d.god)))}.`);
    for (const d of v.owed) {
      if (d.asks !== "") lines.push(`To pay ${gods[d.god].name}: ${d.asks}`);
      if (d.waits) lines.push(`${God(d.god)}'s daemon steps in beside the boss once the one before him is gone.`);
    }
  }
  for (const d of v.daemons) lines.push(`${capitalize(d.bodies > 1 ? `one of the ${NAMES[d.key as keyof typeof NAMES].many}` : NAMES[d.key as keyof typeof NAMES].one)} (foe ${d.uid}) goes home for this${d.looks === 0 ? "" : d.looks === 1 ? ", from your next turn on" : `, from ${d.looks} turns on`}: ${d.asks}${d.waits > 0 ? ` He does nothing for ${d.waits === 1 ? "one turn" : `${d.waits} turns`}.` : ""}`);
  const held = v.places.flatMap((p) => (p.blessing === null ? [] : [p.blessing]));
  if (held.length > 0) lines.push(`Your blessings: ${list(held.map((b) => b.name))}.`);
  if (v.line !== null) lines.push(`The gods: “${v.line}”`);
  return lines;
}

// ---- its events' words ---------------------------------------------------------------------------------------------------------

const TELLS: Readonly<Record<string, (n: number) => string | null>> = {
  [DEBT_EV.owed]: (n) => `You owe the gods one more debt. ${n === 1 ? "That's 1" : `That's ${n}`}.`,
  [DEBT_EV.taken]: (n) => `You take the blessing. You owe the gods ${n === 1 ? "a debt" : `${n} debts`}.`,
  [DEBT_EV.daemon]: (n) => (n === 0 ? "One of the gods' own walks in." : "A god's daemon comes for what you owe."),
  [DEBT_EV.sent]: () => "One of them goes home.",
  [DEBT_EV.beaten]: () => "That debt is gone.",
  // LN264: the owner's line, each time a debt goes by a feat, to the letter.
  [DEBT_EV.letGo]: () => `The gods let a debt go: “${OWNER_LINE}”`,
  [DEBT_EV.refused]: () => "You walk on.",
};

export function debtTell(ev: MechEvent, _words: Words): string | null {
  if (ev.by !== DEBT) return null;
  return TELLS[ev.ev]?.(ev.n) ?? null;
}

// ---- the counts the screen keeps (11.5) --------------------------------------------------------------------------------------

export function debtCounts(): readonly CountDef<DebtState>[] {
  return [
    {
      id: "debts",
      name: "debts",
      on: "fight",
      read: (_es, s) => s.owed.length,
      // A debt opened has no blessing and no road; one taken away is the newest, and whoever came for it leaves.
      set: (es, s, n) => {
        const want = Math.max(0, Math.round(n));
        for (let k = 0; s.owed.length < want; k++) s.owed.push({ id: s.nextId++, god: KINDS[k % KINDS.length]!, blessing: null, act: Number(es.run.act), from: "card", road: NO_ROAD });
        while (s.owed.length > want) {
          const gone = s.owed.pop()!;
          s.waiting = s.waiting.filter((id) => id !== gone.id);
          for (const x of daemonsStanding(es).filter((y) => y.debt === gone.id)) sendOff(es, x.uid);
        }
      },
      says: "Each crack is a debt they'll come for.",
      claims: {
        // 11.5: nothing in a fight raises it (the offer does; Sign Here calls one in for no debt); it goes with the last who came for it.
        raisedBy: [],
        loweredBy: ["turn"],
        // Whoever came for it hits in the foes' turn; he stands between her and the fight's end.
        does: [
          { move: "spurs", when: "foes" },
          { move: "costs", when: "foes" },
          { move: "ends", when: "turn-end" },
        ],
      },
      mechanic: "the gods",
    },
    {
      id: "blessings",
      name: "blessings",
      on: "fight",
      read: (_es, s) => s.blessings.length,
      // As the offer would: a blessing added is the next she does not hold, with no debt; one taken away is
      // the newest, and its debt stays.
      set: (es, s, n) => {
        const want = Math.max(0, Math.round(n));
        const t = debtTuning(es.game);
        const free = blessingsOf(t).filter((b) => !s.blessings.some((x) => x.id === b.id));
        while (s.blessings.length < want && free.length > 0) {
          const b = free.shift()!;
          s.blessings.push({ id: b.id, god: b.god, act: Number(es.run.act), debt: 0 });
        }
        while (s.blessings.length > want) s.blessings.pop();
      },
      says: "Each one changed me.",
      claims: {
        raisedBy: [],
        loweredBy: [],
        // Each blessing's own: energy and cards (the hand), Block (guards), a landing's damage (hurts).
        does: [
          { move: "hand", when: "turn-start" },
          { move: "guards", when: "foes" },
          { move: "hurts", when: "turn-end" },
        ],
      },
      mechanic: "the gods",
    },
  ];
}

// ---- its rules ---------------------------------------------------------------------------------------------------------------

/** The debt's rules as the game's tuning plays them. */
export function debtRules(t: DebtTuning = DEBT_TUNING): readonly MechRule[] {
  const names = blessingsOf(t);
  const byGod = KINDS.map((k) => `${God(k)}: ${list(names.filter((b) => b.god === k).map((b) => b.name))}.`).join(" ");
  const ranks = (size: "middle" | "great"): string => list(KINDS.map((k) => NAMES[DAEMONS[k][size]].one));
  return [
    {
      id: "debt.offer",
      text: `After your second fight, after the first of Acts 2 and 3, and at every Rest the dark gods show you ${t.shown} blessings you don't hold. Take any of them, up to ${t.perAct} an act and ${t.perRun} a run, or walk on. Moving on turns them down too.`,
    },
    { id: "debt.debt", text: "A blessing works from the moment you take it, and it's yours for good. It is a debt to its god too, a crack in your board, and it is owed in the act you took it in." },
    {
      id: "debt.road",
      text: `For ${FREE} stops nobody comes for it. After that one plain fight in every row is his: on one of them his daemon stands himself, and his mark hangs over the others. The map shows all of it before you take the gift, and it never moves. One road always goes round everything of his, and one comes to him past no mark.`,
    },
    {
      id: "debt.fight",
      text: `Whoever was at his stop is driven out, and the place has no rule of its own while he is there. In Act 1 his small ones come: ${list(KINDS.map(small))}. In Act 2 they come first and the middle one after them: ${ranks("middle")}. In Act 3 the great one comes last: ${ranks("great")}. The next of them steps in once those before him are down, and as every second turn ends, whoever still stands. Win, and the debt is gone and his marks with it.`,
    },
    {
      id: "debt.gate",
      text: "Still owe him at the act's boss, and he stands beside the boss, one size bigger than on the road, and the fight isn't won until both are down. He does nothing on its first turn. With the boss down the boss's rule is over. Owe two debts, and the second steps in once the first is gone.",
    },
    { id: "debt.held", text: `${GROWS(DEBT_TUNING)} His people who come before him at his own stop stay as they are.` },
    { id: "debt.pump", text: `A gift from the Rest of Act ${PUMP_ACT} is collected in the last fight: whoever collects there comes out in more Block for every debt you still owe, and that grows with the blessings you held in the same way.` },
    { id: "debt.feat", text: `Land the trick a daemon wants to see right in front of him, and he goes home, whatever health he has left. He gets one turn first. When the last of them goes that way his god lets the debt go. The first says: “${OWNER_LINE}”` },
    // T5 r7 finding 6 (ask T7-feat-rule): the feat each asks, with its counts, as feats.ts `waysHome` makes it. The
    // counter says how many more one needs; how many go for one line is left for play to show (LN615).
    {
      id: "debt.feats",
      text: `What he wants goes by his size. A small one: an Ultimate, four of his kind, or a Hat Trick, one of his kind and one each of two others. The middle one: the 4x4, four of his kind and one each of the other three. The great one: the Emperor's Own Groove, four of each. In the last fight all four gods watch, and a Groove clears a debt there; two Grooves in one line is the 8x4. Land it with all eight blessings free and clear, and once the last boss is at 1 you can skate with her.`,
    },
    { id: "debt.blessings", text: `The blessings, by god. ${byGod}` },
  ];
}

/** The words of a hit flag the debt reads, or null. */
export const debtHitWords = (_game: Game, flag: string): string | null => (flag === "past" ? "past your Block" : null);
