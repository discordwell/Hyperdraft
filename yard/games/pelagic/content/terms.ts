// Pelagic's rule terms (T4 unit fall-words, 2026-12-19; synthesis 13; LN2011, LN2032, LN2039, LN2046, LN2060a): every
// rule word of the fall and the ink as the YARD kit reads it, in the GameTerms shape (packages/wiki/src/registry.ts).
// The kit finds a game's terms at `yard/games/pelagic/wiki/terms.ts` alone (LN2046), a path of the words lane; ask
// `T4-terms` makes that file re-export `terms` and `reading` from here.
//
// - Each term is a row of section 13, its `short` the popout's one sentence, its `page` one rule a sentence with the
//   subject named again (LN2046), its `rules` the rule ids (the fall's `fall.*`, every rule of the ink's) it rests on.
// - Every figure is read from the tuning the pack plays (`fallTuning`, `inkTuning`), never typed, and the rules it rests
//   on say it too (`wiki.term-figures`).
// - `makes` and `reads` come from the pack's data through `reading`, the fall's reading of its own data (a card's
//   `mech.fall` at each tier, a keepsake's rule, a foe's `mech.fall` and its intents' operations), never from words.
// - A word that is both an intent and an order has a row for each; the intent comes first, so a capitalised "Strike",
//   "Wait" or "Eat" is the intent's and a lower-case one the order's: no card or rule opens a sentence with the order.
//   "free" is the term for an untapped follower set to guard nothing, so no rule says "free" for anything else (LN450).
//
// The pack (content/index.ts) must not import this file: it reads the pack.

import type { Game, Op } from "../../../packages/core/src/index.ts";
import { modulesOf, opsIn, rulesOf } from "../../../packages/core/src/index.ts";
import type { GameTerm, GameTerms, Ref, TermKind } from "../../../packages/wiki/src/registry.ts";
import type { RoleOf, RoleReading } from "../../../packages/wiki/src/roles.ts";
import { makerLines, rolesOf } from "../../../packages/wiki/src/roles.ts";
import { cardOf, faceAt, foeOf, keepsakeOf } from "../mechanics/fall/data.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { grownWords, mostSaid, numberWord, sourcesDealt, turnOneHand } from "../mechanics/fall/words.ts";
import { cutFor } from "../mechanics/ink/bill.ts";
import { billTakesOne } from "../mechanics/ink/fight.ts";
import { risingSaid } from "../mechanics/ink/observe.ts";
import { inkTuning } from "../mechanics/ink/tuning.ts";
import type { Clause, FallAmount, FallCount, FallFace, FallTuning, KeepsakeRule, Keyword, Static, Trigger } from "../mechanics/types.ts";
import { FALL, INK } from "../mechanics/types.ts";
import { STATUS } from "./keys.ts";
import { game } from "./index.ts";

/** The game's id. */
const GAME = "pelagic";

// ---- the term ids the reading names ------------------------------------------------------------------------------------

/** Every term's id, so the reading and the rows name one list. A status's term has its status's id. */
export const TERM = {
  fall: "the-fall",
  eat: "eat",
  strike: "strike",
  guard: "guard",
  tendOrder: "tend-order",
  wait: "wait",
  strikeIntent: "strike-intent",
  waitIntent: "wait-intent",
  eatIntent: "eat-intent",
  call: "call",
  grow: "grow",
  beckon: "beckon",
  gape: "gape",
  twice: "twice",
  atGlow: "at-glow",
  dark: "dark",
  grown: STATUS.grown,
  gulp: "gulp",
  survive: "survive",
  rich: "rich",
  tend: "tend",
  vent: "vent",
  shoal: "shoal",
  through: "through",
  shell: "shell",
  stings: "stings",
  dazzled: STATUS.dazzled,
  grabbed: STATUS.grabbed,
  glowing: "glowing",
  away: STATUS.away,
  new: "new",
  tapped: "tapped",
  body: "power-and-toughness",
  ink: "ink",
  inked: STATUS.inked,
  bill: "the-bill",
  putDown: "put-down",
  size: "size",
  round: "round",
  follower: "follower",
  trick: "trick",
  source: "source",
  mana: "mana",
  glow: "glow",
  drift: "drift",
  heat: "heat",
  floor: "floor",
  foe: "foe",
  hunter: "hunter",
  kin: "kin",
  join: "join",
  fry: "fry",
  free: "free",
  spent: "spent-pile",
  handLimit: "hand-limit",
  dealtAgain: "dealt-again",
  draw: "the-draw",
  look: "look",
  practised: "practised",
  catch: "catch",
  keepsake: "keepsake",
  cleaners: "the-cleaners",
  cleanOut: "clean-out",
  deeds: "deeds",
  gang: "gang-page",
  button: "button",
  curve: "curve",
  rest: "rest",
  treasure: "treasure",
  unknown: "unknown",
  kit: "kit",
} as const;

// ---- the reading: what makes and reads each term, from the data -------------------------------------------------------

const makes = (term: string, more: Omit<RoleOf, "term" | "role"> = {}): RoleOf => ({ term, role: "makes", ...more });
const reads = (term: string): RoleOf => ({ term, role: "reads" });

/** The term a count a card's number reads is. */
const PER_TERM: Readonly<Record<FallCount, string>> = { inks: TERM.inked, shoal: TERM.shoal, fall: TERM.fall, putDown: TERM.putDown };
const perRoles = (a: FallAmount): RoleOf[] => (typeof a === "number" ? [] : [reads(PER_TERM[a.per])]);

function clauseRoles(c: Clause): RoleOf[] {
  switch (c.do) {
    case "damage":
      return [...perRoles(c.n), ...(c.rich !== undefined && c.rich > 0 ? [makes(TERM.rich), makes(TERM.fall)] : [])];
    case "pump":
      return [...perRoles(c.power), ...perRoles(c.toughness), ...(c.eatsIfLives !== undefined && c.eatsIfLives > 0 ? [makes(TERM.gulp), reads(TERM.fall)] : [])];
    case "fry":
      return [makes(TERM.fry), makes(TERM.shoal)];
    case "daze":
      return [makes(c.status === "dazzled" ? TERM.dazzled : TERM.grabbed, { on: "foes", way: "puts" })];
    case "feed":
    case "sink":
      return [makes(TERM.fall), makes(TERM.putDown)];
    case "eat":
      return [makes(TERM.gulp), reads(TERM.fall)];
    case "double":
      return [reads(TERM.fall), makes(TERM.fall), makes(TERM.putDown)];
    case "vent":
      return [makes(TERM.vent), reads(TERM.fall), ...(c.n === "putDown" ? [reads(TERM.putDown)] : c.n === "all" ? [] : perRoles(c.n))];
    case "glow":
      return [makes(TERM.glowing)];
    case "mana":
      return [makes(TERM.mana)];
    case "away":
      return [makes(TERM.away, { on: "you", way: "puts" })];
    case "returnEaten":
      return [makes(TERM.fall)];
    case "inkLine":
      return [reads(TERM.inked)];
    case "look":
      return [makes(TERM.look)];
    case "draw":
      return [];
  }
}

function keywordRoles(k: Keyword): RoleOf[] {
  switch (k.kw) {
    case "shoal":
      return [makes(TERM.shoal)];
    case "through":
      return [makes(TERM.through)];
    case "gulp":
      return [makes(TERM.gulp), reads(TERM.fall)];
    case "rich":
      return [makes(TERM.rich), makes(TERM.fall)];
    case "tend":
      return [makes(TERM.tend), makes(TERM.fall), makes(TERM.putDown)];
    case "shell":
      return [makes(TERM.shell)];
  }
}

function staticRoles(st: Static): RoleOf[] {
  switch (st.st) {
    case "shoalStrikers":
      return [reads(TERM.shoal)];
    case "gulpBites":
      return [reads(TERM.gulp)];
    case "ready":
      return [reads(TERM.new)];
    case "ventFirst":
      return [];
  }
}

const triggerRoles = (tr: Trigger): RoleOf[] => [...(tr.when === "survives" ? [makes(TERM.survive)] : []), ...(tr.when === "shoalStrike" || (tr.when === "strikes" && tr.strikesWith !== undefined) ? [reads(TERM.shoal)] : []), ...tr.does.flatMap(clauseRoles)];

const faceRoles = (face: FallFace): RoleOf[] => [
  // Playing a card with a Glow cost makes the floor glow (cardop.ts `playCard`).
  ...((face.cost.pips.glow ?? 0) > 0 ? [makes(TERM.glowing)] : []),
  ...(face.keywords ?? []).flatMap(keywordRoles),
  ...(face.statics ?? []).flatMap(staticRoles),
  ...(face.triggers ?? []).flatMap(triggerRoles),
  ...(face.does ?? []).flatMap(clauseRoles),
];

function keepsakeRoles(rule: KeepsakeRule): RoleOf[] {
  switch (rule.k) {
    case "firstDeathFeeds":
      return [makes(TERM.rich), makes(TERM.fall)];
    case "combOfLight":
      return [makes(TERM.fall)];
    case "mostHealth":
      return [];
    case "oldShell":
      return [reads(TERM.bill)];
    case "squirt":
      return [reads(TERM.inked)];
    case "firstStrikerThrough":
    case "firstStrikerFight":
      return [makes(TERM.through)];
    case "hollowStone":
      return [makes(TERM.gulp)];
    case "ventMore":
      return [reads(TERM.vent)];
    case "shoalMore":
      return [reads(TERM.shoal)];
    case "blot":
      return [reads(TERM.ink)];
    case "alwaysGlow":
      return [makes(TERM.glowing)];
    // The slice's ten more (content/keepsakes.ts).
    case "tendMore":
      return [makes(TERM.fall), reads(TERM.tend)];
    case "deathsFeed":
      return [makes(TERM.rich), makes(TERM.fall), makes(TERM.putDown)];
    case "twoColours":
      return [makes(TERM.fall), makes(TERM.putDown)];
    case "fryAtStart":
      return [makes(TERM.fry)];
    case "gulpMore":
    case "gulpAny":
      return [reads(TERM.gulp)];
    case "shoalVent":
      return [reads(TERM.shoal), reads(TERM.vent)];
    case "theirDeadMine":
      return [makes(TERM.putDown)];
    case "inkedVent":
      return [reads(TERM.ink), reads(TERM.vent)];
    case "eatMore":
      return [reads(TERM.eat)];
    case "ventKin":
      return [reads(TERM.vent), reads(TERM.kin)];
  }
}

/** A foe's intents, read from its moves' operations: the fall's words to the fall, core's strikes and Calls. */
function opRoles(op: Op): RoleOf[] {
  switch (op.op) {
    case "attack": {
      const flags = op.flags ?? [];
      const flagTerm: Readonly<Record<string, string>> = { through: TERM.through, beckon: TERM.beckon, gape: TERM.gape, atGlow: TERM.atGlow };
      return [makes(TERM.strikeIntent), ...flags.flatMap((f) => (flagTerm[f] === undefined ? [] : [makes(flagTerm[f]!)])), ...(op.times === 2 ? [makes(TERM.twice)] : [])];
    }
    case "summon":
      return [makes(TERM.call)];
    case "mech":
      if (op.id !== FALL) return [];
      if (op.ev === "eat") return [makes(TERM.eatIntent), reads(TERM.fall), makes(TERM.grown, { on: "foes", way: "adds" })];
      if (op.ev === "grow") return [makes(TERM.grow), makes(TERM.grown, { on: "foes", way: "adds" })];
      if (op.ev === "wait") return [makes(TERM.waitIntent)];
      return [];
    default:
      return [];
  }
}

/** The fall's reading of its own data (registry roles.ts `RoleReading`): what each card, keepsake and foe makes and reads. */
export const reading: RoleReading = {
  card(def, tier, g) {
    const fc = cardOf(g, def.id);
    if (fc === null) return [];
    const src = fc.source;
    return [...(src === undefined ? [] : [makes(TERM.source), makes(TERM.mana), ...(src.onLay ?? []).flatMap(clauseRoles)]), ...faceRoles(faceAt(g, fc, tier))];
  },
  trophy(def, g) {
    const k = keepsakeOf(g, def.id);
    return k === null ? [] : keepsakeRoles(FALL in k ? k[FALL] : k[INK]);
  },
  foe(def, g) {
    const f = foeOf(g, def.id);
    if (f === null) return [];
    return [
      ...(f.dark === true ? [makes(TERM.dark)] : []),
      ...(f.stings === true ? [makes(TERM.stings)] : []),
      ...(f.rich !== undefined && f.rich > 0 ? [makes(TERM.rich), makes(TERM.fall)] : []),
      ...def.pattern.actions.flatMap((a) => opsIn(a.effect).flatMap(opRoles)),
    ];
  },
};

// ---- the rows (13) -------------------------------------------------------------------------------------------------------

/** "two cards", "one card". */
const cardsOf = (n: number): string => `${numberWord(n)} ${n === 1 ? "card" : "cards"}`;

const capital = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/** The opening's size as the tuning plays it (F11 `seven` opens on seven). */
const openingOf = (t: FallTuning): number => (t.opening === "seven" ? 7 : t.hand.opening);

/** The draw's popout sentence (F15). */
function drawShort(t: FallTuning): string {
  if (t.draw.form === "sure") return `${capital(cardsOf(t.draw.perTurn))} each turn, and you never start one without a source, or without a follower or a trick, while your deck still has one.`;
  return `${capital(numberWord(openingOf(t)))} cards to open, and ${cardsOf(t.draw.perTurn)} drawn each turn.`;
}

/** The draw's page, one rule a sentence, each naming the draw (F15). */
function drawPage(t: FallTuning): readonly string[] {
  if (t.draw.form === "sure") {
    return [
      `The draw opens a fight on ${cardsOf(turnOneHand(t))}, ${sourcesDealt(t)} of them sources.`,
      `The draw brings ${cardsOf(t.draw.perTurn)} as each later turn starts.`,
      "If the draw would leave you with no source, the next source in your deck comes in place of its last card.",
      "If the draw would leave you with no follower or trick, the next one in your deck comes in place of its last card.",
      "A card the draw passes over stays on top of your deck for the next turn.",
      "If the draw is a single card and you hold neither, it brings the source.",
      "The draw cannot bring what your deck has run out of.",
      "The draw is the one your turn starts with: a card that tells you to draw or to look reads the next cards as they lie.",
    ];
  }
  const first = t.opening === "noDraw" ? "brings none" : `brings ${t.draw.perTurn === 1 ? "one more" : `${numberWord(t.draw.perTurn)} more`}`;
  return [`The draw opens a fight on ${cardsOf(openingOf(t))}, and ${first} as the first turn starts.`, `The draw brings ${cardsOf(t.draw.perTurn)} as each later turn starts.`];
}

/** The rows of section 13, worded from the game's tuning, with what makes and reads each read from its data. */
export function termsOf(g: Game): GameTerms {
  const t = fallTuning(g);
  const it = inkTuning(g);
  const roles = rolesOf(g, reading);
  // Every rule of the ink the game holds: the ink's terms rest on its rules, whichever ids its unit gives them.
  const inkRules = modulesOf(g)
    .filter((m) => m.id === INK)
    .flatMap((m) => rulesOf(g, m).map((r) => r.id));
  // The ink's rules with the one of this id first: a term's defining rule leads its list.
  const inkFirst = (id: string): string[] => [...inkRules.filter((r) => r === id), ...inkRules.filter((r) => r !== id)];
  const f = (id: string): string => `${FALL}.${id}`;
  // A thing named as the thing to do (roles.ts `makerLines`): a card played, a keepsake held, a foe by its name.
  const say = (ref: Ref): string => {
    const c = g.content;
    if (ref.kind === "card") return `play ${c.cards[ref.id as keyof typeof c.cards]?.name ?? ref.id}`;
    if (ref.kind === "trophy") return `hold ${c.relics[ref.id as keyof typeof c.relics]?.name ?? ref.id}`;
    return c.enemies[ref.id as keyof typeof c.enemies]?.name ?? ref.id;
  };
  // A status's page ends with how a player comes by it, read from its makers (never written by hand).
  const row = (id: string, name: string, kind: TermKind, forms: readonly string[] | null, short: string, page: readonly string[], rules: readonly string[]): GameTerm => ({
    id,
    name,
    kind,
    ...(forms === null ? {} : { forms }),
    short,
    page: kind === "status" ? [...page, ...makerLines(name, roles.made(id), say)] : page,
    rules,
    makes: roles.makes(id),
    reads: roles.reads(id),
  });
  const seven = t.opening === "seven";
  const limit = seven ? Math.min(t.hand.limit, 7) : t.hand.limit;
  const late = seven ? Math.min(t.hand.late, 7) : t.hand.late;
  const opening = seven ? 7 : t.hand.opening;
  const hunterBite = t.hunterFeed.form === "heals" ? `the hunter heals ${t.hunterFeed.heal} for each` : "the hunter's strikes grow 1 for each";
  // The ink's words from its tuning (the ink's designer, 2026-12-21): what an ink does (`form`), the first ink, the bill.
  const later = cutFor(it, 2);
  const firstStops = cutFor(it, 1).stop && !later.stop;
  const cutSaid = (cut: ReturnType<typeof cutFor>): string =>
    !cut.side
      ? "every strike that reaches Maren in that hunt's turn is halved, rounded down"
      : cut.stop
        ? "the hunt's strikes in its next turn do nothing to Maren or her followers"
        : "the hunt's strikes in its next turn are halved, rounded down, on Maren and her followers";
  const billHealth = it.bill === "health" || ((it.bill === "drawAndHealth" || it.bill === "rising") && it.step > 0);
  const billDraw = it.bill !== "health" && it.bill !== "rising";
  // F15: where the turn draws more than one card, the bill takes one of them (2026-12-21, the draw).
  const draws = billTakesOne(g) ? "draws one card fewer" : "draws no card";
  const bill =
    it.bill === "drawAndHealth"
      ? `At her next turn's start Maren ${draws} and loses ${it.step} health for each earlier ink this fight; it is not a hit.`
      : it.bill === "draw"
        ? `At her next turn's start Maren ${draws}; it is not a hit.`
        : it.bill === "alternate"
          ? `After every other ink of a fight, the ${it.first === "free" ? "second" : "first"} included, Maren ${draws} at her next turn's start; it is not a hit.`
          : it.bill === "rising"
            ? `What an ink costs Maren as her next turn starts: ${risingSaid(it)}.`
            : "At her next turn's start Maren loses health for the ink; it is not a hit.";
  const terms: GameTerm[] = [
    // ---- the fall and the orders -------------------------------------------------------------------------------------------
    row(TERM.fall, "The fall", "term", ["the fall"], "What died this fight, sunk to the floor as food for whoever eats first.", [
      `The fall takes the printed toughness of whatever dies in a fight, on either side, at most ${t.deathMost}.`,
      "The fall is eaten by your followers first, then by the hunt.",
      "The fall is spent by Vent.",
      "The fall is gone when the fight ends.",
    ], [f("sink"), f("eat"), f("hunt-eats"), f("vent"), f("ends")]),
    // An intent comes before the order of its word, so the capitalised intent is found first (the header).
    row(TERM.strikeIntent, "Strike N", "symbol", ["Strike [0-9]+", "Strike"], "The hunter or this kin strikes Maren for N in the hunt's turn; a guard may stand before it.", ["A Strike hits Maren in the hunt's turn unless a guard stands before it.", "A Strike that its guards do not stop hits Maren.", "A kin's Strike taps it, so it cannot block in your next turn."], [f("guard"), f("unguarded"), f("tapped")]),
    row(TERM.waitIntent, "Wait", "symbol", ["Wait", "Waits"], "This kin stays back in the hunt's turn, so it is untapped in your next turn and can block.", ["A kin that shows Wait does nothing in the hunt's turn.", "A kin's Wait leaves it untapped, so it can block in your next turn."], [f("tapped"), f("untap")]),
    row(TERM.eatIntent, "Eat N", "symbol", ["Eat [0-9]+", "Eat", "Eats"], `In the hunt's turn it eats up to N from the fall: a kin grows +1/+1 for each food, ${hunterBite}.`, [
      "An Eat takes from the fall in the hunt's turn, after you eat.",
      "An Eat by a kin grows that kin +1/+1 for each food.",
      "A kin's Eat taps it, so it cannot block in your next turn.",
      t.hunterFeed.form === "heals" ? `An Eat by the hunter heals it ${t.hunterFeed.heal} for each food.` : "An Eat by the hunter grows its strikes 1 for each food.",
    ], [f("hunt-eats"), f("hunter-feeds"), f("tapped")]),
    row(TERM.eat, "eat", "term", ["eat", "eats", "eating", "eaters?", "ate"], `This follower taps and eats up to ${t.eat} from the fall as the round resolves, before anything dies this round; eaters eat in the order they joined.`, [
      `An eater taps and takes up to ${t.eat} from the fall.`,
      "Eaters eat in the order they joined, before anything dies that round.",
      "Each food an eater eats is +1/+1 until the fight ends.",
      "An eater does not strike, so its Gulp adds nothing to what it eats.",
      "A follower that gulps has eaten too: a card that says \"when it eats\" means both.",
      "A new follower cannot eat.",
    ], [f("eat"), f("eat-order"), f("grown"), f("gulp"), f("new")]),
    row(TERM.strike, "strike", "term", ["strike", "strikes", "strikers?", "striking", "struck"], "This follower strikes the hunter as the round resolves; a kin may block it.", [
      "A striker wounds the hunter unless a kin blocks it.",
      "A blocked striker and its kin deal their power to each other.",
      "A striker is tapped, so it cannot guard in the hunt's turn.",
      "A new follower cannot strike.",
    ], [f("strike"), f("blocked"), f("tapped"), f("new")]),
    row(TERM.guard, "guard", "term", ["guard", "guards", "guarding"], "This follower stands before one strike the hunt showed: it takes that strike's damage in the hunt's turn and deals its power back to a kin, never to the hunter.", [
      "A guard takes the strike it was set against.",
      "Several guards on one strike take it smallest first.",
      "A guard deals its power back to a kin that struck it, and nothing to the hunter, which is no creature.",
      "A guard is not tapped, and a tapped follower cannot guard.",
    ], [f("guard"), f("guard-back"), f("tapped")]),
    // The keyword before the order of its word, as the intents before theirs.
    row(TERM.tend, "Tend N", "keyword", ["Tend"], "It may take the tend order: it taps and puts N in the fall.", ["A follower with Tend may tend.", "A follower that tends taps and puts its Tend into the fall."], [f("tend")]),
    row(TERM.tendOrder, "tend", "term", ["tend", "tends", "tending", "tenders?"], "A follower with Tend taps and puts its Tend into the fall after the strikes.", ["A tender taps and puts its Tend into the fall."], [f("tend")]),
    row(TERM.wait, "wait", "term", ["wait", "waits", "waiting"], "This follower does nothing this round.", ["A follower you give no order waits."], [f("wait")]),
    // ---- the hunt's marks ----------------------------------------------------------------------------------------------------
    row(TERM.call, "Call", "symbol", ["Call", "Calls"], `The hunter brings another kin in the hunt's turn; at most ${numberWord(t.floor)} stand.`, ["A Call brings another kin in the hunt's turn.", "A kin that a Call brings may block in your next turn, and acts from the hunt's turn after that.", `A Call brings none while ${numberWord(t.floor)} kin stand.`], [f("floor"), f("called")]),
    row(TERM.grow, "Grow N", "symbol", ["Grows? [0-9]+", "Grows?"], "The hunter's strikes grow by N for the rest of the fight; its Grown shows it.", [
      "A Grow adds to the hunter's Grown.",
      "A Grow makes every later strike of the hunter's that much bigger.",
      ...(t.late === null ? [] : [`From turn ${t.late.from} of a fight, every hunter Grows ${t.late.grow} as each of Maren's turns starts.`]),
    ], [f("grow"), ...(t.late === null ? [] : [f("long-fight")])]),
    row(TERM.beckon, "Beckon", "symbol", null, "If nobody guards this strike, it pulls your smallest free follower in front of it.", ["A Beckon strike nobody guards pulls your smallest free follower in front of it."], [f("beckon")]),
    row(TERM.gape, "Gape", "symbol", null, "A guard this strike can kill is swallowed whole and leaves nothing in the fall.", ["A Gape strike swallows whole a guard it can kill.", "A guard a Gape strike swallows leaves nothing in the fall."], [f("gape")]),
    row(TERM.twice, "Twice", "symbol", null, "It strikes two times.", ["A Twice strike strikes two times."], [f("twice")]),
    row(TERM.atGlow, "At glow", "symbol", null, "It strikes only if the floor is Glowing this round.", ["An At glow strike lands only while the floor glows."], [f("at-glow")]),
    row(TERM.dark, "Dark", "symbol", ["dark"], "A dark hunter's strike shows no number until the floor glows.", ["A dark hunter's strike shows its number only while the floor glows."], [f("dark")]),
    // ---- statuses -------------------------------------------------------------------------------------------------------------
    row(TERM.grown, "Grown", "status", null, grownWords(t), [
      "Grown on a kin is +1/+1 for each food it ate.",
      "Grown on the hunter makes each of its strikes that much bigger.",
      "Grown is gone when the fight ends.",
    ], [f("hunt-eats"), f("hunter-feeds"), f("grow"), ...(t.late === null ? [] : [f("long-fight")]), f("ends")]),
    row(TERM.dazzled, "Dazzled", "status", null, "This kin cannot block this round.", ["A Dazzled kin does not block this round."], [f("no-block")]),
    row(TERM.grabbed, "Grabbed", "status", null, "This kin neither acts nor blocks this round.", ["A Grabbed kin does not block this round.", "A Grabbed kin does not act in the hunt's turn, so it is untapped in your next turn."], [f("no-block"), f("grabbed"), f("tapped")]),
    row(TERM.glowing, "Glowing", "status", ["Glowing", "glows"], "The floor glows this round, made so by a Glow source laid, a Glow card played or Hot Light: dark hunters show their strikes, and an At glow strike lands.", [
      "The floor glows the round a Glow source is laid.",
      "The floor glows the round a Glow card is played.",
      "While the floor glows, a dark hunter's strike shows its number.",
      "While the floor glows, an At glow strike lands.",
    ], [f("glow"), f("dark"), f("at-glow")]),
    row(TERM.away, "Away", "status", null, "The next hit that reaches Maren this round is stopped.", ["Away stops the next hit that reaches Maren this round.", "Away never stops an ink's bill, which is no hit."], [f("away")]),
    row(TERM.new, "New", "status", ["new"], "Joined this turn: it may guard or wait, and cannot strike, eat or tend.", ["A new follower may guard or wait.", "A new follower cannot strike, eat or tend.", "A new follower is no longer new as your next turn starts."], [f("new")]),
    row(TERM.tapped, "Tapped", "status", ["Tapped", "tapped", "taps?", "untapped", "untaps?"], "It struck, ate or tended, so it cannot block or guard until it untaps.", [
      "A creature that strikes, eats or tends is tapped.",
      "A tapped kin cannot block your strikers.",
      "A tapped follower cannot guard.",
      "Your followers untap as your turn starts, and the kin untap as the hunt's turn starts.",
    ], [f("tapped"), f("untap"), f("no-block")]),
    // ---- keywords ------------------------------------------------------------------------------------------------------------
    // The page of a base keyword says what it does with no other keyword, and answers what a player will ask of it (the
    // owner, 2026-12-21: "Eats up to N food while attacking or guarding, before damage is calculated. (Is this synergistic
    // with eat? ... Does waiting trigger gulp? These are the kinds of nits that players will care about".
    row(TERM.gulp, "Gulp N", "keyword", ["Gulp", "gulps?"], "Eats up to N food from the fall as it strikes, before any damage is dealt. It does not tap for it.", [
      "Gulp eats up to its number of food from the fall as the follower strikes, before a kin blocks it and before any damage.",
      "Each food a Gulp eats is +1/+1 until the fight ends.",
      "Gulp does nothing for a follower that eats, guards, tends or waits: the strike sets it off.",
      "Gulp and the eat order do not add up: a follower ordered to eat takes only what an eater takes.",
      "Eaters eat first, and then each Gulp in the order the strikers joined, while food is left.",
      "A follower that gulps by a card's words eats up to that much then and there, and does not tap for it.",
      "A follower given Gulp by a keepsake keeps the larger Gulp.",
    ], [f("gulp"), f("eat-order"), f("grown")]),
    row(TERM.survive, "Survive", "keyword", ["Survive", "survives"], "As each of your turns starts, if it lived through the hunt's turn, it does what follows.", [
      "Survive does what follows it as your next turn starts, if the follower lived through the hunt's turn.",
      "A follower survives whatever its order was: strike, guard, eat, tend or wait.",
      "A follower that joined this turn survives too, if it lives through the hunt's turn that comes next.",
      "Survive goes follower by follower in the order they joined, after the hunt has eaten.",
    ], [f("survive")]),
    row(TERM.rich, "Rich N", "keyword", ["Rich"], "Leaves N more in the fall when it dies.", ["A Rich body puts that much more into the fall when it dies.", "+1 Rich adds to the Rich a body has, or gives it Rich 1."], [f("rich")]),
    row(TERM.vent, "Vent N", "keyword", ["Vent", "vents"], `Take up to N from the fall; the hunter takes ${t.vent} for each.`, ["Vent takes food from the fall, up to its number.", `Vent deals the hunter ${t.vent} for each food it takes.`, "Vent spends the fall and does not read it."], [f("vent")]),
    row(TERM.shoal, "Shoal", "keyword", null, "When it strikes, +1 power for each other Shoal striker.", ["A Shoal striker gets +1 power for each other Shoal striker."], [f("shoal")]),
    row(TERM.through, "Through", "keyword", null, "What its blocker or guard does not stop goes on: to the hunter, or for a foe's strike, to Maren.", ["What a Through striker's blocker does not stop goes on to the hunter.", "What a Through strike's guards do not stop goes on to Maren."], [f("through")]),
    row(TERM.shell, "Shell N", "keyword", ["Shell"], "Takes N less each time a foe hurts it.", ["A follower with Shell takes that much less each time a foe hurts it.", "Shell counts when it strikes into a kin that blocks and when it guards."], [f("shell")]),
    row(TERM.stings, "stings", "keyword", ["stings", "sting"], "Any damage it deals a follower kills it.", ["A kin that stings kills a follower with any damage, however much toughness it has.", "A kin stings on the attack and on the block alike.", "A sting that does no damage, all of it stopped by Shell, kills nothing."], [f("stings")]),
    // ---- the ink (its own rules, whichever ids the ink gives them) ---------------------------------------------------------------
    row(TERM.inked, "Inked", "status", ["Inked"], it.bill === "draw" ? "How many times Maren has inked this fight: her own cards count it." : "How many times Maren has inked this fight: her own cards count it, and so does the next bill.", ["Inked counts Maren's inks this fight.", it.bill === "draw" ? "Inked is read by her cards that count inks." : "Inked is read by her cards that count inks, and by the next bill.", "Inked is gone when the fight ends."], inkFirst(TERM.inked)),
    row(TERM.ink, "Ink", "term", ["ink", "inks", "inked", "inking"], firstStops ? "Maren's cloud: the first ink of a fight stops the hunt's next strikes, on her and her followers, and costs nothing; after each later ink they are halved, and it costs health." : `Maren's cloud: ${later.stop ? "the hunt's next strikes do nothing to her or her followers" : later.side ? "the hunt's next strikes are halved, on her and her followers" : "strikes that reach her this round are halved"}, and the bill comes at her next turn's start.${it.first === "given" ? " The first ink of a fight is given." : ""}`, [
      "Maren may ink once a turn, as she ends it.",
      ...(firstStops ? [`After the first ink of a fight, ${cutSaid(cutFor(it, 1))}.`, `After each later ink, ${cutSaid(later)}.`] : [`After an ink, ${cutSaid(later)}.`]),
      ...(later.side ? ["An ink meets a strike before your guards do.", "An ink takes nothing from what the hunt eats, Grows or Calls.", "A kin whose strike meets the ink has still struck: it is tapped, and a guard before it still strikes back."] : []),
      ...(later.side && !later.stop ? ["Each hit of a Twice strike is halved by itself after a later ink."] : []),
      ...(it.first === "given" ? ["The first ink of each fight is given as her first turn ends."] : []),
      ...(it.first === "free" ? ["The first ink of each fight has no bill."] : []),
      "An ink's bill comes as her next turn starts.",
      ...(billHealth ? [later.stop ? "An ink is refused when Maren's health would not stay above its bill." : "An ink is refused when the shown strikes would leave Maren unable to pay its bill."] : []),
    ], inkFirst(TERM.ink)),
    row(TERM.bill, "The bill", "term", ["bill", "bills"], bill, [
      ...(billHealth ? ["The bill takes health from Maren as her next turn starts."] : []),
      ...(billDraw ? [billTakesOne(g) ? "The bill takes one card of Maren's draw as her next turn starts." : "The bill takes Maren's draw as her next turn starts."] : []),
      ...(it.bill === "drawAndHealth" ? [`The bill takes ${it.step} health for each earlier ink this fight.`] : []),
      ...(it.bill === "rising" ? [`The bill is ${risingSaid(it)}.`] : []),
      ...(billHealth ? ["The bill never takes Maren below 1 health."] : []),
      "The bill is no hit: no guard and no Away meets it.",
    ], inkFirst("bill")),
    row(TERM.putDown, "Put down this turn", "term", ["put down", "puts down"], "What your side put into the fall this turn: your followers that died, Tend, and cards; the Vent Keeper vents that much.", [
      "Put down this turn counts what your side put into the fall this turn.",
      "Put down this turn counts your followers that died, your Tend and your cards.",
      "Put down this turn is gone at the end of your turn.",
    ], [f("put-down")]),
    // ---- the table's words ------------------------------------------------------------------------------------------------------
    row(TERM.body, "Power and toughness", "term", ["power and toughness", "power", "toughness"], "A creature's numbers, written 1/5: the damage it deals, then the damage that kills it, the same on the attack and on the block.", [
      "Power is the damage a creature deals, whether it strikes, blocks or guards.",
      "Toughness is the damage that kills a creature.",
      "The power and toughness on a creature are its numbers now, with what it has grown added and the damage on it taken off its toughness.",
      "The damage on a creature's toughness wears off before your next turn.",
    ], [f("body"), f("wears")]),
    row(TERM.size, "Size", "term", ["size", "biggest", "smallest"], "Power plus toughness now. Biggest and smallest mean by size; a tie goes to the one that joined first, or for kin to the leftmost.", ["Size is power plus toughness now.", "Biggest and smallest are by size.", "A tie of size goes to the one that joined first, or between kin to the leftmost."], [f("size")]),
    row(TERM.round, "Round", "term", ["round", "rounds"], "Maren's turn and the hunt's turn after it; a card that lasts this round lasts until her next turn starts.", ["A round is your turn and the hunt's turn after it.", "What lasts this round lasts until your next turn starts."], [f("round")]),
    row(TERM.follower, "follower", "term", ["followers?"], "A creature on Maren's side: it stays on the floor and takes one order a round.", ["A follower stays on the floor until it dies.", "A follower takes one order a turn."], [f("floor"), f("orders")]),
    row(TERM.trick, "trick", "term", ["tricks?"], "A card played in her turn and then spent.", ["A trick does what it says as it is played.", "A trick goes to the spent pile once played."], []),
    row(TERM.source, "source", "term", ["sources?"], "A card laid on the floor, one a turn; it gives one mana of its colour each turn.", ["A source is laid from the hand, one a turn.", "A source gives one mana of its colour each turn."], [f("source"), f("mana")]),
    row(TERM.mana, "mana", "term", null, "What sources give, one a source each turn, by colour; it pays costs, and what is not spent is gone at the turn's end.", [
      "Mana comes from sources, one a source each turn.",
      "Mana of a colour pays that colour's part of a cost, and any mana pays the rest.",
      "Mana you do not spend is gone at the end of your turn.",
    ], [f("mana"), f("cost"), f("mana-gone")]),
    row(TERM.glow, "Glow", "term", ["Glow"], "The colour of the shallows: small Shoal bodies, and the glow; a Glow source makes the floor glow the round it is laid.", ["Glow is the colour of small Shoal bodies.", "A Glow card played, or a Glow source laid, makes the floor glow this round."], [f("glow")]),
    row(TERM.drift, "Drift", "term", ["Drift"], "The colour of the slope: food made and eaten.", ["Drift is the colour of food made and eaten."], []),
    // LN450: the keyword is Vent, so Heat's line does not call the hot water "the vents".
    row(TERM.heat, "Heat", "term", ["Heat"], "The colour of the hot deep: damage that needs no way past the kin.", ["Heat is the colour of damage that needs no way past the kin."], []),
    row(TERM.floor, "floor", "term", null, `Where the fight stands: ${numberWord(t.floor)} followers a side at most, the fall between them.`, [`The floor holds ${numberWord(t.floor)} followers a side at most.`, "The floor holds the fall between Maren's side and the hunt's."], [f("floor")]),
    row(TERM.foe, "foe", "term", ["foes?"], "The hunter or any of its kin.", ["A foe is the hunter or any of its kin."], []),
    row(TERM.hunter, "hunter", "term", ["hunters?"], "The other player: a life total and no power or toughness. When its health is gone, the hunt breaks and the kin flee.", ["The hunter is no creature, so it neither blocks nor is blocked.", "The hunter at 0 wins the fight, whatever wounded it.", "The hunter's wounds stay from turn to turn."], [f("win"), f("wears")]),
    row(TERM.kin, "kin", "term", null, "The hunter's creatures, each a power and a toughness as your followers are. An untapped kin may block a striker; what it does in the hunt's turn is shown over it.", ["Each untapped kin, biggest first, blocks one striker: the biggest it kills and lives, or else the biggest it lives through, or else the biggest it trades with.", "When the strikes that get by would fell the hunter, a kin throws itself in front of the hardest of them.", "Kin flee when the hunter falls."], [f("block"), f("block-saves"), f("no-block"), f("win")]),
    row(TERM.join, "join", "term", ["join", "joins", "joined", "joining"], "Come onto the floor; a follower that joins is new.", ["A follower that joins is new."], [f("new")]),
    row(TERM.fry, "fry", "term", null, "A 1/1 Shoal follower a card makes; it has no card of its own.", ["A fry is a 1/1 Shoal follower.", "A fry has no card of its own."], [f("fry")]),
    row(TERM.free, "free", "term", null, "Untapped and set to guard nothing: Beckon pulls the smallest free follower.", ["A free follower is untapped and set to guard nothing.", "A Beckon strike pulls your smallest free follower."], [f("beckon")]),
    row(TERM.spent, "spent pile", "term", ["spent pile"], "Where played tricks, spent cards and dead followers' cards go; an empty deck takes it back, shuffled.", ["The spent pile holds played tricks, spent cards and dead followers' cards.", "The spent pile is shuffled back into an empty deck."], [f("deck")]),
    row(TERM.handLimit, "The hand's limit", "term", ["hand's limit"], limit === late ? `${limit} cards: above it, the extra are spent at the turn's end, the ones you pick and then the newest.` : `${limit} cards, ${late} from act ${t.hand.lateAct}: above it, the extra are spent at the turn's end, the ones you pick and then the newest.`, [
      `The hand's limit is ${limit} cards${limit === late ? "" : `, and ${late} from act ${t.hand.lateAct}`}.`,
      "Above the hand's limit, the extra are spent at the end of your turn: the ones you pick, then the newest.",
    ], [f("hand-limit"), f("hand")]),
    // F15, the draw (2026-12-21: the owner asked the game to fix the draw), as the tuning plays it.
    row(TERM.draw, "The draw", "term", ["the draw"], drawShort(t), drawPage(t), [f("opening"), f("draw"), ...(t.draw.form === "sure" ? [f("always-a-source")] : [])]),
    // A look takes a card (2026-12-21, the owner: "show them the next 3 cards and then let them pick one").
    row(TERM.look, "look", "term", ["looks?", "looked"], "See the top cards of your deck and take one into your hand; the others go to the bottom.", [
      "A look shows you the top cards of your deck, and you take one of them into your hand.",
      "The cards a look shows and you do not take go to the bottom of your deck, in the order shown.",
      ...(t.draw.form === "sure" ? ["A look can take whatever you like: the draw still brings a source or a card to play next turn if you hold none."] : []),
      "A look with a full hand leaves the card you take on top of your deck, the next you draw.",
      "A look at the end of your turn waits until your next turn starts.",
    ], [f("look"), ...(t.draw.form === "sure" ? [f("always-a-source")] : [])]),
    // `sure` fixes turn one's draw, so no opening is dealt again.
    ...(t.draw.form === "sure" ? [] : [row(TERM.dealtAgain, "Dealt again", "term", ["dealt again"], `An opening ${numberWord(opening)} with no source, or nothing but sources, goes back and ${numberWord(opening)} more come, once, at no cost.`, ["An opening hand with no source, or with nothing but sources, is dealt again.", "An opening hand is dealt again once at most."], [f("opening"), f("dealt-again")])]),
    row(TERM.practised, "Practised", "term", ["practised", "practise"], "A card practised at a Rest does something more, said on its card.", ["A practised card does something its plain form does not.", "A practised card says what it does on its card."], []),
    // ---- between fights: the run's words (no rule of the fall's) ---------------------------------------------------------------
    row(TERM.catch, "catch", "term", null, "The run's money: fights pay it, and the cleaners take it.", ["Catch is paid by fights.", "Catch is spent at the cleaners."], []),
    row(TERM.keepsake, "keepsake", "term", ["keepsakes?"], "A thing Maren keeps for the run; each changes a rule.", ["A keepsake is kept for the whole run.", "A keepsake changes a rule."], []),
    row(TERM.cleaners, "the cleaners", "term", ["the cleaners"], "The shop: cards, keepsakes and a clean-out, for catch.", ["The cleaners sell cards and keepsakes for catch.", "The cleaners offer a clean-out."], []),
    row(TERM.cleanOut, "clean-out", "term", null, "At the cleaners, a card taken out of the deck; its price rises each time, and she may back out with nothing paid.", ["A clean-out takes a card out of the deck.", "A clean-out costs more each time.", "A clean-out can be backed out of with nothing paid."], []),
    row(TERM.deeds, "deeds", "term", ["deeds?"], "A fight's own aims beside the win; a deed done pays more when the fight ends.", ["A deed is an aim of a fight beside the win.", "A deed done pays more catch when the fight ends."], []),
    row(TERM.gang, "Gang page", "term", ["Gang page"], "Between fights: add or remove basic sources, and press the button.", ["The Gang page adds and removes basic sources between fights.", "The Gang page holds the button."], []),
    row(TERM.button, "button", "term", null, "It sets the deck's basic sources to its spells and says why in a single line.", ["The button sets how many basic sources the deck holds, and of which colours.", "The button says its answer in a single line.", ...(mostSaid(t) ? [`The button asks for ${numberWord(t.draw.most)} sources at most: the draw brings one each turn while your deck has one.`] : [])], mostSaid(t) ? [f("most-sources")] : []),
    row(TERM.curve, "curve", "term", null, "The mean cost of the deck's spells; the bar beside the button's line shows them by cost.", ["The curve is the mean cost of the deck's spells."], []),
    row(TERM.rest, "Rest", "term", ["Rest"], "A stop on the map: heal, or practise a card.", ["A Rest heals Maren, or practises a card."], []),
    row(TERM.treasure, "Treasure", "term", ["Treasure"], "A stop on the map with a keepsake to take.", ["A Treasure holds a keepsake to take."], []),
    row(TERM.unknown, "Unknown", "term", ["Unknown"], "A stop on the map whose ways each show their cost and gain; none hands over a card for nothing.", ["An Unknown shows each way's cost and gain.", "An Unknown never hands over a card for nothing."], []),
    row(TERM.kit, "kit", "term", null, "Those who come to the whale: they stand as followers on Maren's side when the last fight opens.", ["The kit stands on Maren's side when the last fight opens.", `The kit fills the floor to ${numberWord(t.floor)}, and the rest join as places open.`], [f("floor")]),
  ];
  return { game: GAME, terms };
}

/** Pelagic's terms, read from the pack. */
export const terms: GameTerms = termsOf(game);
