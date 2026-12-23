// Only Skating's terms (the YARD kit's design 2.1; packages/wiki/src/registry.ts), from the scaffold's
// (yard/harness/scaffold/wiki/terms.ts): the one registry the client's popouts and the wiki's glossary, pages, ask box
// and checks read (T7 r5, unit words; LN496, LN606; ask T4-game-terms). The client hands it to the shell as
// `words.terms` (client/index.tsx), so a rule word in any sentence the shell draws opens its popout on a hover and its
// page on a click, and a thing on the page with no sentence (a kind on the bar, Grip, a feat, a god's mark, a debt's
// crack, a Bailiff's sign) anchors its term by id (client/shape.tsx `TERM`; test/terms.test.tsx holds both ways).
//
// - A term's `page` is the game's own rules, word for word: the module rules it rests on (core `rulesOf`), or the
//   sentence of one that is about it. The page keeps no rule of its own (B5.29-page-says).
// - A term's `short` is the popout: what the thing is for, in a line or two, as a small tutorial would say it (LN606).
//   Each kind says what it does for her: spin the damage (LN604), grind the Block (LN607), Hands the Grip that keeps her
//   on the board (LN609), flip the decay it saves (LN610).
// - Every figure is read from the pack (its tuning, its rules, the feats' own function), never typed (`wiki.term-figures`).
// - A card says what it does in the rule's words and leaves the explaining here and in the wiki (LN495).
// - The game's own words to the player stay plain (docs/yard/harness/WORDS.md rule 9; the voice page's list).
//
// The questions a player asks, the words a player brings and the pages that are no term's are questions.ts's.
//
// This file is read in Node too (the wiki's checks load it by its place, packages/wiki/src/load-terms.ts), so it imports
// no .tsx: the ids the client anchors by are written here as plain strings, and the client's test holds them to `TERM`.

import type { CardDef, EnemyDef, Game, MechRule, RelicDef } from "../../../packages/core/src/index.ts";
import { capitalize, goldRange, modulesOf, rulesOf, wordsOf } from "../../../packages/core/src/index.ts";
import { termsOf } from "../../../packages/wiki/src/game-terms.ts";
import type { GameTerm, GameTerms, TermKind } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import type { RoleOf, RoleReading } from "../../../packages/wiki/src/roles.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { gods, story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import type { PartKey } from "../content/keys.ts";
import { STASH } from "../content/map.ts";
import { PART_ROWS, partKey } from "../mechanics/line/parts.ts";
import { blessingsOf } from "../mechanics/debt/blessings.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { Feat } from "../mechanics/feats.ts";
import { featsOf, featsOn } from "../mechanics/feats.ts";
import { spinTimes } from "../mechanics/line/bar.ts";
import { cardFxOf, cardLineOf } from "../mechanics/line/data.ts";
import { COUNTS, touches } from "../mechanics/line/effects.ts";
import { stepsSaid } from "../mechanics/line/stale.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { GOD_TRICK_NAME, KIND_WORD, STYLE, numberWord } from "../mechanics/line/words.ts";
import type { BarRead, Kind } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { ASKS, PAGES, QUESTIONS } from "./questions.ts";

/** The game's id. */
const GAME = "only-skating";

// ---- the ids ---------------------------------------------------------------------------------------------------------------

/** The ids a part of the client anchors a term by (client/shape.tsx `TERM` names the same strings). */
export const IDS = {
  kind: { spin: "spin", grind: "grind", flip: "flip", hands: "hands" } as const satisfies Readonly<Record<Kind, string>>,
  godTrick: { spin: "seven-twenty", grind: "last-rail", flip: "four-under", hands: "dead-hang" } as const satisfies Readonly<Record<Kind, string>>,
  god: { spin: "the-carver", grind: "the-scab", flip: "the-kick", hands: "the-catch" } as const satisfies Readonly<Record<Kind, string>>,
  feat: { ultimate: "ultimate", hatTrick: "hat-trick", fourByFour: "four-by-four", groove: "emperors-own-groove" } as const satisfies Readonly<Record<Feat, string>>,
  eightByFour: "eight-by-four",
} as const;

/** Each kind's god trick in the line's names (line/words.ts `GOD_TRICK_NAME`). */
const GOD_TRICK_OF: Readonly<Record<Kind, string>> = { spin: GOD_TRICK_NAME.seven20, grind: GOD_TRICK_NAME.lastRail, flip: GOD_TRICK_NAME.fourUnder, hands: GOD_TRICK_NAME.deadHang };
/** Each riding god trick's rule (line/words.ts `godTrickRules`); spin's is a landing, the 720, under the spin rule. */
const GOD_TRICK_RULE: Readonly<Record<Exclude<Kind, "spin">, string>> = { grind: "line.last-rail", flip: "line.four-under", hands: "line.dead-hang" };

// ---- reading the pack ----------------------------------------------------------------------------------------------------

/** A bible string by its path (the feats' names, the Last Park's control), or `fallback` where the bible has none. */
const bibleWord = (path: string, fallback: string): string => story.strings?.find((s) => s.path === path)?.text ?? fallback;

/** A multiplier as the line's words write it: "×1.25", "×4". */
const times = (x: number): string => `×${Number(x.toFixed(2))}`;

/** A text's sentences. */
const sentencesOf = (text: string): string[] => text.split(/(?<=[.!?”])\s+/).filter((s) => s.trim() !== "");

/** "a, b and c". */
const list = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** A small number as the shorts say it at a sentence's start ("Four"). */
const Count = (n: number): string => capitalize(numberWord(n));

/** The game's module rules by id, as its tuning plays them. */
function rulesById(g: Game): ReadonlyMap<string, string> {
  return new Map(modulesOf(g).flatMap((m) => rulesOf(g, m).map((r: MechRule) => [r.id, r.text] as const)));
}

/** The fewest symbols of a shape that make `feat` in `act`, by the feats' own function (feats.ts `featsOn`). */
function fewest(feat: Feat, act: number, bar: (n: number) => BarRead): number {
  for (let n = 1; n <= 16; n++) if (featsOn(bar(n), act).some((f) => f.feat === feat)) return n;
  throw new Error(`terms.ts: no bar of up to 16 makes the feat ${feat} in Act ${act}`);
}

const kindsOf = (n: number, each: number): BarRead => ({ spin: 0, grind: 0, hands: 0, flip: 0, ...Object.fromEntries(KINDS.slice(0, n).map((k) => [k, each])) }) as BarRead;
const fourBy = (lead: number): BarRead => ({ spin: lead, grind: 1, hands: 1, flip: 1 });
const everyKind = (n: number): BarRead => ({ spin: n, grind: n, hands: n, flip: n });

/** The acts a run is played in, as the feats' function knows them (Act 4 is the Last Park). */
const ACTS = [1, 2, 3, 4] as const;

/** "Act 1", "Acts 3 and 4": the acts in which a feat is asked. */
function actsWords(acts: readonly number[]): string {
  return acts.length === 1 ? `Act ${acts[0]}` : `Acts ${list(acts.map(String))}`;
}

/** What each feat is, as the feats' function makes it: the shape's figures, its acts and its name on the screen (the owner's, LN611). */
export function featShapes() {
  const actsOfFeat = (f: Feat): number[] => ACTS.filter((a) => featsOf(a).includes(f));
  const first = (f: Feat): number => actsOfFeat(f)[0] ?? 1;
  const ultimate = fewest("ultimate", first("ultimate"), (n) => kindsOf(1, n));
  const hatTrick = fewest("hatTrick", first("hatTrick"), (n) => kindsOf(n, 1));
  const fourByFour = fewest("fourByFour", first("fourByFour"), fourBy);
  const groove = fewest("groove", first("groove"), everyKind);
  return {
    ultimate: { of: ultimate, acts: actsOfFeat("ultimate"), name: bibleWord("feat/four-of-a-kind", "Ultimate") },
    hatTrick: { kinds: hatTrick, acts: actsOfFeat("hatTrick"), name: bibleWord("feat/three-kinds", "Hat Trick") },
    fourByFour: { of: fourByFour, others: KINDS.length - 1, acts: actsOfFeat("fourByFour"), name: bibleWord("feat/four-then-each", "4x4") },
    groove: { of: groove, acts: actsOfFeat("groove"), name: bibleWord("feat/four-of-each", "Emperor's Own Groove") },
    // 2026-12-19, LN621: the 8x4 is the Emperor's Own twice in one line.
    eightByFour: { grooves: 2, of: groove * 2, name: bibleWord("feat/eight-of-each", "8x4") },
  } as const;
}

// ---- makers and readers ----------------------------------------------------------------------------------------------------

const makes = (term: string): RoleOf => ({ term, role: "makes", on: "you", way: "adds" });
const reads = (term: string): RoleOf => ({ term, role: "reads" });

/** A card's roles at a tier, from its line data and its face: what it puts on the bar, what its reader counts, what its acts do. */
function cardRoles(def: CardDef, tier: number, g: Game): RoleOf[] {
  if (def.type === "junk") return [];
  const face = tier > 0 ? def.upgraded : def.base;
  const out: RoleOf[] = [];
  for (const k of face.keywords) if (k === "exhaust" || k === "pocket") out.push(makes(k));
  const ops = face.effect as readonly { readonly op: string; readonly id?: string; readonly ev?: string }[];
  for (const op of ops) {
    if (op.op === "gainEnergy") out.push(makes("energy"));
    if (op.op === "scry") out.push(makes("scry"));
    if (op.op === "mech" && op.id === "debt" && op.ev === "call") out.push(makes("bailiff"));
  }
  const at = tier > 0 ? 1 : 0;
  if (def.type === "habit") out.push(makes("style"));
  const does = touches(cardFxOf(def)?.fx[at] ?? []);
  out.push(...does.makes.map(makes), ...does.reads.map(reads));
  const line = cardLineOf(g, def);
  if (line === null) return out;
  const symbols = line.symbols[at];
  const kinds = KINDS.filter((k) => (symbols[k] ?? 0) > 0);
  if (kinds.length > 0) out.push(makes("trick"), makes("bar"));
  for (const k of kinds) out.push(makes(k));
  if (kinds.includes("hands")) out.push(makes("grip"));
  if (line.points[at] > 0 || line.reader?.pays === "points") out.push(makes("line"));
  if (line.reader !== undefined) {
    for (const t of COUNTS[line.reader.count].terms) out.push(reads(t));
    if (line.reader.pays === "block") out.push(makes("block"));
  }
  for (const act of line.acts ?? []) {
    if (act === "windUp") out.push(makes("spin"));
    if (act === "scabOver") out.push(reads("block"));
    if (act === "deathGrip") out.push(reads("wipe-out"));
  }
  return out;
}

/** What a board part does to the terms: its row's (line/parts.ts), and what its clauses touch. */
function partRoles(key: PartKey | null): RoleOf[] {
  if (key === null) return [];
  const row = PART_ROWS[key];
  const fx = touches(row.fx ?? []);
  return [...[...(row.makes ?? []), ...fx.makes].map(makes), ...[...(row.reads ?? []), ...fx.reads].map(reads)];
}

/** A foe's words to the line (types.ts `LineFoeEv`, `HitFlag`), as the terms they touch: a mark it gives her, a count it reads. */
const FOE_EV_ROLES: Readonly<Record<string, readonly RoleOf[]>> = {
  "line:polish": [reads("ride"), reads("trick")],
  "line:rope": [{ term: "roped", role: "makes", on: "you", way: "puts" }, reads("grind")],
  "line:grab": [{ term: "grabbed", role: "makes", on: "you", way: "puts" }, reads("ride")],
  "line:whistle": [{ term: "whistled", role: "makes", on: "you", way: "puts" }, reads("ride")],
  "line:net": [reads("grip"), reads("ride")],
  "line:fee": [reads("ride")],
  "line:sand": [{ term: "sand", role: "makes", on: "you", way: "adds" }, reads("land")],
  "line:eat": [reads("spot")],
  "line:collect": [reads("block")],
  "line:seize": [reads("trick")],
  "line:penance": [reads("trick")],
  "line:mark": [{ term: "marked", role: "makes", on: "you", way: "puts" }, reads("land")],
  "line:heckle": [{ term: "heckled", role: "makes", on: "you", way: "puts" }, reads("trick")],
  "line:lift": [{ term: "shorthanded", role: "makes", on: "you", way: "puts" }],
  "line:frame": [{ term: "framed", role: "makes", on: "you", way: "puts" }, reads("ride"), reads("land")],
  "line:aim": [reads("land")],
  "debt:sign": [makes("bailiff")],
  "flag:cue": [reads("ride")],
  "flag:lantern": [reads("blessing")],
  "flag:oath": [reads("debt")],
  "flag:due-spin": [reads("debt")],
  "flag:due-grind": [reads("debt"), reads("block")],
  "flag:due-hands": [reads("debt"), reads("grip")],
  "flag:due-flip": [reads("debt"), reads("flip"), reads("decay")],
};

/** A foe's roles, from its moves' operations and hit words. */
function foeRoles(def: EnemyDef): RoleOf[] {
  const out: RoleOf[] = [];
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (typeof v !== "object" || v === null) return;
    const o = v as Readonly<Record<string, unknown>>;
    if (o["op"] === "mech") out.push(...(FOE_EV_ROLES[`${String(o["id"])}:${String(o["ev"])}`] ?? []));
    if (Array.isArray(o["flags"])) for (const f of o["flags"]) out.push(...(FOE_EV_ROLES[`flag:${String(f)}`] ?? []));
    for (const x of Object.values(o)) walk(x);
  };
  walk(def.pattern);
  return out;
}

/** How this game reads its own ops for makers and readers: core's Block op makes Block; the line's data and ops the rest. */
export const reading: RoleReading = {
  block: "block",
  card: cardRoles,
  trophy: (def: RelicDef) => partRoles(partKey(def.id)),
  foe: foeRoles,
};

// ---- the terms ------------------------------------------------------------------------------------------------------------

/** One term before its makers and readers are read: its page is its rules' words unless it gives its own lines. */
type Draft = { readonly id: string; readonly name: string; readonly kind: TermKind; readonly forms?: readonly string[]; readonly short: string; readonly rules: readonly string[]; readonly page?: readonly string[]; readonly glyph?: string };

/** The terms at a game's tuning: what `terms` is at the pack's, and what a test reads at another. */
export function termsFor(g: Game): GameTerms {
  const rules = rulesById(g);
  const has = (id: string): boolean => rules.has(id);
  const only = (...ids: string[]): string[] => ids.filter(has);
  /** The sentences of a rule that say `word`, or the whole rule where none does. */
  const about = (id: string, word: string): string[] => {
    const text = rules.get(id);
    if (text === undefined) return [];
    const hit = sentencesOf(text).filter((s) => s.includes(word));
    return hit.length === 0 ? [text] : hit;
  };
  /** A rule's text after its own "Name: " opening, as a sentence. */
  const after = (id: string, name: string): string | null => {
    const text = rules.get(id);
    if (text === undefined) return null;
    const said = text.startsWith(`${name}: `) ? text.slice(name.length + 2) : text;
    return capitalize(said);
  };

  const t = lineTuning(g);
  const d = debtTuning(g);
  const at720 = spinTimes(t, t.seven20, false);
  const f = featShapes();
  const w = wordsOf(g);
  const exhaust = w.exhaust ?? "Exhaust";
  const blessingsByGod = (k: Kind): string[] => blessingsOf(d).filter((b) => b.god === k).map((b) => b.name);
  const godName = (k: Kind): string => capitalize(gods[k].name);
  const doubling = t.closing.times === 2 ? "doubling each turn" : `times ${Number(t.closing.times.toFixed(2))} each turn`;

  const kindTerm = (k: Kind, short: string, ids: readonly string[]): Draft => ({
    id: IDS.kind[k],
    name: capitalize(KIND_WORD[k].one),
    kind: "symbol",
    // The kind of a hand trick is Hands by name ("a Hands spot").
    forms: [KIND_WORD[k].one, KIND_WORD[k].many, ...(k === "hands" ? ["Hands"] : [])],
    short,
    rules: only(...ids),
    glyph: k,
  });

  const godTricks: Draft[] = (["grind", "flip", "hands"] as const).map((k) => {
    const name = GOD_TRICK_OF[k];
    const rule = GOD_TRICK_RULE[k];
    const said = after(rule, name);
    return {
      id: IDS.godTrick[k],
      name,
      kind: "term",
      // What Dead Hang holds is the line's count "hanging" (line.dead-hang: "All that is hanging lands on you").
      forms: k === "hands" ? [name, "hanging"] : [name],
      // The popout says the rule's first two sentences (Dead Hang's runs to four); the page says it whole.
      short: said === null ? `${capitalize(KIND_WORD[k].one)}'s god trick.` : sentencesOf(said).slice(0, 2).join(" "),
      rules: only("line.lead", rule),
    };
  });

  const godTerms: Draft[] = KINDS.map((k) => {
    const name = godName(k);
    const bare = gods[k].name.replace(/^the /i, "");
    const blessings = blessingsByGod(k);
    // Its page: what it is, with its blessings, and its Bailiff's manner after the sentence that says whose hits these are.
    const named = only("debt.manners").flatMap((id) => sentencesOf(rules.get(id)!).filter((s, i) => i === 0 || new RegExp(`\\b${bare}\\b`).test(s)));
    const short = `${capitalize(gods[k].is)}. ${capitalize(KIND_WORD[k].many)} are ${gods[k].name}'s${blessings.length > 0 ? `, and so are the blessings ${list(blessings)}` : ""}.`;
    return { id: IDS.god[k], name, kind: "term", forms: [gods[k].name], short, rules: only("debt.blessings", "debt.manners"), page: [short, `At an offer you see ${gods[k].shape}. Take its gift and it shows on you: ${gods[k].change}.`.replace(/\bher\b/g, "your").replace(/\bshe\b/g, "you"), named.join(" ")], glyph: `god-${k}` };
  });

  /** The feats each act asks, act by act as the feats' function has them, said with their names ("an Ultimate or a Hat Trick in Act 1"). */
  const featsByAct = (): string => {
    const named: Readonly<Record<Feat, string>> = { ultimate: `an ${f.ultimate.name}`, hatTrick: `a ${f.hatTrick.name}`, fourByFour: `a ${f.fourByFour.name}`, groove: `the ${f.groove.name}` };
    const groups: { readonly feats: string; acts: number[] }[] = [];
    for (const a of ACTS) {
      const feats = featsOf(a).map((x) => named[x]).join(" or ");
      const last = groups.at(-1);
      if (last !== undefined && last.feats === feats) last.acts.push(a);
      else groups.push({ feats, acts: [a] });
    }
    return list(groups.map((g) => `${g.feats} in ${actsWords(g.acts)}`));
  };

  /** Spin's god trick is a landing, the 720; the other kinds' are what a ride gets when that kind leads the bar (line/words.ts `godTrickRules`; fork god-tricks closed on `lead` at T5 r7). */
  const riding = (["grind", "hands", "flip"] as const).filter((k) => has(GOD_TRICK_RULE[k]));
  const ridingWords = riding.length === 0 ? "" : ` A ride gets ${list(riding.map((k) => GOD_TRICK_OF[k])).replace(/ and /, " or ")} when ${list(riding.map((k) => KIND_WORD[k].many)).replace(/ and /, " or ")} lead the bar.`;

  /** A mark of the line's rules (`line.marks`): all it says after the mark's own name, up to the next mark. */
  const mark = (id: string, name: string): Draft => {
    const all = sentencesOf(rules.get("line.marks") ?? "");
    const from = all.findIndex((s) => s.startsWith(`${name}: `));
    const to = all.findIndex((s, i) => i > from && /^[A-Z][a-z]+(: | takes )/.test(s));
    const own = from < 0 ? [] : all.slice(from, to < 0 ? undefined : to);
    const said = own.map((s, i) => (i === 0 ? capitalize(s.slice(name.length + 2)) : s));
    return { id, name, kind: "term", forms: [name], short: said.slice(0, 2).join(" "), rules: only("line.marks"), page: said, glyph: id };
  };

  // What the map's stops hold, read from the run's own numbers (content/index.ts `economy`, content/map.ts `STASH`).
  const eco = g.content.economy;
  const coinOf = (tier: "normal" | "elite" | "boss"): string => {
    const { lo, hi } = goldRange(eco, tier);
    return `${lo} to ${hi}`;
  };
  const stashThing = (x: (typeof STASH.of)[number]): string => {
    if (x.gives === "gold") return `${x.n} coin`;
    if (x.gives !== "deck") return "a rare card";
    const cards = x.n === 1 ? "a card" : `${numberWord(x.n)} cards`;
    return x.does === "remove" ? `${cards} out of your deck` : x.does === "upgrade" ? `${cards} fixed` : `a copy of ${x.n === 1 ? "a card you have" : `${cards} you have`}`;
  };

  const drafts: Draft[] = [
    // The kinds of trick: what each is for (LN606, LN604, LN607, LN609, LN610).
    kindTerm("spin", `Spin is the best kind for big damage: every spin on the bar multiplies your landing. ${Count(t.seven20)} spins is a 720, ${times(at720)}.`, ["line.spin", "line.ultimate", "line.spot-spin"]),
    kindTerm("grind", "Grind is for Block. Most grind tricks gain Block, and some cards and parts give more for each grind on the bar.", ["line.last-rail", "line.spot-grind"]),
    kindTerm("hands", "Hand tricks keep you on the board while you ride: each one you put on the bar gives a Grip, and a Grip saves you from a wipe-out.", ["line.grip", "line.wipe-out", "line.dead-hang", "line.spot-hands"]),
    kindTerm("flip", "Flip protects your line: when the bar decays after a ride, each flip saves a symbol.", ["line.decay", "line.four-under", "line.spot-flip"]),
    {
      id: "trick",
      name: "Trick",
      kind: "term",
      forms: ["trick", "tricks"],
      short: "A card that puts a symbol on the bar: a spin, a grind, a hand trick or a flip. An Ollie puts none: it is a plain card, and no trick.",
      rules: only("line.trick"),
    },
    { id: "bar", name: "Bar", kind: "term", forms: ["bar"], short: "Where your tricks put their symbols: spins, grinds, hand tricks and flips. It empties when you land.", rules: only("line.trick", "line.decay", "line.landing") },
    { id: "line", name: "Line", kind: "term", forms: ["line"], short: "Your tricks add their points to your line, and the multiplier works on them. A plain card adds damage on top. It hits nothing until you land it.", rules: only("line.trick", "line.end", "line.end-of-fight"), glyph: "line" },
    { id: "land", name: "Land", kind: "term", forms: ["land", "lands", "landing", "landings", "landed"], short: "Landing ends your turn: the whole line hits the foe you pick, multiplied by spin. Then the line and the bar are empty.", rules: only("line.landing", "line.end", "line.spin", "line.words"), glyph: "land" },
    { id: "style", name: STYLE, kind: "keyword", forms: [STYLE, `${STYLE}s`], short: "It stays in play until the fight ends.", rules: only("line.style") },
    {
      id: "ride",
      name: "Ride on",
      kind: "term",
      forms: ["ride on", "ride", "rides", "riding", "rode"],
      // LN501: riding on never loses the line; she keeps every trick and takes the damage.
      short: "Riding on ends your turn with the line kept up: you keep every trick and take their hits, which grow each turn you ride. Then the bar decays.",
      rules: only("line.end", "line.closing", "line.decay", "line.grip"),
      glyph: "ride",
    },
    {
      id: "decay",
      name: "Decay",
      kind: "term",
      forms: ["decay", "decays"],
      short: "After a turn you ride, the bar loses one symbol of each kind it holds. Flips save symbols from it, and points never decay.",
      rules: only("line.decay", "line.four-under", "line.spot-flip"),
      glyph: "decay",
    },
    {
      id: "closing-in",
      name: "Closing-in hit",
      kind: "term",
      forms: ["closing-in hit", "closing-in", "closing in", "close in"],
      short: `Every turn you end without landing, they close in with one more hit: ${t.closing.first} at first, ${doubling}. A landing sets it back, until turn ${t.closing.enough} of the fight.`,
      rules: only("line.closing", "line.dead-hang", "line.spot-hands"),
      glyph: "closing",
    },
    {
      id: "grip",
      name: "Grip",
      kind: "term",
      forms: ["Grip"],
      short: "Grip keeps you on the board: when their hits take your health on a ride, one Grip is spent and you don't wipe out.",
      rules: only("line.grip", "line.wipe-out", "line.spot-hands"),
      glyph: "grip",
    },
    {
      id: "wipe-out",
      name: "Wipe-out",
      kind: "term",
      forms: ["wipe-out", "wipe out", "wipes out", "wiped out", "wiping out"],
      short: `Hit on a ride with no Grip to spend, you wipe out: ${t.wipeOut.hp} more health, and ${numberWord(t.wipeOut.energy)} energy less next turn. You keep the line.`,
      rules: only("line.wipe-out", "line.grip"),
      glyph: "wipeout",
    },
    {
      id: "god-trick",
      name: "God trick",
      kind: "term",
      forms: ["god trick", "god tricks"],
      short: `Each kind's own top trick: spin's is the ${GOD_TRICK_NAME.seven20}, as you land.${ridingWords}`,
      rules: only("line.spin", "line.lead", "line.last-rail", "line.dead-hang", "line.four-under"),
    },
    {
      id: IDS.godTrick.spin,
      name: GOD_TRICK_NAME.seven20,
      kind: "term",
      forms: [GOD_TRICK_NAME.seven20, `${GOD_TRICK_NAME.seven20}s`],
      short: `${Count(t.seven20)} spins on the bar as you land: spin's Ultimate, and the landing hits ${times(at720)}.`,
      rules: only("line.spin", "line.ultimate", "line.spot-spin"),
    },
    ...godTricks,
    {
      id: "spot",
      name: "Spot",
      kind: "term",
      forms: ["spot", "spots"],
      short: "Where a fight is skated. Some have a trick of their own, on the board over the stage; the others favour the kinds whose symbols they show, and each gets its bonus there.",
      rules: only("line.spot", "line.spot-spin", "line.spot-grind", "line.spot-hands", "line.spot-flip", "line.ultimate-bonus"),
    },
    mark("grabbed", "Grabbed"),
    mark("roped", "Roped"),
    mark("whistled", "Whistled"),
    mark("marked", "Marked"),
    mark("heckled", "Heckled"),
    mark("shorthanded", "Shorthanded"),
    mark("framed", "Framed"),
    { id: "stale", name: "Stale", kind: "term", forms: ["stale"], short: `The same card again in one line counts ${stepsSaid(t)}. The cards it draws and the energy it gives stay whole.`, rules: only("line.stale"), glyph: "stale" },
    { id: "sand", name: "Sand", kind: "term", forms: ["Sand"], short: about("line.marks", "Sand")[0] ?? "", rules: only("line.marks"), page: about("line.marks", "Sand"), glyph: "sand" },

    // The feats (LN509, LN611, LN615, LN621): what each is, read off the feats' own function, and in which acts it lets a debt go.
    {
      id: IDS.feat.ultimate,
      name: f.ultimate.name,
      kind: "term",
      forms: [f.ultimate.name, `${f.ultimate.name}s`],
      short: `${Count(f.ultimate.of)} of one kind on the bar as you land: spin's is the ${GOD_TRICK_NAME.seven20}. In ${actsWords(f.ultimate.acts)} it lets a debt go.`,
      rules: only("line.ultimate", "line.ultimate-bonus", "debt.feat", "debt.feats"),
      glyph: "ultimate",
    },
    {
      id: IDS.feat.hatTrick,
      name: f.hatTrick.name,
      kind: "term",
      forms: [f.hatTrick.name],
      short: `One each of ${numberWord(f.hatTrick.kinds)} kinds on the bar as you land. In ${actsWords(f.hatTrick.acts)} it lets a debt go.`,
      rules: only("debt.feat", "debt.feats", "debt.seen"),
    },
    {
      id: IDS.feat.fourByFour,
      name: f.fourByFour.name,
      kind: "term",
      forms: [f.fourByFour.name],
      short: `${Count(f.fourByFour.of)} of one kind and one each of the other ${numberWord(f.fourByFour.others)} on the bar as you land. In ${actsWords(f.fourByFour.acts)} it lets a debt go.`,
      rules: only("debt.feat", "debt.feats"),
    },
    {
      id: IDS.feat.groove,
      name: f.groove.name,
      kind: "term",
      forms: [f.groove.name, `${f.groove.name}s`, f.groove.name.replace(/ Groove$/, ""), "Groove", "Grooves"],
      short: `${Count(f.groove.of)} of each kind on the bar as you land. In ${actsWords(f.groove.acts)} it lets a debt go.`,
      rules: only("debt.feat", "debt.feats"),
    },
    {
      id: IDS.eightByFour,
      name: f.eightByFour.name,
      kind: "term",
      forms: [f.eightByFour.name],
      short: `${capitalize(numberWord(f.eightByFour.grooves))} ${f.groove.name}s in one line: ${numberWord(f.eightByFour.of)} of each kind on the bar as you land.`,
      rules: only("debt.feats", "line.velvet"),
    },
    {
      id: "feat",
      name: "Feat",
      kind: "term",
      forms: ["feat", "feats"],
      short: `A feat lets a debt go as you land. The gods ask ${featsByAct()}.`,
      rules: only("debt.feat", "debt.feats", "debt.pay", "debt.seen"),
    },

    // The gods (LN624): each kind's god, its blessings, and what its Bailiff does.
    ...godTerms,
    {
      id: "blessing",
      name: "Blessing",
      kind: "term",
      forms: ["blessing", "blessings"],
      short: `A gift of the dark gods that works at once, and is a debt. You may take ${d.perAct} an act and ${d.perRun} a run.`,
      rules: only("debt.offer", "debt.debt", "debt.blessings"),
    },
    {
      id: "debt",
      name: "Debt",
      kind: "term",
      forms: ["debt", "debts"],
      short: "What a blessing costs: a crack in your board, and its god's Bailiff after you in every fight until you land the feat the gods ask while he stands. Then he's gone, and the blessing is still yours.",
      rules: only("debt.debt", "debt.bailiff", "debt.pay", "debt.feat"),
      glyph: "debt",
    },
    {
      id: "bailiff",
      name: "Bailiff",
      kind: "term",
      forms: ["Bailiff", "Bailiffs"],
      short: "He comes for a debt in every fight until it is paid, his hit doubles each turn he stands, and several take turns. Land the feat the gods ask while he stands and he's gone for good.",
      rules: only("debt.bailiff", "debt.pay", "debt.manners"),
    },
    {
      id: "skate-with-her",
      name: bibleWord("fight/redeem", "Skate with her"),
      kind: "term",
      forms: [bibleWord("fight/redeem", "Skate with her")],
      // T7 r5 p1 (first-timer 19; LN664, the secret ending is rare and asks for one way of playing): the rules list in
      // Act 1 spelled out its whole recipe. The popout says what it does; its page keeps the rule (line.velvet).
      short: "Wins the last fight with no last hit: you skate with Velvet instead. It shows only when you have earned it.",
      rules: only("line.velvet", "debt.offer", "debt.feats"),
    },
    {
      id: "the-crowd",
      name: "The crowd",
      kind: "term",
      forms: ["The crowd", "the crowd"],
      short: "At the Last Park they ask what you came to do. Each trick of the kind you call counts for more than the last.",
      rules: only("line.crowd"),
    },
    { id: "most-health", name: "Most health", kind: "term", forms: ["most health"], short: "The highest your health can go. Healing never takes you past it.", rules: [] },
    { id: "act", name: "Act", kind: "term", forms: ["Act", "Acts"], short: "A part of the run, with its own page of the map, ended by its boss.", rules: [], page: ["A part of the run, with its own page of the map, ended by its boss."] },
    {
      id: "rest",
      name: bibleWord("page/key/rest", "Rest"),
      kind: "term",
      forms: [bibleWord("page/key/rest", "Rest")],
      // T7 r5 p1 (first-timer 18): "the dark gods make their offer there" read as there alone, and their first offer
      // comes at the stash a run starts at (debt.offer). T7 r6 (first-timer 14): that stash comes after the first fight,
      // and the map calls only its X stops a stash, so "where the run starts" read as somewhere never seen.
      short: "A stop on the map where you rest to heal or fix a card. The dark gods make an offer at every Rest, and after the first fight of Acts 1 to 3.",
      rules: only("debt.offer"),
    },

    // The things on the page with a meaning and no rule word of their own (LN496; T7 r5 p1, looker-rules 1 and 9: her
    // health, coin, the piles, a Bailiff's Dues and the map's kinds of stop opened no page on a click). The client
    // anchors each (shape.tsx `TERM`); its page is what the game does with it, nothing it does not.
    { id: "health", name: "Health", kind: "term", forms: ["health"], short: "When a hit gets past your Block it takes health. When it runs out, the run is over.", rules: [] },
    { id: "coin", name: "Coin", kind: "term", forms: ["coin"], short: "Fights pay it, and a shop takes it for cards, parts and taking a card out of your deck. Some hits take it too.", rules: [], page: ["Fights pay it, and a shop takes it for cards, parts and taking a card out of your deck.", "A hit that loots you takes your health and as much coin again. Only what gets past your Block counts."] },
    { id: "draw-pile", name: "Draw pile", kind: "term", forms: ["draw pile"], short: "The cards still to draw this fight. When it runs out, your discard pile is shuffled in.", rules: [], page: ["The cards still to draw this fight.", "When it runs out, your discard pile is shuffled in."] },
    { id: "discard-pile", name: "Discard pile", kind: "term", forms: ["discard pile"], short: "Played cards go here, and your hand at the end of each turn. It is shuffled into the draw pile when that runs out.", rules: [], page: ["Played cards go here, and your hand at the end of each turn.", "It is shuffled into the draw pile when that runs out."] },
    { id: "dues", name: "Dues", kind: "term", forms: ["Dues"], short: "What a Bailiff collects: his hit doubles each turn he stands. Land the feat the gods ask while he stands to pay him off.", rules: only("debt.bailiff", "debt.pay", "debt.manners") },
    { id: "fight", name: bibleWord("page/key/fight", "Fight"), kind: "term", forms: [bibleWord("page/key/fight", "Fight")], short: "A stop on the map with a fight. Win it for coin and a choice of cards.", rules: [], page: ["A stop on the map with a fight.", `It pays ${coinOf("normal")} coin and shows you ${numberWord(eco.offerSize)} cards. Take one, or leave them all.`, "The first fight of a run gives you a choice of board parts too."] },
    { id: "hard-fight", name: bibleWord("page/key/hard-fight", "Hard fight"), kind: "term", forms: [bibleWord("page/key/hard-fight", "Hard fight")], short: "A harder fight, drawn bigger on the map. It pays more coin, a choice of board parts, and a choice of cards.", rules: [], page: ["A harder fight, drawn bigger on the map.", `That is ${coinOf("elite")} coin, one of ${numberWord(eco.eliteRelicOffer)} board parts, and one of ${numberWord(eco.offerSize)} cards if you want it. Rare cards come up more often here.`] },
    { id: "stash", name: bibleWord("page/key/stash", "Stash"), kind: "term", forms: [bibleWord("page/key/stash", "Stash")], short: "A stop on the map with a choice hidden in it: a rare card, coin, or work on your deck.", rules: [], page: [`It shows ${numberWord(STASH.shows)} of these, and you take one: ${list(STASH.of.map(stashThing)).replace(/ and (?=[^,]*$)/, " or ")}.`] },
    { id: "shop", name: bibleWord("page/key/shop", "Shop"), kind: "term", forms: [bibleWord("page/key/shop", "Shop")], short: "A stop on the map where coin buys cards and board parts, or pays to take a card out of your deck.", rules: [], page: ["A stop on the map where coin buys cards and board parts, or pays to take a card out of your deck.", `It has ${numberWord(eco.fence.cards)} cards, one of them at half price and ${numberWord(eco.fence.fixed ?? 0)} fixed already, and ${numberWord(eco.fence.relics)} board parts.`, `Taking a card out costs ${eco.removal.base} coin, and ${eco.removal.step} more each time.`] },
    { id: "boss", name: bibleWord("page/key/boss", "Boss"), kind: "term", forms: [bibleWord("page/key/boss", "Boss")], short: "The last fight of an act. Beat it to go on to the next act.", rules: [], page: ["The last fight of an act. Beat it to go on to the next act.", `It pays ${coinOf("boss")} coin, one of ${numberWord(eco.eliteRelicOffer)} board parts and a choice of rare cards, and you take a card out of your deck.`, "You heal before the next act, too."] },

    // Core's words the cards say (core text/render.ts), in the game's own words to the player.
    { id: "block", name: "Block", kind: "keyword", forms: ["Block"], short: "A hit takes Block before it takes health. Yours falls when your next turn starts.", rules: only("line.last-rail", "line.receiver"), page: ["A hit takes Block before it takes health.", ...only("line.last-rail", "line.receiver").map((id) => rules.get(id)!)] },
    { id: "energy", name: "Energy", kind: "keyword", forms: ["energy"], short: "What a card costs to play. It fills up again as each of your turns starts.", rules: [], page: ["What a card costs to play.", "It fills up again as each of your turns starts."], glyph: "energy" },
    { id: "exhaust", name: exhaust, kind: "keyword", forms: [exhaust], short: "Once played, it is out of your deck until the fight ends.", rules: [], page: ["Once played, it is out of your deck until the fight ends."] },
    { id: "pocket", name: "Pocket", kind: "keyword", forms: ["Pocket"], short: "It stays in your hand when your turn ends.", rules: [], page: ["It stays in your hand when your turn ends, where the rest of your hand is discarded."] },
    { id: "scry", name: "Scry", kind: "keyword", forms: ["Scry", "scry"], short: "See that many cards from the top of your draw pile at once, put them back in the order you like, and discard any of them.", rules: [], page: ["See that many cards from the top of your draw pile at once.", "Put them back in the order you like, and discard any of them."] },
  ];

  const roles = rolesOf(g, reading);
  const terms: GameTerm[] = drafts
    // A rule word whose rule this tuning does not play is no term of it.
    .filter((x) => x.short !== "")
    .map((x) => ({
      id: x.id,
      name: x.name,
      kind: x.kind,
      ...(x.forms === undefined ? {} : { forms: x.forms }),
      short: x.short,
      // The page opens on the popout's words, and nothing under them says one of their sentences again.
      page: [x.short, ...(x.page ?? x.rules.map((id) => rules.get(id)!)).filter((s) => !x.short.includes(s))].filter((s, i, all) => all.indexOf(s) === i),
      rules: x.rules,
      makes: roles.makes(x.id),
      reads: roles.reads(x.id),
      ...(x.glyph === undefined ? {} : { glyph: x.glyph }),
    }));
  // The names a term's word inside is the name's: the things' (cards, parts, foes, fights), the acts' places ("No Man's
  // Land" says no landing) and the blessings, which the debt keeps and core's content does not.
  return { game: GAME, terms, names: [...thingNames(g), ...g.content.acts.map((a) => a.name), ...blessingsOf(d).map((b) => b.name)], questions: QUESTIONS, asks: ASKS, pages: PAGES };
}

/** The game's terms at the pack's tuning, over its status table's rows: the wiki's file and the client say the same words. */
export const terms: GameTerms = termsOf(game, termsFor(game));
