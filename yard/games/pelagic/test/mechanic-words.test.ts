// What the mechanic document says, held to itself, to the research's button tool, and to the rows the round 2 lookers
// read it against (T3 r2: looker-rules R1, R8 to R21; looker-screen 1 to 13; looker-first-timer F1 to F13). Each test
// fails on the document as round 1 left it.

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const DOC_URL = new URL("../../../../docs/yard/pelagic/mechanic/synthesis.md", import.meta.url);
const DOC = readFileSync(DOC_URL, "utf8");
const TABLE_PY = fileURLToPath(new URL("../../../../docs/yard/pelagic/research/mana/table.py", import.meta.url));
const TABLES = fileURLToPath(new URL("../../../../docs/yard/pelagic/research/mana/tables.json", import.meta.url));

/** The text under a heading, up to the next heading of its level or higher. */
function section(heading: string): string {
  const lines = DOC.split("\n");
  const at = lines.findIndex((l) => l.startsWith("#") && l.includes(heading));
  if (at === -1) throw new Error(`no heading "${heading}" in the mechanic document`);
  const level = lines[at]!.match(/^#+/)![0].length;
  const end = lines.findIndex((l, i) => i > at && /^#+ /.test(l) && l.match(/^#+/)![0].length <= level);
  return lines.slice(at + 1, end === -1 ? undefined : end).join("\n");
}

/** A section's prose with its line breaks as spaces, for sentences the document wraps. */
const flat = (heading: string): string => section(heading).replace(/\s+/g, " ");

/** Every markdown table row under a heading, as cells, header and rule lines dropped. */
function rows(text: string): string[][] {
  return text
    .split("\n")
    .filter((l) => l.startsWith("|") && !/^\|[-| ]+\|$/.test(l))
    .map((l) => l.slice(1, -1).split("|").map((c) => c.trim()));
}

const NUMBER_WORDS: Readonly<Record<string, number>> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };

/** 8.1's pool, by plain name: its cost, words, rarity and copies. */
type PoolCard = { readonly name: string; readonly cost: string; readonly words: string; readonly rarity: string; readonly copies: number };
function pool(): PoolCard[] {
  return rows(section("8.1 The lines"))
    .filter((r) => r.length === 5 && /^\{/.test(r[1]!))
    .map(([card, cost, , words, rarity]) => {
      const copies = card!.match(/\((\w+)\)/);
      const name = card!.replace(/^\*\*[^*]+\*\*:\s*/, "").replace(/\*\*/g, "").replace(/\s*\([^)]*\)/g, "").trim();
      return { name, cost: cost!, words: words!, rarity: rarity!, copies: copies !== null && NUMBER_WORDS[copies[1]!.toLowerCase()] !== undefined ? NUMBER_WORDS[copies[1]!.toLowerCase()]! : 1 };
    });
}

const COLOUR_LETTER: Readonly<Record<string, string>> = { G: "a", D: "b", H: "c" };
const COLOUR_NAME: Readonly<Record<string, string>> = { a: "Glow", b: "Drift", c: "Heat" };

/** A cost in braces as the research tool's demand token: {1}{D} is "1b". */
function demandOf(card: PoolCard): string {
  const parts = [...card.cost.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!);
  const generic = parts.filter((p) => /^\d+$/.test(p)).reduce((s, p) => s + Number(p), 0);
  const pips = parts.filter((p) => !/^\d+$/.test(p)).map((p) => COLOUR_LETTER[p] ?? "?").join("");
  return `${generic > 0 || pips === "" ? generic : ""}${pips}${card.copies > 1 ? `*${card.copies}` : ""}`;
}

type Button = { readonly line: string; readonly shorts: readonly string[] };
/** The research's tool on a list of spells, read back as the document's words: its line and each short colour's fact. */
function button(spells: readonly PoolCard[]): Button {
  const demand = spells.map(demandOf).join(" ");
  const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-B", TABLE_PY, "answer", TABLES, "--demand", demand], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`table.py answer failed: ${r.stderr}`);
  const head = r.stdout.match(/^(\d+) sources: .*for a curve of ([\d.]+)/m);
  if (head === null) throw new Error(`table.py printed no line: ${r.stdout}`);
  const colours = [...r.stdout.matchAll(/colour (\w): (\d+) sources \(its hardest spell, (\w+), asks (\d+)\)/g)].map((m) => ({ c: m[1]!, n: Number(m[2]), asks: Number(m[4]), spell: m[3]! }));
  const sorted = [...colours].sort((x, y) => y.n - x.n || x.c.localeCompare(y.c));
  const line = `${head[1]} sources: ${sorted.map((x) => `${x.n} ${COLOUR_NAME[x.c]}`).join(", ")}, for a curve of ${head[2]}`;
  return { line, shorts: colours.filter((x) => x.n < x.asks).map((x) => `${COLOUR_NAME[x.c]} is ${x.asks - x.n} short`) };
}

describe("the button's lines are what the research's tool prints (R8)", () => {
  const cards = pool();
  const starter = cards.filter((c) => c.rarity === "starter");

  it("the starter's line", () => {
    const b = button(starter);
    expect(flat("11.1 The starter")).toContain(b.line);
    for (const s of b.shorts) expect(flat("11.1 The starter")).toContain(s);
  });

  it("the example deck's line, in section 9, 11.2 and promise 20", () => {
    const named = flat("9. The example fight").match(/Her deck is the starter with ([^:.]+)[:.]/);
    expect(named).not.toBeNull();
    const extra = named![1]!.split(/,\s*|\s+and\s+/).map((n) => n.trim()).filter((n) => n !== "");
    const deck = [...starter, ...extra.map((n) => cards.find((c) => c.name === n) ?? { name: n, cost: "{?}", words: "", rarity: "", copies: 1 })];
    const b = button(deck);
    const promise20 = section("14.2 The promises").split("\n").find((l) => l.startsWith("| 20 |")) ?? "";
    for (const [where, text] of [["section 9", flat("9. The example fight")], ["11.2", flat("11.2 Basic sources")], ["promise 20", promise20]] as const) {
      expect(text, where).toContain(b.line);
      for (const s of b.shorts) expect(text, where).toContain(s);
    }
  });
});

describe("a practised form adds a clause, never one number raised (R12, LN530)", () => {
  const STOP = new Set(["the", "a", "an", "of", "to", "and", "or", "more", "for", "each", "it", "its", "your", "when", "if", "at", "on", "in", "this", "that"]);
  const KEYWORDS = new Set(["gulp", "tend", "rich", "shell", "vent"]);
  const words = (s: string): string[] => s.toLowerCase().replace(/[^a-z0-9/+ ]/g, " ").split(/\s+/).filter((w) => w !== "");
  const stem = (w: string): string => w.replace(/s$/, "");
  const isNumber = (w: string): boolean => NUMBER_WORDS[w] !== undefined || /^\d+$/.test(w);

  it("no practised form puts a new number on something its plain form already counts", () => {
    const plain = new Map(pool().map((c) => [c.name, c.words]));
    const practised = rows(section("11.6 Practice")).filter((r) => r.length === 2 && r[0] !== "Card");
    expect(practised.length).toBeGreaterThan(0);
    const raised = practised.flatMap(([card, form]) => {
      const base = new Set(words(plain.get(card!) ?? "").map(stem));
      const w = words(form!);
      return w.flatMap((tok, i) => {
        if (!isNumber(tok) || (i > 0 && KEYWORDS.has(w[i - 1]!))) return [];
        const prev = w.slice(0, i).reverse().find((x) => !STOP.has(x) && !isNumber(x));
        const next = w.slice(i + 1).find((x) => !STOP.has(x) && !isNumber(x));
        return [prev, next].some((x) => x !== undefined && base.has(stem(x))) ? [`${card}: "${form}"`] : [];
      });
    });
    expect(raised).toEqual([]);
  });
});

describe("every rule word is a term with a sentence of its own (R18, F9, looker-screen 12)", () => {
  const terms = rows(section("13. Terms")).filter((r) => r.length === 3 && r[0] !== "Term");

  it("each kind is the kit's, and no popout points to a section instead of saying it", () => {
    expect(terms.filter((r) => !["status", "keyword", "symbol", "term"].includes(r[1]!)).map((r) => r[0])).toEqual([]);
    expect(terms.filter((r) => /\bsection\b|\b\d+\.\d+\b|\bstep \d/i.test(r[2]!)).map((r) => r[0])).toEqual([]);
  });

  it("the words a first-timer meets each have a row", () => {
    const names = terms.map((r) => r[0]!.toLowerCase());
    const needed = ["glow", "drift", "heat", "mana", "strike", "guard", "wait", "tend", "away", "practised", "fry", "round", "size", "dealt again", "hand's limit", "foe", "join", "stings", "free", "dark", "floor", "catch", "keepsake", "cleaners", "clean-out", "deeds", "gang page", "button", "curve", "rest", "treasure", "unknown", "kit", "glowing", "put down"];
    expect(needed.filter((n) => !names.some((x) => x.includes(n)))).toEqual([]);
  });

  it("an intent and an order of one word have a row each", () => {
    for (const w of ["strike", "guard", "eat"]) {
      expect(terms.filter((r) => r[0]!.toLowerCase().startsWith(w)).length, w).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("the bridges are two a pair of colours, and T4 builds the slice whole (R17, LN2063a, LN2014)", () => {
  it("each pair of colours has as many two-colour cards as 11.4 says", () => {
    const perPair = section("11.4 The pool's size").match(/: (\w+) a pair of colours/);
    const want = perPair === null ? 2 : (NUMBER_WORDS[perPair[1]!.toLowerCase()] ?? Number(perPair[1]));
    const pairs = new Map<string, number>([["DG", 0], ["DH", 0], ["GH", 0]]);
    for (const c of pool()) {
      const colours = [...new Set([...c.cost.matchAll(/\{([GDH])\}/g)].map((m) => m[1]!))].sort().join("");
      if (colours.length === 2) pairs.set(colours, (pairs.get(colours) ?? 0) + 1);
    }
    expect(Object.fromEntries(pairs)).toEqual({ DG: want, DH: want, GH: want });
  });

  it("the plan builds the slice's sum, not the pool the simulation played", () => {
    const slice = section("11.4 The pool's size").split("\n").find((l) => l.startsWith("| The slice"))?.match(/\| (\d+) \|$/);
    expect(slice).not.toBeNull();
    const cardsRow = section("14.5 What a check counts").split("\n").find((l) => l.startsWith("| cards")) ?? "";
    expect(cardsRow).toMatch(new RegExp(`\\b${slice![1]}\\b`));
    expect(section("14.7 What T4 builds first")).toMatch(new RegExp(`\\b${slice![1]}\\b`));
  });
});

describe("the plan names as core only what the pool acts on (R15, LN177)", () => {
  it("each `plan.core` mechanic is in some card's words", () => {
    const line = section("14.1 Modules").split("\n").find((l) => l.includes("`plan.core`")) ?? "";
    const core = [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]!).filter((t) => t !== "plan.core" && t !== "CountDef.mechanic");
    expect(core.length).toBeGreaterThan(0);
    const said = pool().map((c) => c.words.toLowerCase()).join("\n");
    expect(core.filter((m) => !said.includes(m.toLowerCase()))).toEqual([]);
  });
});

/** One sentence of a section that must say, or must not say, a thing a looker found missing or wrong. */
type Said = { readonly finding: string; readonly where: string; readonly says?: RegExp; readonly never?: RegExp };
const SAID: readonly Said[] = [
  { finding: "R1 (LN74): Carmine's ring eats first", where: "10. The foe", says: /Carmine's\s+ring of four squid shows Eat 2/ },
  { finding: "R9 (L76): Win in a crowd is read where the story places it", where: "12. Between fights", says: /Win in a crowd\*\*: three followers[^.]*only in the Blue Shark's fight/, never: /read in every fight/ },
  { finding: "R10 (L75): the deck foe ramps on what was done, never on the turn's number", where: "10. The foe", never: /every (other|second|third|fourth|\d+\w*) turn|rises one a turn|a turn to (two|three|four|\d)/i },
  { finding: "R13 (LN319): the Bite's price rises", where: "3.4 Bold and Maren's Bite", says: /1 more each time after/ },
  { finding: "R13: a fork reads the Bite's price", where: "14.3 The forks", says: /`bite-price`/ },
  { finding: "R14 (LN319): the first ink is given", where: "5. The risk", says: /The first ink of each fight\s+is given/ },
  { finding: "R14: no first ink is kept unnamed as a free draw", where: "13. Terms", never: /a first ink on an empty floor costs a draw you could not have\s+played/ },
  { finding: "R16 (L26): a second look is in the pool", where: "8.1 The lines", says: /Pick Through[^|]*\|[^|]*\|[^|]*\|[^|]*If you looked at your deck already this turn, draw a card/ },
  { finding: "R19 (LN340): the keepsake pool is sized", where: "8.3 Keepsakes", says: /The slice holds \*\*\d+\*\*[^.]*full game \*\*\d+\*\*/ },
  { finding: "R20 (LN2015): an Unknown gives no card free", where: "11.3 Offers lean", says: /An Unknown never hands over a card free/, never: /an Unknown's pick of three/ },
  { finding: "R21 (LN540): a boss's catch is a range", where: "11.5 The shop and catch", says: /a boss \d+ to \d+/, never: /about \d+/ },
  { finding: "R21: Maren's health is a rule", where: "12. Between fights", says: /\*\*Maren's health\*\* is \d+/ },
  { finding: "R21 (LN77): what lessens a larger deck's cost is named", where: "11.1 The starter", says: /What lessens a larger deck's cost \(LN77\)/ },
  { finding: "R22 (LN139): Hollow Stone keeps a place", where: "8.3 Keepsakes", says: /Hollow Stone[^\n]*The hunt's Eats take twice as much/ },
  { finding: "R22 (LN139, LN141): a fork measures the keepsakes that keep no place", where: "14.3 The forks", says: /LN139, LN141[^\n]*Hollow Stone[^\n]*Lantern Shard/ },
  { finding: "screen 1 (LN2057c): the floor has a limit", where: "3.2 The turn", says: /The floor holds\s+at most six followers a side/ },
  { finding: "screen 1: the kit fits the floor", where: "12. Between fights", says: /up to the floor's six; the\s+rest join as places open/ },
  { finding: "screen 2 (LN2061c): every order has a mark and a way to be set", where: "3.1 The table", says: /\| eat \| an open mouth[\s\S]*\| tend \| a falling drop[\s\S]*\| wait \| a closed eye/ },
  { finding: "screen 3: a kin's block is not drawn as a guard", where: "3.1 The table", says: /\| a kin's block \|[^\n]*never a shield/ },
  { finding: "screen 6: no state is called lit", where: "8.4 Statuses", says: /\| Glowing \|/, never: /\| Lit \|/ },
  { finding: "screen 7: cards to spend are picked after End turn", where: "3.2 The turn", says: /a spend step opens once\s+End turn is pressed/ },
  { finding: "screen 9: the strip stands only while the round resolves", where: "3.2 The turn", says: /strip under the floor while it resolves; at rest the strip\s+is gone/ },
  { finding: "screen 10 (LN174): the sources' marks are the mana count", where: "3.1 The table", says: /this is the mana count/ },
  { finding: "screen 11: the bill has one place", where: "3.1 The table", never: /mark on the deck/ },
  { finding: "screen 13: the deck foe's hand has a place", where: "10. The foe", says: /hand stands face up in a row along the top of the floor/ },
  { finding: "F1 (LN502): the Bite's hold on Bold is shown, not hidden", where: "13. Terms", never: /That the Bite holds Bold off\./ },
  { finding: "F2 (LN172): Bold's words say its trigger", where: "14.4 Every count", says: /"A turn that costs it no health, while one of mine that could strike did not eat/ },
  { finding: "F3 (LN2003): a round is a term, and cards that last into the hunt's turn say it", where: "8.1 The lines", says: /Curl Up[^\n]*this round[\s\S]*Grab[^\n]*this round[\s\S]*Jet Away[^\n]*this round/ },
  { finding: "F5: an Eat on nothing is refused", where: "6.1 `fall`", says: /an Eat on a fall that will be empty when that eater eats at 6a/ },
  { finding: "F6 (LN174): the hunt's Feed is named Eat", where: "3.2 The turn", never: /\bFeed\b/ },
  { finding: "F7: the Keeper's count says what it counts", where: "14.6 `scalesSaid`", says: /`put down by you this turn`/, never: /sunk by you/ },
  { finding: "F8 (LN2060a): the Eel's line names who grows", where: "8.1 The lines", says: /\*\*Pelican Eel\*\*[^\n]*Your Gulp followers get \+2\/\+2/ },
  { finding: "F10 (LN172): the Glow source's line says it makes the floor glow", where: "3.2 The turn", says: /the Glow source's line says so/ },
  { finding: "F11 (LN2028): a guard on the hunter is a listed change", where: "3.5 What of Magic's fight", says: /\| A blocker deals its damage to the attacker \|/ },
  { finding: "F12 (LN172): the hand's limit is shown", where: "3.2 The turn", says: /The hand's limit is shown beside the hand/ },
  { finding: "F13 (LN2042): the deeds' lines say what they read", where: "12. Between fights", says: /"Win with Bosun and Whisk both on the floor"[\s\S]*the ink's bill is no hit/ },
];

describe("the document says what each looker found missing (R1, R9 to R22; screen 1 to 13; F1 to F13)", () => {
  for (const s of SAID) {
    it(s.finding, () => {
      const text = section(s.where);
      if (s.says !== undefined) expect(text).toMatch(s.says);
      if (s.never !== undefined) expect(text).not.toMatch(s.never);
    });
  }
});
