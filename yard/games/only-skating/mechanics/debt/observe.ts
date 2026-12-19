// What a player sees of the debt (unit debt-fight; 3, 11.2, 13.6): the cracks (each debt, its gift and whether its
// Bailiff stands, is told or queued), Winded, the gifts that work; the text game's lines; its events' words (the
// owner's line said once at a let-off, `gods/let-off` in the bible, to the letter: "yeah, consequences are for other
// people."); the count `debts` with its sentence and claims; its rules.

import type { CountDef, EncSim, Json, MechEvent, MechRule, Words } from "../../../../packages/core/src/index.ts";
import { defOf, faceOf } from "../../../../packages/core/src/index.ts";
import { story } from "../../bible/story.ts";
import { LINE_TUNING } from "../line/tuning.ts";
import { giftWorks } from "../state.ts";
import type { DebtState, DebtTuning, Gift, LineTuning } from "../types.ts";
import { DEBT, DEBT_EV, GIFTS } from "../types.ts";
import { GIFT_NAMES, bailiffSize, openDebt, refreshDues } from "./fight.ts";
import { DEBT_TUNING } from "./tuning.ts";

/**
 * 2026-12-13, LN263 and LN264: the owner's line, read from the story's strings (`gods/let-off`), built first exactly as
 * given, to the letter and in his lower case. The gods say it once at each let-off, and no other line of the debt does.
 */
export const OWNER_LINE: string = (() => {
  const line = story.strings?.find((x) => x.path === "gods/let-off")?.text;
  if (line === undefined) throw new Error("debt: the story's strings hold no gods/let-off, the owner's line (LN264)");
  return line;
})();

// ---- the view ------------------------------------------------------------------------------------------------------------

/** Where a debt's Bailiff is: on the board, told (he comes at the next turn's start), queued at a boss (one a turn), or not yet sent for. */
export type BailiffAt = "standing" | "told" | "queued" | null;

/** `observe`'s view: each crack, oldest first, the gifts hers for good, those that work now, Winded, what is coming and its size. */
export type DebtView = {
  readonly owed: readonly { readonly id: number; readonly gift: Gift | null; readonly bailiff: BailiffAt; readonly foe: number | null }[];
  readonly free: readonly Gift[];
  readonly working: readonly Gift[];
  readonly winded: boolean;
  readonly boss: boolean;
  /** Bailiffs told or queued that have not come in, and the next one's size as he would come in now. */
  readonly coming: number;
  readonly next: { readonly hp: number; readonly hit: number } | null;
  readonly letOffNow: number;
  /**
   * The cards in her hand that open a debt, by name, and the size its Bailiff would come in at with what she owes now
   * (T5 r3, looker-screen S3: Ask Them said "you owe one more debt" and nothing of what that debt costs, where the gods'
   * offer priced the same debt); at a boss he comes in at once.
   */
  readonly opens: { readonly cards: readonly string[]; readonly hp: number; readonly hit: number } | null;
};

export function debtObserve(es: EncSim, s: DebtState): Json {
  const at = (id: number): BailiffAt => (s.standing.some((b) => b.debt === id) ? "standing" : s.told.includes(id) ? "told" : s.queued.includes(id) ? "queued" : null);
  const coming = s.told.length + s.queued.length;
  const view: DebtView = {
    owed: s.owed.map((d) => ({ id: d.id, gift: d.gift, bailiff: at(d.id), foe: s.standing.find((b) => b.debt === d.id)?.uid ?? null })),
    free: [...s.free],
    working: GIFTS.filter((g) => giftWorks(es, g)),
    winded: s.winded,
    boss: s.boss,
    coming,
    next: coming === 0 ? null : bailiffSize(es.game, es.run, s.owed.length - 1),
    letOffNow: s.letOffNow,
    opens: opensInHand(es, s),
  };
  return view as unknown as Json;
}

/** The cards of her hand whose face opens a debt (`owe`), each name once, and the Bailiff one more debt would bring. */
function opensInHand(es: EncSim, s: DebtState): DebtView["opens"] {
  const names = new Set<string>();
  for (const h of es.enc.piles.hand) {
    const face = faceOf(es.game, es.run, h.uid);
    if (face?.effect.some((o) => o.op === "mech" && o.id === DEBT && o.ev === "owe") === true) names.add(defOf(es.game, es.run, h.uid).name);
  }
  if (names.size === 0) return null;
  const size = bailiffSize(es.game, es.run, s.owed.length);
  return { cards: [...names], hp: size.hp, hit: size.hit };
}

/** The debts owed as a list: each gift's by name, those with no gift counted ("Luck and 2 with no gift"; T5 r2, looker-screen S13). */
function owedWords(gifts: readonly (Gift | null)[]): string {
  const bare = gifts.filter((g) => g === null).length;
  const named = gifts.flatMap((g) => (g === null ? [] : [GIFT_NAMES[g]]));
  return list([...named, ...(bare === 0 ? [] : [bare === 1 ? "a debt with no gift" : `${bare} with no gift`])]);
}
const list = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

export function debtNarrate(view: Json, _words: Words): readonly string[] {
  const v = view as unknown as DebtView;
  const lines: string[] = [];
  if (v.owed.length > 0) {
    lines.push(`You owe the gods ${v.owed.length === 1 ? "1 debt" : `${v.owed.length} debts`}: ${owedWords(v.owed.map((d) => d.gift))}.`);
    for (const d of v.owed) {
      if (d.bailiff !== "standing") continue;
      lines.push(d.gift === null ? "A Bailiff stands for a debt: while he does, you are Winded." : `${GIFT_NAMES[d.gift]}'s Bailiff stands: ${GIFT_NAMES[d.gift]} does not work while he does, and you are Winded.`);
    }
    const size = v.next === null ? "" : ` (${v.next.hp} health, hits ${v.next.hit})`;
    const told = v.owed.filter((d) => d.bailiff === "told").length;
    const queued = v.owed.filter((d) => d.bailiff === "queued").length;
    if (told > 0) lines.push(`You fell while you owe: ${told === 1 ? `a Bailiff${size} comes in` : `${told} Bailiffs come in, one`} at your next turn's start.`);
    // T5 r3 (looker-screen S9): the cleared room's Bailiffs are the chassis's line ("Clear the room and 8 Bailiffs come
    // in."); this one says only that they come one a turn.
    if (queued > 0) lines.push(v.boss ? `Every debt comes in at this boss: ${queued === 1 ? `a Bailiff${size}` : `${queued} Bailiffs`} still to come, one a turn.` : `A Bailiff${size} comes in at your next turn's start.`);
    if (!v.winded) lines.push("While you owe, a turn of theirs that takes your health leaves you Winded: one card fewer.");
  }
  if (v.winded) lines.push("Winded: you draw one card fewer this turn.");
  const o = v.opens ?? null;
  if (o !== null) lines.push(`${list([...o.cards])} ${o.cards.length === 1 ? "opens" : "each open"} a debt: its Bailiff (${o.hp} health, hits ${o.hit}) ${v.boss ? "comes in at once" : "comes for it at the boss, or after a bail"}.`);
  if (v.free.length > 0) lines.push(`Yours for good: ${list(v.free.map((g) => GIFT_NAMES[g]))}.`);
  return lines;
}

// ---- its events' words -------------------------------------------------------------------------------------------------------

const TELLS: Readonly<Record<string, (n: number) => string>> = {
  [DEBT_EV.owed]: (n) => `You owe the gods one more debt: ${n} in all.`,
  [DEBT_EV.told]: () => "You fell while you owe. A Bailiff is coming for it.",
  [DEBT_EV.bailiff]: () => "A Bailiff comes in for what you owe.",
  // LN264: the owner's line, once, at a let-off, to the letter.
  [DEBT_EV.letOff]: () => `A 720. The dark gods let a debt go: “${OWNER_LINE}”`,
  [DEBT_EV.paid]: () => "The Bailiff is beaten. The debt is paid, and he takes its gift with him.",
  [DEBT_EV.winded]: () => "Winded: one card fewer this turn.",
};

export function debtTell(ev: MechEvent, _words: Words): string | null {
  if (ev.by !== DEBT) return null;
  return TELLS[ev.ev]?.(ev.n) ?? null;
}

// ---- the count the screen keeps (13.6) -----------------------------------------------------------------------------------

export function debtCounts(): readonly CountDef<DebtState>[] {
  return [
    {
      id: "debts",
      name: "cracks",
      on: "fight",
      read: (_es, s) => s.owed.length,
      // As a card or a rule would: a debt opened is a bare one; a debt taken away is the newest, and no Bailiff is sent
      // for it any more (one standing stays on the board, collecting nothing).
      set: (es, s, n) => {
        const want = Math.max(0, Math.round(n));
        while (s.owed.length < want) openDebt(es, s, null, "card");
        while (s.owed.length > want) {
          const gone = s.owed.pop()!;
          s.told = s.told.filter((x) => x !== gone.id);
          s.queued = s.queued.filter((x) => x !== gone.id);
        }
        s.owedAtEnd = s.owedAtEnd && s.owed.length > 0;
        refreshDues(es, s);
      },
      says: "Every crack is a gift working for me and a Bailiff at the boss. Until then, getting hit while I owe costs me a card, and some foes hit harder.",
      claims: {
        raisedBy: ["card", "turn"],
        loweredBy: ["turn"],
        // 13.6's card at the turn's start, and the foes' turn where a party's hits grow with her debts (4.1: the Bailiffs,
        // the Oathless). T5 (counts-explained): play shows a crack's gift at the turn's start (Nerve's Block) and no cost
        // there, so the sentence says the gift and claims no cost at the turn's start.
        does: [
          { move: "hand", when: "turn-start" },
          { move: "guards", when: "turn-start" },
          { move: "costs", when: "foes" },
        ],
      },
      mechanic: "debts",
    },
  ];
}

// ---- its rules ---------------------------------------------------------------------------------------------------------------

const acts = (xs: readonly number[]): string => `${xs.slice(0, -1).join(", ")} or ${xs[xs.length - 1]}`;

/** How much bigger a Bailiff is for each other debt, as a person says it: "half again", "as big again", "twice again". */
export function growsWords(perOwed: number): string {
  const near = (x: number): boolean => Math.abs(perOwed - x) < 1e-9;
  if (near(0.5)) return "half again bigger";
  if (near(1)) return "as big again";
  if (near(2)) return "twice as big again";
  return `${Math.round(perOwed * 100)} per cent bigger`;
}

export function debtRules(t: DebtTuning = DEBT_TUNING, line: LineTuning = LINE_TUNING): readonly MechRule[] {
  const seven20 = line.seven20;
  const half = growsWords(t.bailiff.perOwed);
  const sized = (xs: readonly number[]): number[] => xs.map((x) => Math.round((x * t.bailiff.scale) / 100));
  return [
    {
      id: "debt.gift",
      text:
        t.offer === "unasked"
          ? "At Act 1's stash and at every Rest the dark gods give you a gift, asked or not. A gift works from the moment it is given, and each one is a debt: a crack in your board. Nothing is taken at the gift."
          : "At Act 1's stash and at every Rest the dark gods offer gifts. A gift works from the moment it is taken, and each one is a debt: a crack in your board. Nothing is taken at the gift, and you can always walk on.",
    },
    {
      id: "debt.breath",
      text:
        t.breath === "winded"
          ? "While you owe, a turn of theirs that takes your health leaves you Winded on your next turn: one card fewer. Winded is one status, and it never takes a second card."
          : "While you owe, the Bailiff of your oldest debt comes in at every hard fight.",
    },
    { id: "debt.bail", text: "A bail while you owe brings the Bailiff of your oldest debt not yet collected. He comes in at your next turn's start." },
    {
      id: "debt.boss",
      text: "At an act's boss every debt you owe comes in, one Bailiff a turn from the first turn, and all still to come at once when the room would be cleared. A debt opened in a boss fight brings its Bailiff in at once. No boss is beaten while a Bailiff is owed.",
    },
    {
      id: "debt.bailiff",
      text: `A Bailiff has ${acts(sized(t.bailiff.hp))} health and hits for ${acts(sized(t.bailiff.hit))} in Acts 1, 2 and 3, both ${half} for each other debt you owe as he comes in. While he stands, his gift does not work and you are Winded. Beaten, he takes his gift with him and the debt is paid.`,
    },
    {
      id: "debt.720",
      text: `A landing of ${seven20 * 180} or more while you owe lets your oldest debt go${t.letoffWhen === "standing" ? " if its Bailiff stands" : ""}. Its Bailiff walks off if he stands or fell to that landing, and its gift is yours for good; if he has not come yet, he never does. One 720, one debt.${t.bar === "rise" ? " Each debt let go raises the next one's bar by a half turn." : ""}`,
    },
    { id: "debt.gifts", text: `The gifts: ${GIFTS.map((g) => GIFT_NAMES[g]).join(", ")}. Each is off while its Bailiff stands.` },
  ];
}
