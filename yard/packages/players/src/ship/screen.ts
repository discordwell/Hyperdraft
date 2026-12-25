// What a player of a session reads: all that the page tells a person at this place, hover boxes included, and nothing it does not tell.
// The words are the game's own (words.mjs, table.mjs); the sentences round them are the page's (play/grid/board/road.js), which is drawn in a browser and cannot be imported.

import { cardName, inFight, partName } from "./game.ts";
import type { Run, RunSeen, Ship, Stop } from "./game.ts";
import { big, cardIs, cardLine, count, counted, fightScreen, joined, list } from "./fight.ts";
import { bayName, offersOn, stopId, stopName } from "./words.ts";
import type { Choice } from "./words.ts";
import type { Kept } from "./store.ts";

const share = (n: number): string => (n < 1 ? "half of" : "all");
const dot = (x: string): string => (/[.!?]$/.test(x) ? x : `${x}.`);
/** What a find in a wreck still costs: what a further look showed was paid for with it. */
const paid = (hull: number | undefined): string => (hull === undefined ? "paid for already" : `${hull} hull`);
const partLine = (g: Ship, id: string): string => `${partName(g, id)}: ${g.words.parts[id]!.text}`;
/** A card or a part with its words. */
const thingLine = (g: Ship, id: string): string => (id in g.run.PARTS ? `a part. ${g.words.parts[id]!.text}` : cardIs(g, id));

// ---------------------------------------------------------------------------
// The rules, for whoever sees the game for the first time.

export function rulesText(g: Ship, hard: Run["hard"]): string[] {
  const { table: t, words: w } = g, { QUIET, YARD, END, CAPTAIN, JAM, FIGHT, REGULAR } = t, of = t.HULL[hard], easy = hard === "regular";
  return [
    `${w.title.toUpperCase()}. ${w.first}`,
    `The run: three acts (${t.ACTS.map((a) => `${a.name}, ${a.rows} stops`).join("; ")}), a captain at the end of each. Beat the last one and the run is won. She has ${of} hull and keeps what she lost from fight to fight; at 0 the run is lost.`,
    `A won fight mends ${FIGHT.mended + (easy ? REGULAR.mended : 0) || "nothing"}. A captain's yard crew mends ${share(easy ? REGULAR.crew : CAPTAIN.crew)} what the match with him took. At the end of an act ${share(easy ? REGULAR.mends : END.mends)} the hull she lacks is mended. The fight that brings her to ${of * JAM.at} hull or less puts ${count(JAM.brings, "Jammed card")} in the deck. A captain who gets away leaves steel and nothing to choose.`,
    `Cover gives ${count(QUIET.watches, "hour")}: each mends ${QUIET.mend.hull} (${QUIET.mend.times === 1 ? "once" : `${QUIET.mend.times} times`}), refits a card, clears a Jammed card, or breaks up a ship for ${QUIET.strip.hull} hull. A foundry sells hull for ${YARD.plates.price} steel each, parts for ${YARD.price.small} or ${YARD.price.great}, refitted cards for ${Object.values(YARD.cards.price).join(", ")}, and strikes a card off for ${YARD.strike}, ${YARD.more} more each time.`,
    `She is always under way to one stop, and the one after it is ordered too. To turn off to another next stop costs ${t.TURNED.hull} hull. A card she takes is in her first hand of the next fight.`,
    "A fight:", ...w.turn.map((x) => `- ${x}`),
    "Against a captain:", ...w.match.map((x) => `- ${x}`),
    'Commands are lines of the list at the end of the screen, in its words: act "Gun at port bow; Fire; End turn". Several go in one call, parted by semicolons; it stops where something new is to be seen. Undo takes the last one back, in a fight until End turn or until a card is drawn, at a stop until she goes.',
  ];
}

// ---------------------------------------------------------------------------
// The map.

/** What the page tells of a stop on the map: who or what is there, and what it pays. */
export function stopText(g: Ship, s: Run, q: Stop, row: number): string {
  const { table: t } = g, hard = s.hard === "hard", trade = (n: number): string => g.fight.ROAD.trades[n]!;
  switch (q.kind) {
    case "fight": {
      const by = new Map<number, string[]>();
      for (const [after, kind] of g.fight.FOES_OF[q.id!] ?? []) by.set(after, [...(by.get(after) ?? []), g.called(kind, g.words)]);
      return `${[...by].sort((a, b) => a[0] - b[0]).map(([n, who]) => `${n === 0 ? "there from the start" : `after turn ${n}`}: ${counted(who)}`).join("; ")}. Pays ${t.FIGHT.steel} steel${hard ? "" : `, mends ${t.REGULAR.mended}`}, and one of three cards, all ${trade(q.trade!)}, or none.`;
    }
    case "captain": case "end": {
      const c = g.run.captain(q.id!, s.left, s.lost), last = q.kind === "end" && s.act === t.ACTS.length - 1, end = q.kind === "end", part = g.run.partOf(s, q.id!);
      const pays = last ? "When he is beaten, the run is won." : end
        ? `Pays ${t.END.steel} steel; one of three cards of his, uncommon, rare or refitted, or none; one of ${t.END.parts} parts${part === null ? "" : `, his ${partName(g, part)} among them`}, or none. When he is beaten, ${share(hard ? t.END.mends : t.REGULAR.mends)} the hull she lacks is mended.`
        : `Pays ${t.CAPTAIN.steel} steel; one of three cards of his, uncommon, rare or refitted, or none; ${part === null ? "" : `his ${partName(g, part)}, or `}his yard crew, which mends ${share(hard ? t.CAPTAIN.crew : t.REGULAR.crew)} what the match with him took${part === null ? "" : ", or neither"}.`;
      return `hull ${c.hull}. ${dot(c.does ?? c.about)}${c.heir ? " He has the deck and the parts of the last ship you lost." : c.carries ? " He has what she left behind." : ""} Parts: ${c.parts.map((id) => `${partName(g, id)} (${(g.words.parts[id]?.his ?? g.words.parts[id]?.text ?? "").replace(/\.$/, "")})`).join("; ") || "none"}. Deck: ${counted(c.deck.map((id) => cardName(g, id)))}. ${pays}`;
    }
    case "signal": {
      const x = t.SIGNALS[q.signal!]!;
      return `${x.name}. ${Object.values(x.choices).map((c) => { const { costs, gives } = t.told(c, g.fight.ROAD.trades, (id) => cardName(g, id)); return `"${c[0]}": ${costs}. ${gives}.`; }).join(" ")}`;
    }
    case "wreck": {
      const [first, ...more] = t.WRECK.looks, id = q.part !== undefined && !s.parts.includes(q.part) ? q.part : (q.part === undefined ? q.card : q.instead) ?? q.card;
      return `${id === undefined ? `${count(q.steel ?? 0, "steel", "steel")} lies there` : `${id in g.run.PARTS ? partName(g, id) : cardName(g, id)} lies there, for ${first} hull: ${thingLine(g, id)}`}${more.length === 0 ? "" : ` One can look further in, for ${list(more.map(String))} hull: what comes is seen when it is paid for.`}`;
    }
    case "quiet": return `${count(t.QUIET.watches, "hour")}, each for one thing: mend ${t.QUIET.mend.hull} hull (${t.QUIET.mend.times === 1 ? "once" : `${t.QUIET.mend.times} times`}), refit a card, clear a Jammed card, or break up a ship of her deck, which mends ${t.QUIET.strip.hull}.${lastRow(g, s, row)}`;
    case "yard": return `parts, one refitted card of each family, hull for ${t.YARD.plates.price} steel each, and a card struck off.${lastRow(g, s, row)}`;
    default: return "";
  }
}
const lastRow = (g: Ship, s: Run, row: number): string => (s.hard === "hard" && row === g.run.rows(s) && (g.table.ACTS[s.act]!.mends ?? 1) < 1 ? " So near to him no more than half of the hull she lacks can be mended." : "");

function chartLines(g: Ship, s: Run, r: RunSeen, all: boolean): string[] {
  const rows = g.run.rows(s), end = { kind: "end", id: s.chart.end }, out: string[] = [];
  let lanes = new Set(r.course.nexts.length > 0 ? r.course.nexts : r.course.next === null ? [] : [r.course.next]);
  for (let row = s.at + 1; row <= rows; row++) {
    const then = new Set<number>();
    for (const l of [...lanes].sort()) {
      const q = s.chart.rows[row - 1]![l]!, to = row < rows ? [...g.on(s.chart, row - 1, l)].sort() : [];
      for (const x of to) then.add(x);
      const sign = row === s.at + 1 && r.course.next === l ? " [NEXT]" : row === s.at + 2 && r.course.after === l ? " [THEN]" : "";
      // What is two stops off has to be chosen now, so it is told in full; the rest by its name.
      const full = all || row <= s.at + 2, name = stopName(g, s, q), brief = q.kind === "signal" ? `: ${g.table.SIGNALS[q.signal!]!.name}` : q.kind === "wreck" ? `: ${stopText(g, s, q, row).split(/,| lies/)[0]}` : "";
      out.push(`${stopId(row, l)}${sign} ${q.kind === "captain" ? "Captain " : ""}${name}${full ? `: ${stopText(g, s, q, row)}` : brief}${to.length > 0 ? ` -> ${to.map((x) => stopId(row + 1, x)).join(", ")}` : " -> the end of the act"}`);
    }
    lanes = then;
  }
  const last = g.table.ACTS.length - 1, holder = g.run.holds(s, last);
  out.push(`End of the act: ${stopName(g, s, end)}: ${all || s.at + 2 > rows ? stopText(g, s, end, rows + 1) : dot(g.run.captain(end.id, s.left, s.lost).does ?? g.run.captain(end.id, s.left, s.lost).about)}`);
  if (s.act < last) out.push(`Behind him lies ${g.table.ACTS[s.act + 1]!.name}. The last captain of the run is ${g.run.captain(holder, s.left, s.lost).name}.`);
  return out;
}

// ---------------------------------------------------------------------------
// A stop.

/** What lies behind a line of the list, in the page's box for it. */
function offerSays(g: Ship, s: Run, r: RunSeen, o: Choice): string {
  const [verb = "", arg = ""] = o.key.split(":"), n = Number(arg), h = s.here!, refits = (id: string): string => cardLine(g, g.run.refitted(id)), price = (id: string): number | undefined => [...(h.stock ?? []), ...(h.goods ?? [])].find((x) => x.id === id)?.price;
  switch (verb) {
    case "card": return arg === "none" ? "" : thingLine(g, h.offer![n]!);
    case "part": return thingLine(g, h.one!.parts[n]!);
    case "crew": return `they mend ${h.one!.crew} hull, and stay behind`;
    case "pick": {
      const choice = g.table.SIGNALS[h.signal!]!.choices[arg]!, { costs, gives } = g.table.told(choice, g.fight.ROAD.trades, (id) => cardName(g, id)), what = choice[2] as { readonly card?: unknown; readonly part?: unknown }, id = what.card !== undefined ? h.card : what.part !== undefined ? h.part : null;
      return `${costs}. ${gives}.${id == null ? "" : ` It is ${id in g.run.PARTS ? partLine(g, id) : cardLine(g, id)}`}`;
    }
    case "refit": return refits(arg);
    case "strip": return `an hour; mends ${g.table.QUIET.strip.hull}, and the card is out of her deck`;
    case "clear": return "an hour; one Jammed card is out of her deck";
    case "mend": return `an hour; mends ${g.table.QUIET.mend.hull}`;
    case "strike": return h.stock === undefined ? "the card is out of her deck for good" : s.want.strike === arg ? "" : `${h.strike} steel; the card is out of her deck for good`;
    case "keep": { const f = h.finds![n]!; return `${paid(f.hull)}; ${thingLine(g, (f.part ?? f.card)!)}`; }
    case "leave": return "";
    case "further": return s.want.further ? "" : `it will cost ${r.further} hull, and what comes is seen when it is paid for`;
    case "look": return `${r.further} hull, and it can't be taken back`;
    case "buy": return s.want.buys?.includes(arg) ? "" : `${price(arg)} steel; ${thingLine(g, arg)}`;
    case "build": return `${h.rebuild} steel; ${cardLine(g, s.wrecked[n]!)}`;
    case "plates": return n === 0 ? "" : `${h.plates} steel each`;
    case "place": { const was = s.sits[n]; return was == null ? "free" : `${partName(g, was)} comes off and stays behind`; }
    case "next": return r.course.nexts.includes(n) && s.ordered !== null && n !== s.ordered ? `she is turned off her way: ${g.table.TURNED.hull} hull` : "";
    case "sail": return r.course.next === null ? `on to the end of the act: ${stopName(g, s, { kind: "end", id: s.chart.end })}` : `on to ${stopId(s.at + 1, r.course.next)}: ${stopName(g, s, s.chart.rows[s.at]![r.course.next]!)}. All that is chosen here is done, and can't be taken back`;
    case "undo": return "takes back the last choice";
    default: return "";
  }
}
const ASKS: Readonly<Record<string, string>> = { card: "Take a card, or none", pick: "Choose one", refit: "Which card is made better?", strike: "Which card goes out of her deck?" };

function here(g: Ship, s: Run, r: RunSeen, offers: readonly Choice[]): string[] {
  const h = s.here!, w = s.want, out: string[] = [], name = (id: string): string => (id in g.run.PARTS ? partName(g, id) : cardName(g, id));
  if (h.won !== undefined) {
    const prev = s.log.at(-1), who = prev?.id === undefined ? "" : (g.run.lineup(prev.id)?.name ?? ""), won = h.won, steel = won.steel ?? 0;
    out.push(`${won.away ? `${who} got away` : prev?.kind === "fight" ? "All of them are beaten" : `${who} is beaten`}. She has ${s.hull} hull${steel > 0 ? `; ${steel} steel is aboard already` : ""}${(won.mended ?? 0) > 0 ? `; ${won.mended} hull mended` : ""}${(won.prizes?.length ?? 0) > 0 ? `; taken: ${list(won.prizes!.map((id) => g.called(id, g.words)))}` : ""}${(won.jammed ?? 0) > 0 ? `; ${count(won.jammed!, "Jammed card")} came into her deck` : ""}.`);
  }
  if (r.stop.kind === "gap") out.push(`${g.table.ACTS[s.act - 1]?.name ?? "The act"} lies behind her.`);
  if (h.signal !== undefined) out.push(`${g.table.SIGNALS[h.signal]!.name}.`);
  if (h.finds !== undefined) out.push(`Any of it, or nothing. She pays for each thing she takes. ${h.finds.slice(0, h.shown).map((f, i) => (f.steel !== undefined ? `${f.steel} steel, hers for nothing` : `${name((f.part ?? f.card)!)}, ${paid(f.hull)}: ${(w.keep as unknown as Readonly<Record<number, boolean>> | undefined)?.[i] === true ? "TAKEN" : "left"}`)).join("; ")}.`);
  if (r.watches !== undefined) out.push(`Hours left: ${r.watches.left} of ${r.watches.of}.${r.roof !== undefined && r.roof < s.of ? ` No more than ${r.roof} hull can be reached here.` : ""}`, ...((w.does?.length ?? 0) === 0 ? [] : [`Done with them: ${w.does!.map((d) => { const [what = "", id = ""] = d.split(":"); return what === "refit" ? `refit ${name(id)}` : what === "strip" ? `break up ${name(id)}` : what; }).join(", ")}.`]));
  if (h.stock !== undefined && r.roof !== undefined && r.roof < s.of) out.push(`No more than ${r.roof} hull can be reached here.`);
  // What she has not the steel for stands in no line of the list, and the page shows it with its price all the same.
  const dear = [...(h.stock ?? []), ...(h.goods ?? [])].filter((x) => !offers.some((o) => o.key === `buy:${x.id}`));
  if (dear.length > 0) out.push("She has not the steel for:", ...dear.map((x) => `- ${name(x.id)}: ${x.price} steel; ${thingLine(g, x.id)}`));
  if (h.stock !== undefined && !offers.some((o) => o.key.startsWith("strike:"))) out.push(`To strike a card off costs ${h.strike} steel.`);
  const chosen = [...(w.card === undefined ? [] : [w.card === null ? "no card" : name(h.offer![w.card]!)]), ...(w.one === undefined || w.one === null ? [] : [w.one === "crew" ? "his crew" : w.one === "none" ? "no part" : name(h.one!.parts[Number(w.one.slice(5))]!)]), ...(w.pick === undefined ? [] : [`"${g.table.SIGNALS[h.signal!]!.choices[w.pick]![0]}"`]), ...((w as { readonly refit?: string }).refit === undefined ? [] : [`refit ${name((w as { readonly refit: string }).refit)}`]), ...(w.strike === undefined ? [] : [`strike off ${name(w.strike)}`]), ...(w.buys ?? []).map((id) => `buy ${name(id)}`), ...(w.builds ?? []).map((i) => `build ${name(s.wrecked[i]!)}`), ...(w.plates ? [`mend ${w.plates} hull`] : [])];
  if (chosen.length > 0) out.push(`Chosen: ${chosen.join(", ")}.`);
  const seats = r.seats;
  for (const [i, id] of (seats?.come ?? []).entries()) { const b = seats!.places[i]; out.push(b == null ? `All six bays are full: one part of hers comes off for ${partName(g, id)}. Which bay?` : `${partName(g, id)} hangs at ${bayName(g, b)}: ${g.words.hung(id, b).text}`); }
  if (r.asks !== null) out.push(dot(`Still to be chosen: ${r.asks === "one" ? `${h.one!.parts.length > 1 ? "one part, or none" : h.one!.parts.length === 1 && h.one!.crew > 0 ? "his part, or his crew, or neither" : h.one!.parts.length === 1 ? "his part, or none" : "his crew, or none"}` : r.asks === "place" ? "the bay of the new part" : r.asks === "course" ? (r.course.next === null ? "the next stop" : `the stop after ${stopId(s.at + 1, r.course.next)}`) : ASKS[r.asks]}`));
  return out;
}

function stopScreen(g: Ship, kept: Kept, offers: readonly Choice[], all: boolean): string[] {
  const s = kept.run, r = g.run.see(s), then = r.then, act = g.table.ACTS[s.act]!, out: string[] = [], where = s.at < 1 ? (s.act === 0 ? "She sets out." : `The way into ${act.name} is open.`) : `She lies at ${stopId(s.at, s.way.at(-1) ?? 0)}, stop ${s.at} of ${r.rows}: ${stopName(g, s, r.stop)}.`;
  out.push(`${g.words.title}, ${s.hard === "hard" ? "Hard" : "Regular"}. Act ${s.act + 1}, ${act.name}. ${where}`, "");
  out.push(`SHE: hull ${s.hull} of ${s.of}, steel ${s.steel}.${then.hull !== s.hull || then.steel !== s.steel ? ` With what is chosen: hull ${then.hull}, steel ${then.steel}.` : ""}`, `Deck, ${count(s.deck.length, "card")}: ${counted(s.deck.map((id) => cardName(g, id)))}.`);
  for (const [b, id] of s.sits.entries()) if (id !== null) out.push(`Part, ${bayName(g, b)}: ${partName(g, id)}: ${g.words.hung(id, b).text}`);
  if (s.next.length > 0) out.push("The next fight begins with one more of them, already behind her.");
  const told = here(g, s, r, offers);
  if (told.length > 0) out.push("", "HERE", ...told);
  if (all || (s.act === 0 && s.at < 1)) out.push("", "HER CARDS", ...[...new Set(s.deck)].map((id) => `${cardLine(g, id)}${g.run.REFITTED[id] === undefined ? "" : ` Refitted: ${cardLine(g, g.run.REFITTED[id]!)}`}`));
  const ground = g.words.ground[s.act];
  out.push("", `THE MAP. A stop is its row and its lane; -> says which it leads to.${ground === undefined ? "" : ` In every fight here: ${ground}`}`, ...chartLines(g, s, r, all));
  const near = all ? s.chart.rows.slice(s.at) : s.chart.rows.slice(s.at, s.at + 2), kinds = [...new Set(near.flat().flatMap((q) => (q.kind === "fight" ? (g.fight.FOES_OF[q.id!] ?? []).map((x) => x[1]) : [])))];
  if (kinds.length > 0) out.push("", "WHO FIGHTS THERE", ...kinds.map((k) => `${g.called(k, g.words)}: ${g.words.kinds[k]?.text ?? ""}`));
  out.push("", "WHAT CAN BE DONE. Type the words before the colon, one of those between the strokes; the number will do for the first command of a call.", ...joined(offers.filter((o) => o.listed).map((o) => [o, offerSays(g, s, r, o)])));
  if (!offers.some((o) => o.key === "sail")) out.push(`She can't go yet: ${r.asks === null ? "she can't pay for that" : "something is still to be chosen"}.`);
  return out;
}

function endScreen(g: Ship, s: Run): string[] {
  const last = s.log.at(-1), who = last?.id === undefined ? "" : g.run.lineup(last.id)?.name ?? "";
  return [`${g.words.title}. THE RUN IS ${s.end === "won" ? "WON" : "LOST"}. Act ${s.act + 1}, stop ${s.at}${who === "" ? "" : `, against ${who}`}.`, `Hull ${s.hull} of ${s.of}, steel ${s.steel}. Deck: ${counted(s.deck.map((id) => cardName(g, id)))}. Parts: ${list(s.parts.map((id) => partName(g, id))) || "none"}.`, "There is nothing more to do."];
}

export function screenOf(g: Ship, kept: Kept, all: boolean): string {
  const s = kept.run, f = inFight(s), offers = offersOn(g, kept), lines = s.place === "end" ? endScreen(g, s) : f !== null ? fightScreen(g, s, f, offers, all) : stopScreen(g, kept, offers, all);
  const rest = all && f !== null ? ["", "THE MAP", ...chartLines(g, s, g.run.see(s), true)] : [];
  return [...(all ? [...rulesText(g, s.hard), ""] : []), ...lines, ...rest].map((l) => l.replace(/\u00a0/g, " ")).map((l) => (/^[a-z]/.test(l) && !/^\d/.test(l) ? big(l) : l)).join("\n");
}
