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
import { barLanded } from "../line/bar.ts";
import { bailiffsStanding, lineOf } from "../state.ts";
import type { DebtState, DebtTuning, DebtView, Kind } from "../types.ts";
import { DEBT, DEBT_EV, KINDS, dueFlag, emptyBar } from "../types.ts";
import { awayWords } from "./away.ts";
import { bailiffName, sendOff, yoursHits } from "./bailiff.ts";
import { blessingDef, blessingsOf } from "./blessings.ts";
import { openDebt } from "./fight.ts";
import { moreEach } from "./price.ts";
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

/** What a debt says while its Bailiff is out of the fight she is in. */
export const outWords = (god: Kind): string => `${God(god)}'s Bailiff is out for this fight, so you can't pay him till the next.`;

// ---- the view ------------------------------------------------------------------------------------------------------------

/** The acts the gods' screen has places for: eight a run, two an act (LN612). */
const actsOf = (t: DebtTuning): number => Math.max(1, Math.ceil(t.perRun / Math.max(1, t.perAct)));

/** The Bailiffs on her side as the screen reads them: what each would hit for if she landed the line she holds now. */
function yoursNow(es: EncSim): DebtView["yours"] {
  const line = lineOf(es);
  return yoursHits(es, line === null ? emptyBar() : barLanded(es, line.bar)).map(({ debt, ...b }) => ({ id: debt, ...b }));
}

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
  const standing = new Set(bailiffsStanding(es).map((b) => b.debt));
  const view: DebtView = {
    places,
    owed: s.owed.map((d) => ({ id: d.id, god: d.god, blessing: d.blessing, bailiff: standing.has(d.id) ? "standing" : s.out.includes(d.id) ? "out" : null, asks: askWords(d.god, now, s.seen) })),
    letGo: s.letGo.length,
    yours: yoursNow(es),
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
      if (d.bailiff === "out") lines.push(outWords(d.god));
    }
  }
  const held = v.places.flatMap((p) => (p.blessing === null ? [] : [p.blessing]));
  if (held.length > 0) lines.push(`Your blessings: ${list(held.map((b) => b.name))}.`);
  if (v.yours.length > 0) lines.push(`On your side: ${list(v.yours.map((b) => `${bailiffName(b.god)}, who hits for ${b.hits} when you land`))}.`);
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
  [DEBT_EV.helps]: () => "A Bailiff hits for you.",
  [DEBT_EV.turned]: () => "His Bailiff fights for you now.",
  [DEBT_EV.seen]: () => `The gods: “${said("seen") ?? "we've seen that."}”`,
  [DEBT_EV.away]: (n) => (KINDS[n] === undefined ? null : awayWords(KINDS[n])),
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
      text: `After the first fight of Acts 1 to 3 and at every Rest the dark gods show you ${t.shown} blessings you don't hold. Take any of them, up to ${t.perAct} an act and ${t.perRun} a run, or walk on. Moving on turns them down too.`,
    },
    { id: "debt.debt", text: "A blessing works from the moment you take it, and it's yours for good. It is a debt to its god too, a crack in your board." },
    {
      id: "debt.bailiff",
      text: `Until you pay a debt, its god's Bailiff is after you in every fight. Owe more than one and up to ${each(t.bailiff.door)} of them stand there as a fight starts in Acts 1 to 4, oldest debt first. One more walks in each turn. On a fight's first turn he only shows you his hit. In Acts 1 to 4 he has ${each(t.bailiff.hp)} health and hits for ${each(t.bailiff.hit)}, and ${moreEach(t)} for each blessing you held when you took his. His hit doubles each turn he stands. Knock him out and he's gone for that fight.`,
    },
    {
      id: "debt.pay",
      text: `Land his feat while he stands and the debt is paid. From then on he fights for you, in every fight: each time you land he hits too, for ${each(t.yours.per)} in Acts 1 to 4 for each trick of his god's kind you've landed in that fight.`,
    },
    {
      id: "debt.manners",
      text: `Each god's Bailiff has his own way of hitting. The Carver's hits ${timesWords(t.manners.cut)}. The Scab's first rots ${shareWords(t.manners.rot)} your Block. If the Kick's gets through, your flips save nothing that turn. If the Catch's gets through, it takes ${t.manners.grip} Grip.`,
    },
    { id: "debt.feat", text: `Land the feat the gods ask and a debt goes. They say: “${OWNER_LINE}”` },
    // T5 r7 finding 6 (ask T7-feat-rule): the feat each act asks, with its counts, as feats.ts `featsOf` makes it. The
    // counter says how many more a debt needs; how many debts one line lets go is left for play to show (LN615).
    {
      id: "debt.feats",
      text: `The feat each act asks. Act 1: an Ultimate, four of one kind, or a Hat Trick, one each of three kinds. Act 2: the 4x4, four of one kind and one each of the other three. Acts 3 and 4: the Emperor's Own Groove, four of each. A god takes only a feat his kind is in: his Ultimate, a Hat Trick with his kind, a 4x4 that is four of his kind. Every god takes the Groove. At the Last Park, two Grooves in one line is the 8x4. Land it with all eight blessings free and clear, and once Velvet is at 1 you can skate with her.`,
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

