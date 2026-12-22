// What a player sees of the gods (synthesis 2.6 to 2.8, 11.5; promise 23): the view (`DebtView`, eight places), the
// counts (debts, blessings), the rules, the narration, and the owner's line. Unit `debt-hub`.
//
// The gods' own lines are the story's (`bible/story.ts` strings `gods/...`): what they say as a blessing is taken
// (`gods/taken/<kind>`), as she walks on (`gods/refused/act-N`), as a feat they have seen lets nothing go (`gods/seen`).
// The owner's line is built as given (LN264). Their paths stay `gods/...` until the bible renames them (ask
// T7-story-ids, the bible's unit's to answer); `said` is the one place that reads them.

import type { CountDef, EncSim, EnemyUid, Game, Json, MechEvent, MechRule, Words } from "../../../../packages/core/src/index.ts";
import { gods, story } from "../../bible/story.ts";
import { askWords } from "../feats.ts";
import { LINE_TUNING } from "../line/tuning.ts";
import { bailiffsStanding } from "../state.ts";
import type { Arm, DebtState, DebtTuning, DebtView, Kind, LineTuning } from "../types.ts";
import { DEBT, DEBT_EV, KINDS, dueFlag } from "../types.ts";
import { sendOff } from "./bailiff.ts";
import { blessingDef, blessingsOf } from "./blessings.ts";
import { openDebt } from "./fight.ts";
import { DEBT_TUNING, debtTuning } from "./tuning.ts";

/** 2026-12-13, LN264: the owner's line, built as given: said each time a debt goes by a feat. */
export const OWNER_LINE = "yeah, consequences are for other people.";


/** The story's strings of the gods' lines start with this (ask T7-story-ids would rename it with the bible's paths). */
export const GODS_PATHS = "gods";

/** One of the gods' lines in the story's strings (`seen`, `taken/<kind>`, `refused/act-N`), or null. */
export const said = (path: string): string | null => story.strings?.find((x) => x.path === `${GODS_PATHS}/${path}`)?.text ?? null;

/**
 * A gods' line as the log tells it: each sentence opens with a capital, as the log opens the first (T5 r7 finding 14:
 * "We've got you now. we won't let go." read as half a style). The story writes them lower case for the screen.
 */
export const toldAs = (line: string | null): string | null => (line === null ? null : line.replace(/(^|[.!?]\s+)([a-z])/g, (_, a: string, b: string) => `${a}${b.toUpperCase()}`));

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
  const arm = t.bargain;
  const now = Number(es.run.act);
  const places: DebtView["places"][number][] = [];
  for (let act = 1; act <= actsOf(t); act++) {
    const mine = s.blessings.filter((b) => b.act === act);
    for (let i = 0; i < t.perAct; i++) {
      const b = mine[i];
      places.push({ act, blessing: b === undefined ? null : { id: b.id, name: blessingDef(arm, b.id, t).name, god: b.god, awake: arm === "codex" || b.awake }, dark: b === undefined && act < now });
    }
  }
  const standing = new Set(bailiffsStanding(es).map((b) => b.debt));
  const view: DebtView = {
    arm,
    places,
    owed: s.owed.map((d) => ({ id: d.id, god: d.god, blessing: d.blessing, bailiff: standing.has(d.id) ? "standing" : s.out.includes(d.id) ? "out" : null, asks: askWords(d.god, now, s.seen) })),
    letGo: s.letGo.length,
    seen: [...s.seen],
    // The state keeps which debts went this fight (`said`), not the step: the owner's line stays up for the fight it was said in.
    line: s.said.length > 0 ? OWNER_LINE : null,
  };
  return view as unknown as Json;
}

export function debtNarrate(view: Json, _words: Words): readonly string[] {
  const v = view as unknown as DebtView;
  const lines: string[] = [];
  if (v.owed.length > 0) {
    lines.push(`You owe the gods ${v.owed.length === 1 ? "a debt" : `${v.owed.length} debts`}: ${list(v.owed.map((d) => godsOwn(d.god)))}.`);
    for (const d of v.owed) {
      lines.push(`To pay ${gods[d.god].name}: ${d.asks}`);
      if (d.bailiff === "standing") lines.push(`${God(d.god)}'s Bailiff is here for it.`);
      if (d.bailiff === "out") lines.push(`${God(d.god)}'s Bailiff is out for this fight.`);
    }
  }
  const held = v.places.flatMap((p) => (p.blessing === null ? [] : [p.blessing]));
  const awake = held.filter((b) => b.awake).map((b) => b.name);
  const asleep = held.filter((b) => !b.awake).map((b) => b.name);
  if (awake.length > 0) lines.push(`${v.arm === "codex" ? "Your blessings" : "Awake"}: ${list(awake)}.`);
  if (asleep.length > 0) lines.push(`Asleep until paid: ${list(asleep)}.`);
  if (v.line !== null) lines.push(`The gods: “${v.line}”`);
  return lines;
}

// ---- its events' words ---------------------------------------------------------------------------------------------------------

const TELLS: Readonly<Record<string, (n: number) => string | null>> = {
  [DEBT_EV.owed]: (n) => `You owe the gods one more debt. ${n === 1 ? "That's 1" : `That's ${n}`}.`,
  [DEBT_EV.taken]: (n) => `You take the blessing. You owe the gods ${n === 1 ? "a debt" : `${n} debts`}.`,
  [DEBT_EV.bailiff]: () => "A Bailiff comes for what you owe.",
  // LN264: the owner's line, each time a debt goes by a feat, to the letter.
  [DEBT_EV.letGo]: () => `The gods let a debt go: “${OWNER_LINE}”`,
  [DEBT_EV.woke]: () => "Your blessing wakes. It's yours for good.",
  [DEBT_EV.seen]: () => `The gods: “${said("seen") ?? "we've seen that."}”`,
  [DEBT_EV.cut]: (n) => `The gods take ${n} of your most health.`,
  [DEBT_EV.handedBack]: () => "You hand the blessing back, and the debt goes with it.",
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
        // Session: its Bailiff is in the fight and hits in the foes' turn; he stands between her and the fight's end.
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
      // As the offer would: a blessing added is the arm's next she does not hold, awake, with no debt; one taken away is
      // the newest, and its debt stays.
      set: (es, s, n) => {
        const want = Math.max(0, Math.round(n));
        const t = debtTuning(es.game);
        const free = blessingsOf(t.bargain, t).filter((b) => !s.blessings.some((x) => x.id === b.id));
        while (s.blessings.length < want && free.length > 0) {
          const b = free.shift()!;
          s.blessings.push({ id: b.id, god: b.god, act: Number(es.run.act), debt: 0, awake: true });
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

/** "4, 6, 8 or 16". */
const either = (xs: readonly number[]): string => `${xs.slice(0, -1).join(", ")} or ${xs[xs.length - 1]}`;
/** "half again", "twice": how many times as hard, as a person says it. */
const timesWords = (x: number): string => (Math.abs(x - 1.5) < 1e-9 ? "half again as hard" : Math.abs(x - 2) < 1e-9 ? "twice as hard" : `${Math.round((x - 1) * 100)} per cent harder`);
/** "half", "a third": a share of her Block. */
const shareWords = (x: number): string => (Math.abs(x - 0.5) < 1e-9 ? "half" : Math.abs(x - 1 / 3) < 1e-9 ? "a third" : `${Math.round(x * 100)} per cent`);

/** The debt's rules as the game's tuning plays them, by arm. */
export function debtRules(t: DebtTuning = DEBT_TUNING, line: LineTuning = LINE_TUNING): readonly MechRule[] {
  void line;
  const arm: Arm = t.bargain;
  const names = blessingsOf(arm, t);
  const byGod = KINDS.map((k) => `${God(k)}: ${list(names.filter((b) => b.god === k).map((b) => b.name))}.`).join(" ");
  const shared: MechRule[] = [
    {
      id: "debt.offer",
      text: `At Act 1's stash, at every Rest and at the pump room the dark gods show you ${t.shown} blessings you don't hold. Take any of them, up to ${t.perAct} an act and ${t.perRun} a run, or walk on. Moving on turns them down too.`,
    },
    { id: "debt.debt", text: "Every blessing is a debt to its god, a crack in your board." },
    {
      id: "debt.manners",
      text: `A Bailiff collects in his god's coin. The Carver's hits ${timesWords(t.manners.cut)}. The Scab's first rots ${shareWords(t.manners.rot)} your Block. If the Kick's gets through, your flips save nothing that turn. If the Catch's gets through, it takes ${t.manners.grip} Grip.`,
    },
    { id: "debt.feat", text: `Land the feat the gods ask and a debt goes. They say: “${OWNER_LINE}”` },
    // T5 r7 finding 6 (ask T7-feat-rule): the feat each act asks, with its counts, as feats.ts `featsOf` makes it. The
    // counter says how many more a debt needs; how many debts one line lets go is left for play to show (LN615).
    {
      id: "debt.feats",
      text: `The feat each act asks. Act 1: an Ultimate, four of one kind, or a Hat Trick, one each of three kinds. Act 2: the 4x4, four of one kind and one each of the other three. Acts 3 and 4: the Emperor's Own Groove, four of each. ${
        arm === "session" ? "A god takes only a feat his kind is in: his Ultimate, a Hat Trick with his kind, a 4x4 that is four of his kind. Every god takes the Groove. " : "Any feat pays any god. "
      }At the Last Park, two Grooves in one line is the 8x4. Land it with all eight blessings free and clear, and once Velvet is at 1 you can skate with her.`,
    },
    ...(t.seen === "act1" ? [{ id: "debt.seen", text: "In Act 1 a feat that has let a debt go lets no other go." }] : []),
    { id: "debt.blessings", text: `The blessings, by god. ${byGod}` },
  ];
  if (arm === "codex") {
    return [
      ...shared,
      { id: "debt.price", text: `A blessing works at once. Taking one costs ${t.codex.priceHp} health and ${t.codex.priceMaxHp} most health.` },
      {
        id: "debt.line",
        text: `Before your next foe, each new debt's Bailiff deals you your own tricks, ${t.codex.handSize} to a hand, ${t.codex.hands} hands at most, for one landing. Any kind pays any god, newest debt first.`,
      },
      { id: "debt.toll", text: `A new debt you miss costs ${either(t.codex.toll)} health once in Acts 1 to 4, and stays on your board.` },
    ];
  }
  return [
    ...shared,
    { id: "debt.asleep", text: "A blessing sleeps until its debt is paid. Then it's yours for good." },
    {
      id: "debt.bailiff",
      text: `Until a debt is paid, its god's Bailiff comes to every fight. In Acts 1 to 4 he has ${either(t.bailiff.hp)} health and hits for ${either(t.bailiff.hit)}, ${Math.round(t.bailiff.perBlessing * 100)} per cent harder for each blessing you held when you took his. His hit doubles each turn he stands. Knock him out and he's gone for that fight.`,
    },
    { id: "debt.pay", text: "Land his feat while he stands and the debt is paid. He leaves and the blessing wakes." },
    { id: "debt.cut", text: `Each fight you win with a debt unpaid takes ${t.cut.maxHp} of your most health, never under ${t.cut.floor}.` },
    { id: "debt.back", text: "At a Rest you may hand back a blessing still asleep, and its debt goes with it." },
  ];
}

/** The words of a hit flag the debt reads (the Carver's and the Scab's `due-` flags), or null. */
export function debtHitWords(game: Game, flag: string): string | null {
  const t = debtTuning(game);
  if (flag === dueFlag("spin")) return timesWords(t.manners.cut);
  if (flag === dueFlag("grind")) return `rots ${shareWords(t.manners.rot)} your Block first`;
  return null;
}

