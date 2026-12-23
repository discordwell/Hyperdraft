// The page a census of pairs (pairs-census.ts) hands a game's builders: what does it alone, then two lists of at most ten lines,
// the surest first, in the game's own words. Its first line says what the lists are for: a strong pair is no fault.

import type { CaseSeen, Thing } from "./pairs-play.ts";
import type { ByDeck, CensusResult, Found, Share } from "./pairs-census.ts";
import { AT_ONCE, GROWN, both, growth, high, low, part, sure } from "./pairs-census.ts";

export type PageOf = {
  readonly title: string;
  readonly commit: string;
  readonly things: readonly Thing[];
  readonly cases: readonly CaseSeen[];
  readonly result: CensusResult;
  readonly seconds: number;
  readonly workers: number;
  /** The things one of which each pair tried has in it, where not all were. */
  readonly having?: readonly string[];
  /** The same census on other shuffles: a line says in how many of them its pair was found too. */
  readonly beside?: readonly CensusResult[];
};

const LINES = 10;
/** Pairs of one thing in a list from which they are one line. */
const HUB = 3;

const KIND = { lock: "lock", forever: "for ever", once: "at once", grows: "damage grows" } as const;

const shareText = (s: Share): string => `${s.did} of ${s.of}`;
const percent = (x: number): string => `${Math.round(100 * x)}%`;
const within = (s: Share): string => `${shareText(s)} (95%: ${Math.round(100 * low(s))} to ${percent(high(s))})`;
const n1 = (x: number): string => x.toFixed(1);

/** One line: a pair, or a thing with each of several others. */
export type Line = { readonly lead: Found; readonly hub: string | null; readonly also: readonly Found[] };

/** The pairs of a list as lines: those of one thing that has three or more with the same kind are one. */
export function linesOf(found: readonly Found[]): Line[] {
  const left = [...found].sort((a, b) => sure(b) - sure(a));
  const out: Line[] = [];
  while (left.length > 0) {
    const lead = left[0]!;
    const by = (key: string): Found[] => left.filter((f) => f.kind === lead.kind && f.pair.includes(key));
    const hub = [...new Set(lead.pair)].map((key) => ({ key, of: by(key) })).filter((h) => h.of.length >= HUB).sort((a, b) => b.of.length - a.of.length)[0];
    const taken = hub === undefined ? [lead] : hub.of;
    out.push({ lead, hub: hub?.key ?? null, also: taken.filter((f) => f !== lead) });
    for (const f of taken) left.splice(left.indexOf(f), 1);
  }
  return out;
}

export function page(o: PageOf): string {
  const by = new Map(o.things.map((t) => [t.key, t]));
  const thing = (key: string): Thing => by.get(key)!;
  const place = new Map(o.cases.map((c) => [c.id, `${c.name} (Act ${c.act}${c.tier === "boss" ? "'s boss" : ""})`]));
  const nameOf = (pair: readonly string[]): string => (pair.length === 2 && pair[0] === pair[1] ? `two of ${thing(pair[0]!).name}` : pair.map((k) => thing(k).name).join(" + "));
  const face = (key: string): string => {
    const t = thing(key);
    const from = { reward: "", shop: ", in shops", start: ", in the starting deck", boss: ", from a boss", run: ", seen in a run" }[t.from] ?? "";
    return `${t.name} (${t.kind}, from Act ${t.act}${from}): "${t.says.replace(/\s+/g, " ").trim()}"`;
  };

  const did = (f: Found): string => {
    const { numbers: m, without: w } = f;
    const one = f.pair.length === 1;
    const alone = (n: number, first = false): string => (one ? "" : first ? ` (${n} with the better one alone)` : ` (${n})`);
    const acts = f.acts.length < 2 ? "" : `, by act ${f.acts.map((a) => `${a.act}: ${shareText(a.start)}`).join(", ")},`;
    const nothing = one ? [] : (["start", "usual"] as const).filter((deck) => part(f[deck]) - part(f.alone[deck]) < 0.1).map((deck) => (deck === "start" ? "the starting deck" : "a usual deck"));
    const decks = `${within(f.start)} fights with the starting deck${alone(f.alone.start.did, true)}${acts} and ${within(f.usual)} with usual decks${alone(f.alone.usual.did)}`;
    const adds = nothing.length === 0 ? "" : ` To ${nothing.join(" and to ")} the second of them adds next to nothing.`;
    const cost = `From the first turn on it cost ${n1(m.cost)} health of ${Math.round(m.full)}, and ${Math.round(m.worst)} in the worst of these fights.`;
    if (f.kind === "once") return `Won by turn ${AT_ONCE} in ${decks}, ${one ? "it" : "both"} in the first hand.${adds} ${cost}`;
    const against = one ? (): string => "" : (x: number, show = n1): string => ` (${show(x)} without)`;
    const grew = `Damage grows from ${n1(m.early)} a turn to ${n1(m.late)}${one ? "" : ` (${n1(w.early)} to ${n1(w.late)} without)`}`;
    const what =
      m.plays >= 25 ? `Up to ${Math.round(m.plays)} cards are played in one turn${against(w.plays)}.`
      : f.kind === "grows" ? `${grew}.`
      : f.kind === "forever" ? `${n1(m.healed)} health comes back a turn${against(w.healed)}, and ${n1(m.lost)} is lost${against(w.lost)}.`
      : `The foe does something in ${percent(m.acted)} of its turns${against(w.acted, percent)}, and after the third turn ${n1(m.lost)} health is lost a turn${against(w.lost)}.${m.late >= 2 * m.early && growth(m) >= GROWN * growth(w) ? ` ${grew}.` : ""}`;
    return `${what} It ${f.kind === "grows" ? "beats" : "holds against"} four times the health in ${decks}.${adds} ${cost}`;
  };
  const decides = (f: Found): string => {
    const d = f.decides!;
    const decks = (s: ByDeck): string => `${s.start.did} and ${s.usual.did}`;
    const others = f.pair.length === 1 ? "" : `the better one alone in ${decks(d.alone)}, `;
    const again = f.kind === "once" ? "" : ` Of the turns of those that did it, ${percent(d.same)} did what the turn before did (${percent(d.plainSame)} with nothing added).`;
    return `On ${both(d.thinking).of} new boards drawn beforehand, ${d.thinking.start.of} with the starting deck and ${d.thinking.usual.of} with usual ones: thinking does it in ${decks(d.thinking)} (95% of all: ${Math.round(100 * low(both(d.thinking)))} to ${percent(high(both(d.thinking)))}), the same order every turn in ${decks(d.rote)}, any act at all in ${decks(d.careless)}; ${others}the deck with nothing added in ${decks(d.none)}. With the shuffle as it falls, thinking in ${decks(d.falls)}.${again}`;
  };
  const where = (f: Found): string =>
    f.foes.length === f.tried.length ? `Half the time or more at all ${f.tried.length} foes tried.` : f.foes.length === 0 ? "At no one foe half the time." : `Half the time or more at ${f.foes.length} of ${f.tried.length} foes: ${f.foes.map((c) => place.get(c)).join(", ")}.`;
  const key = (p: readonly string[]): string => [...p].sort().join("+");
  const again = (...line: readonly Found[]): string => {
    if (o.beside === undefined || o.beside.length === 0) return "";
    const n = o.beside.filter((r) => [...r.found, ...r.alone].some((x) => line.some((f) => key(x.pair) === key(f.pair)))).length;
    return ` Found again${line.length > 1 ? ", one of them at least," : ""} on ${n} of ${o.beside.length} other shuffles.`;
  };
  const text = (x: Line, i: number): string[] => {
    const { lead } = x;
    const act = Math.max(...lead.pair.map((k) => thing(k).act));
    const others = x.also.map((f) => thing(f.pair.find((k) => k !== x.hub) ?? x.hub!));
    const title = x.hub === null ? nameOf(lead.pair) : `${thing(x.hub).name} + ${thing(lead.pair.find((k) => k !== x.hub) ?? x.hub).name}, or ${others.map((t) => t.name).join(", ")}`;
    return [
      `${i + 1}. **${title}**: ${KIND[lead.kind]}. Both can be had from Act ${act}.${again(lead, ...x.also)}`,
      ...[...new Set(lead.pair)].map((k) => `   - ${face(k)}`),
      `   - ${did(lead)}`,
      `   - ${decides(lead)} ${where(lead)}`,
    ];
  };
  const list = (found: readonly Found[], none: string): string[] => {
    const lines = linesOf(found);
    const rest = lines.slice(LINES);
    return found.length === 0 ? [none] : [...lines.slice(0, LINES).flatMap(text), ...(rest.length === 0 ? [] : ["", `And ${rest.length} more, less sure: ${rest.map((x) => nameOf(x.lead.pair)).join("; ")}.`])];
  };
  const { result: r } = o;
  const itself = r.found.filter((f) => f.decides?.itself === true);
  const fun = r.found.filter((f) => f.decides?.itself !== true);
  const here = new Set(r.found.map((f) => key(f.pair)));
  const elsewhere = [...new Map((o.beside ?? []).flatMap((b) => b.found).filter((f) => !here.has(key(f.pair))).map((f) => [key(f.pair), f])).values()];
  const cards = o.things.filter((t) => t.kind === "card").length;
  return `${[
    `# ${o.title}: pairs`,
    "",
    "A very strong pair is not a fault. Only what stands under PLAYS ITSELF is worth a change: with it a fixed order, blind to the foe, does as well as thinking, and nothing is left to decide. What stands under ABSURD AND FUN is strong and still a game: leave it alone, whatever it costs and however early it comes.",
    "",
    `Build ${o.commit.slice(0, 9)}. ${cards} cards and ${o.things.length - cards} relics, ${o.having === undefined ? `${r.pairs} pairs, all tried` : `only the ${r.pairs} pairs with one of these in them: ${o.having.map((id) => o.things.filter((t) => t.key === id || t.key.endsWith(`:${id}`)).map((t) => t.name).join(", ")).join(", ")}`}; ${o.seconds} seconds with ${o.workers} processes.`,
    ...(r.none === undefined ? [] : [`With nothing added, the starting deck holds in ${shareText(r.none.lock.start)} long fights and wins by turn ${AT_ONCE} in ${shareText(r.none.once.start)}; usual decks in ${shareText(r.none.lock.usual)} and ${shareText(r.none.once.usual)}.`]),
    ...(r.found.length > 0 ? [] : ["", `No pair locks a foe, wins at once or never runs out.${r.alone.length === 0 ? " Nor does any one thing alone." : ""}`]),
    ...(r.alone.length === 0 ? [] : [
      "",
      "## Does it alone",
      "",
      "Named once. Their pairs are not in the lists.",
      "",
      ...r.alone.slice(0, LINES).flatMap((f) => [`- **${nameOf(f.pair)}**: ${KIND[f.kind]}${f.decides?.itself === true ? ", and it plays itself" : ""}.${again(f)}`, `   - ${face(f.pair[0]!)}`, `   - ${did(f)}`, `   - ${decides(f)}`]),
    ]),
    "",
    "## PLAYS ITSELF",
    "",
    ...list(itself, "None found."),
    "",
    "## ABSURD AND FUN",
    "",
    ...list(fun, "None found."),
    "",
    ...(elsewhere.length === 0 ? [] : [`On other shuffles only: ${elsewhere.map((f) => `${nameOf(f.pair)} (${KIND[f.kind]}${f.decides?.itself === true ? ", and it plays itself" : ""}: ${shareText(f.start)} fights with the starting deck, ${f.alone.start.did} with the better one alone; ${shareText(f.usual)} with usual decks, ${f.alone.usual.did})`).join("; ")}.`, ""]),
    ...(r.near.length === 0 ? [] : [`Too seldom for the lists, the nearest first (other shuffles name others): ${r.near.map((x) => `${nameOf(x.pair)} (${x.kind === "once" ? "won at once" : "held"} in ${shareText(x.share)} fights ${x.start ? "with the starting deck" : "with usual decks"}, ${x.alone.did} with the better one alone)`).join(", ")}.`, ""]),
    "## How to read it, and what it cannot see",
    "",
    "- Lock: after the third turn next to nothing is lost (a twentieth of all health at most), however long the fight, and a quarter at most from the first turn on. For ever: the same, because health comes back as fast as it goes or the plays of a turn never run out. At once: the fight is won in a turn or two. Damage grows: it doubles and wins the long fight, whatever health that costs, so such a fight can be lost.",
    "- Each pair is played in the starting deck and in decks that runs of the build's quick player come to hold, at bosses and hard fights with one foe, both things in the first hand. For a lock a foe is given four times its health, or as much as the deck cannot take in fourteen turns, so an ordinary pair is beaten first.",
    "- PLAYS ITSELF is judged on the new boards alone: no round had seen them, and those that were lost count. The fixed order is learnt from fights the pair had won before; a pair stands there when that order, or any act at all, does it as often as thinking but for one fight in ten (or one, of few). All of this is one player's; the shares above it are the best of two or three.",
    "- What the first round can miss: every pair had one fight of up to eight turns, in the starting deck, in Act 1, and about a third of them went on. A pair that does nothing in a starting deck, or had bad luck in that one shuffle, is not here.",
    "- The players look one turn ahead. A pair that needs three turns of building before it does anything, or a third thing beside it, is not seen.",
    "- Not tried: cards made better, fights with several foes that are not a boss's or an act's only hard ones, and what is owned outside the deck and the relics.",
  ].join("\n")}\n`;
}
