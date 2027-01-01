// What a player sees of the gods (synthesis 2.6 to 2.8, 11.5; promise 23): the view (`DebtView`, eight places), the
// counts (debts, blessings), the rules, the narration, and the owner's line. Unit `debt-hub`.
//
// The gods say one thing, the owner's line, built as given (LN264). As a blessing is offered, taken or walked past they
// say nothing.

import type { CountDef, EncSim, EnemyUid, Game, Json, MechEvent, MechRule, ThingsNow, Words } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import { asked, askWords } from "../feats.ts";
import { barLands, withFirst } from "../line/bar.ts";
import { bailiffsStanding, featsInput, lineOf } from "../state.ts";
import type { DebtState, DebtTuning, DebtView, Kind } from "../types.ts";
import { DEBT, DEBT_EV, KINDS, dueFlag, emptyBar } from "../types.ts";
import { sendOff, turnSaid, waitsFor } from "./bailiff.ts";
import { blessingDef, blessingsOf } from "./blessings.ts";
import { openDebt } from "./fight.ts";
import { DAEMON } from "./manner.ts";
import { PUMP_ACT, moreEach } from "./price.ts";
import { OWNER_LINE, saidAsItWent } from "./said.ts";
import { DEBT_TUNING, debtTuning } from "./tuning.ts";

/** A god's name as a sentence opens with it ("The Carver"). */
const God = (k: Kind): string => gods[k].name.replace(/^the /, "The ");
/** "the Carver's". */
const godsOwn = (k: Kind): string => `${gods[k].name}'s`;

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
  const standing = new Map(bailiffsStanding(es).map((b) => [b.debt, b.uid] as const));
  const line = lineOf(es);
  // With the last boss out nobody comes for a debt any more, and there is no fight after it: what each asks is no aim of hers then.
  const ways = line?.receiver === true ? new Map<number, ReturnType<typeof asked>[number]>() : new Map(asked({ ...featsInput(es, line === null ? emptyBar() : barLands(es, line)), first: line === null ? 0 : withFirst(es) }).map((a) => [a.debt, a] as const));
  const view: DebtView = {
    places,
    owed: s.owed.map((d) => ({ id: d.id, god: d.god, blessing: d.blessing, stands: standing.get(d.id) ?? null, asks: askWords(d.god, now, s.seen), ways: ways.get(d.id)?.ways ?? [], shut: ways.get(d.id)?.shut ?? null })),
    letGo: s.letGo.length,
    seen: [...s.seen],
    waits: es.enc.enemies.flatMap((e) => {
      const n = e.hp > 0 ? waitsFor(es, e) : 0;
      return n > 0 ? [{ uid: e.uid as number, turn: Math.max(1, es.enc.turn) + n, n }] : [];
    }),
    // The state keeps which debts went this fight (`said`), not the step: what the gods said last stays up for the fight it was said in.
    line: s.said.length > 0 ? saidAsItWent(s, s.said.at(-1)!, Number(es.run.seed)) : null,
  };
  return view as unknown as Json;
}

/** A Bailiff who waits for more than the one turn everybody just in does: the turn he hits on. */
export const debtThings = (view: Json): ThingsNow => ({ foes: Object.fromEntries((view as unknown as DebtView).waits.filter((w) => w.n > 1).map((w) => [String(w.uid), { turn: { n: w.turn, says: turnSaid(w.turn) } }])) });

export function debtNarrate(view: Json, _words: Words): readonly string[] {
  const v = view as unknown as DebtView;
  const lines: string[] = [];
  if (v.owed.length > 0) {
    lines.push(`You owe the gods ${v.owed.length === 1 ? "a debt" : `${v.owed.length} debts`}: ${list(v.owed.map((d) => godsOwn(d.god)))}.`);
    for (const d of v.owed) {
      lines.push(`To pay ${gods[d.god].name}: ${d.asks}${d.shut === null ? "" : ` ${d.shut}`}`);
      if (d.stands !== null) lines.push(`A ${DAEMON[d.god].one} is here for it.`);
    }
  }
  const held = v.places.flatMap((p) => (p.blessing === null ? [] : [p.blessing]));
  if (held.length > 0) lines.push(`Your blessings: ${list(held.map((b) => b.name))}.`);
  if (v.line !== null) lines.push(`The gods: “${v.line}”`);
  return lines;
}

// ---- its events' words ---------------------------------------------------------------------------------------------------------

const TELLS: Readonly<Record<string, (n: number) => string | null>> = {
  [DEBT_EV.owed]: (n) => `You owe the gods one more debt. ${n === 1 ? "That's 1" : `That's ${n}`}.`,
  // Nothing owed for it where it was paid in health (hub.ts `take`).
  [DEBT_EV.taken]: (n) => `You take the blessing.${n === 0 ? "" : ` You owe the gods ${n === 1 ? "a debt" : `${n} debts`}.`}`,
  [DEBT_EV.bailiff]: () => "A daemon comes for what you owe.",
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
      // As a rule would: a debt opened has no blessing; a debt taken away is the newest, and its Bailiff leaves as he
      // does when a feat lets it go. Its blessing stays as it was, so what is read is the debt's alone.
      set: (es, s, n) => {
        const want = Math.max(0, Math.round(n));
        let k = 0;
        while (s.owed.length < want) openDebt(es, s, KINDS[k++ % KINDS.length]!, null, "card");
        while (s.owed.length > want) {
          const gone = s.owed.pop()!;
          for (const b of s.standing.filter((x) => x.debt === gone.id)) sendOff(es, s, b.uid as EnemyUid);
        }
      },
      says: "Each crack is a debt they'll come for.",
      claims: {
        // 11.5: nothing in a fight raises it (the offer does; Sign Here calls a Bailiff for no debt); a feat lets one go
        // at the landing.
        raisedBy: [],
        loweredBy: ["turn"],
        // Its Bailiff is in the fight and hits in the foes' turn; he stands between her and the fight's end.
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

/** "4, 6, 8 and 16". */
const each = (xs: readonly number[]): string => `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
/** "half again", "twice": how many times as hard, as a person says it. */
const timesWords = (x: number): string => (Math.abs(x - 1.5) < 1e-9 ? "half again as hard" : Math.abs(x - 2) < 1e-9 ? "twice as hard" : `${Math.round((x - 1) * 100)} per cent harder`);
/** "half", "a third": a share of her Block. */
const shareWords = (x: number): string => (Math.abs(x - 0.5) < 1e-9 ? "half" : Math.abs(x - 1 / 3) < 1e-9 ? "a third" : `${Math.round(x * 100)} per cent`);

/** The debt's rules as the game's tuning plays them. */
export function debtRules(t: DebtTuning = DEBT_TUNING): readonly MechRule[] {
  const names = blessingsOf(t);
  const byGod = KINDS.map((k) => `${God(k)}: ${list(names.filter((b) => b.god === k).map((b) => b.name))}.`).join(" ");
  return [
    {
      id: "debt.offer",
      text: `After your second fight, after the first of Acts 2 and 3, and at every Rest the dark gods show you ${t.shown} blessings you don't hold. Take any of them, up to ${t.perAct} an act and ${t.perRun} a run, or walk on. Moving on turns them down too. At the Rest of Act ${PUMP_ACT} they take ${t.atOnce.hp} health for each there and then, and you owe nothing, unless you can still hold all ${t.perRun}.`,
    },
    { id: "debt.debt", text: "A blessing works from the moment you take it, and it's yours for good. It is a debt to its god too, a crack in your board." },
    {
      id: "debt.bailiff",
      text: `Until you pay a debt, one of its god's daemons is after you in every fight: the Carver's are the Skinners, the Scab's the Weepers, the Kick's the Heels, the Catch's the Two-for-Ones. Owe more than one and up to ${each(t.bailiff.door)} of them stand there as a fight starts in Acts 1 to 4, oldest debt first. One more walks in each turn. They take turns: nobody hits on a fight's first turn, then one a turn, of those at the door the one who hits hardest first. In Acts 1 to 4 he has ${each(t.bailiff.hp)} health and hits for ${each(t.bailiff.hit)}, and ${moreEach(t)} for each blessing you held when you took his. His hit doubles each turn he stands, his turn or not, up to ${each(t.bailiff.most)}. Knock him out and he's gone for that fight, and his turn goes by.`,
    },
    {
      id: "debt.pay",
      text: "Land his feat and the debt is paid. He leaves for good, and you keep the blessing.",
    },
    {
      id: "debt.manners",
      text: `Each of them has a way of hitting. A Skinner hits ${timesWords(t.manners.cut)}. A Weeper first rots ${shareWords(t.manners.rot)} your Block. If a Heel's hit gets through, your flips save nothing that turn. If a Two-for-One's does, it takes ${t.manners.grip} Grip.`,
    },
    { id: "debt.feat", text: `Land the feat the gods ask and a debt goes. They say: “${OWNER_LINE}”` },
    // T5 r7 finding 6 (ask T7-feat-rule): the feat each act asks, with its counts, as feats.ts `featsOf` makes it. The
    // counter says how many more a debt needs; how many debts one line lets go is left for play to show (LN615).
    {
      id: "debt.feats",
      text: `The feat each act asks. Act 1: an Ultimate, four of one kind, or a Hat Trick, one each of three kinds. Act 2: the 4x4, four of one kind and one each of the other three. Acts 3 and 4: the Emperor's Own Groove, four of each. A god takes only a feat his kind is in: his Ultimate, a Hat Trick with his kind, a 4x4 that is four of his kind. Every god takes the Groove. In the last fight, two Grooves in one line is the 8x4. Land it with all eight blessings free and clear, and once the last boss is at 1 you can skate with her.`,
    },
    ...(t.seen === "act1" ? [{ id: "debt.seen", text: "In Act 1 a feat that has let a debt go lets no other go." }] : []),
    { id: "debt.blessings", text: `The blessings, by god. ${byGod}` },
  ];
}

/** The words of a hit flag the debt reads (the Carver's and the Scab's `due-` flags), or null. */
export function debtHitWords(game: Game, flag: string): string | null {
  const t = debtTuning(game);
  if (flag === dueFlag("spin")) return timesWords(t.manners.cut);
  if (flag === dueFlag("grind")) return `rots ${shareWords(t.manners.rot)} your Block first`;
  return null;
}

