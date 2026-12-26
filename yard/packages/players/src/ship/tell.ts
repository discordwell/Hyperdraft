// The screen in words, out of a page and nothing else: what the page's type (page.ts) does not hold cannot be told here.

import type { AheadCaptain, AtStop, Chart, Offer, ShipAct, ShipCard, ShipPage, Stop } from "./page.ts";
import { big, count, counted, dot, list } from "./say.ts";

const of = <T>(xs: readonly T[] | undefined): readonly T[] => xs ?? [];
const names = (xs: readonly { readonly name: string }[]): string[] => xs.map((x) => x.name);

/** A card without its name. What every game here calls common is plain in this one. */
export const cardIs = (c: ShipCard): string => `${c.rarity === undefined ? "" : `${c.rarity === "common" ? "plain" : c.rarity}, `}${c.family === undefined ? "" : `${c.family}, `}costs ${count(Number(c.cost), "order")}. ${c.says}`;
export const cardLine = (c: ShipCard): string => `${c.name}: ${cardIs(c)}`;
/** A card or a part with its words. */
const itIs = ({ card, thing }: Pick<Offer, "card" | "thing">): string => (card !== undefined ? cardIs(card) : thing !== undefined ? `a part. ${thing.says}` : "");

// ---------------------------------------------------------------------------
// The map

function captain(c: AheadCaptain): string {
  if (c.health === undefined) return dot(c.says);
  const has = c.has === undefined ? "" : c.has === "the last ship" ? " He has the deck and the parts of the last ship you lost." : " He has what she left behind.";
  return `hull ${c.health}. ${dot(c.says)}${has} Parts: ${of(c.parts).map((p) => `${p.name} (${p.says.replace(/\.$/, "")})`).join("; ") || "none"}. Deck: ${counted(of(c.deck))}. ${c.pays!.money === undefined ? "" : `Pays ${c.pays!.money} steel; `}${c.pays!.says}`;
}
/** What the page tells of a stop beside its name. */
function stopIs({ far, says, fight: f, captain: c, signal, wreck: w }: Stop): string {
  if (f !== undefined) return `${f.comes.map((x) => `${x.after === 0 ? "there from the start" : `after turn ${x.after}`}: ${counted(x.names)}`).join("; ")}. Pays ${f.pays.money} steel${f.pays.mends === undefined ? "" : `, mends ${f.pays.mends}`}, and one of three cards, all ${f.pays.family}, or none.`;
  if (c !== undefined) return captain(c);
  if (signal !== undefined) return far === true ? signal.name : `${signal.name}. ${of(signal.choices).map((x) => `"${x.name}": ${x.costs}. ${x.gives}.`).join(" ")}`;
  if (w !== undefined) {
    const lies = w.name ?? `${w.money} steel`;
    return far === true ? lies : `${lies} lies there${w.name === undefined ? "" : `, for ${w.hull} hull: ${itIs(w)}`}${w.looks === undefined ? "" : ` One can look further in, for ${list(w.looks.map(String))} hull: what comes is seen when it is paid for.`}`;
  }
  return says ?? "";
}

export function chart(m: Chart): string[] {
  const row = (x: Stop): string => {
    const sign = m.course?.next === x.id ? " [NEXT]" : m.course?.then === x.id ? " [THEN]" : "", is = stopIs(x);
    return `${x.id}${sign} ${x.kind === "captain" ? "Captain " : ""}${x.name}${is === "" ? "" : `: ${is}`}${x.to === undefined ? " -> the end of the act" : ` -> ${x.to.join(", ")}`}`;
  };
  return [...m.stops.map(row), `End of the act: ${m.end.name}: ${captain(m.end.captain)}`, ...(m.behind === undefined ? [] : [`Behind him lies ${m.behind.act}. The last captain of the run is ${m.behind.last}.`])];
}

// ---------------------------------------------------------------------------
// A stop

/** What stands beside an act. */
function beside(o: Offer): string {
  if (o.crew !== undefined) return `they mend ${o.crew} hull, and stay behind`;
  if (o.gives !== undefined) return `${o.costs}. ${o.gives}.${o.card !== undefined ? ` It is ${cardLine(o.card)}` : o.thing !== undefined ? ` It is ${o.thing.name}: ${o.thing.says}` : ""}`;
  if (o.look !== undefined) return o.look.now === true ? `${o.look.hull} hull, and it can't be taken back` : `it will cost ${o.look.hull} hull, and what comes is seen when it is paid for`;
  if (o.turned !== undefined) return `she is turned off her way: ${o.turned} hull`;
  if (o.each !== undefined) return `${o.each} steel each`;
  if (o.off !== undefined || o.free === true) return o.off === undefined ? "free" : `${o.off} comes off and stays behind`;
  const takes = o.hours !== undefined ? "an hour" : o.price !== undefined ? `${o.price} steel` : o.paid === true ? "paid for already" : o.hull !== undefined ? `${o.hull} hull` : "";
  const does = o.mends === undefined ? (o.says ?? "") : `mends ${o.mends}${o.says === undefined ? "" : `, and ${o.says}`}`;
  return [takes, itIs(o), o.makes === undefined ? "" : cardLine(o.makes), does].filter((x) => x !== "").join("; ");
}

function here(at: AtStop, hull: number, acts: readonly ShipAct[]): string[] {
  const out: string[] = [], { won, hours } = at, roof = at.roof === undefined ? "" : `No more than ${at.roof} hull can be reached here.`;
  if (won !== undefined) {
    out.push(`${won.over === "away" ? `${won.who ?? ""} got away` : won.over === "all" ? "All of them are beaten" : `${won.who ?? ""} is beaten`}. She has ${hull} hull${won.money === undefined ? "" : `; ${won.money} steel is aboard already`}${won.mended === undefined ? "" : `; ${won.mended} hull mended`}${won.taken === undefined ? "" : `; taken: ${list(won.taken)}`}${won.jammed === undefined ? "" : `; ${count(won.jammed, "Jammed card")} came into her deck`}.`);
  }
  if (at.behind !== undefined) out.push(`${at.behind} lies behind her.`);
  if (at.signal !== undefined) out.push(`${at.signal}.`);
  if (at.finds !== undefined) out.push(`Any of it, or nothing. She pays for each thing she takes. ${at.finds.map((f) => (f.money !== undefined ? `${f.money} steel, hers for nothing` : `${f.name}, ${f.hull === undefined ? "paid for already" : `${f.hull} hull`}: ${f.taken === true ? "TAKEN" : "left"}`)).join("; ")}.`);
  if (hours !== undefined) out.push(`Hours left: ${hours.now} of ${hours.most}.${roof === "" ? "" : ` ${roof}`}`, ...(hours.done === undefined ? [] : [`Done with them: ${hours.done.join(", ")}.`]));
  else if (roof !== "") out.push(roof);
  const dear = at.offers.filter((o) => o.cannot !== undefined);
  if (dear.length > 0) out.push("She has not the steel for:", ...dear.map((o) => `- ${o.name}: ${beside(o)}`));
  if (at.strike !== undefined && !acts.some((a) => /^(back:)?strike:/.test(a.id))) out.push(`To strike a card off costs ${at.strike} steel.`);
  if (at.chosen !== undefined) out.push(`Chosen: ${at.chosen.join(", ")}.`);
  for (const x of of(at.hangs)) out.push(x.bay === undefined ? `All six bays are full: one part of hers comes off for ${x.name}. Which bay?` : `${x.name} hangs at ${x.bay}: ${x.says}`);
  if (at.asks !== undefined) out.push(dot(`Still to be chosen: ${at.asks}`));
  return out;
}

function stop({ run: r, map }: ShipPage, at: AtStop, acts: readonly ShipAct[]): string[] {
  const m = map!, deck = r.deck!, out: string[] = [], lies = at.id === undefined ? (r.act === 1 ? "She sets out." : `The way into ${r.actName} is open.`) : `She lies at ${at.id}, stop ${r.day} of ${r.stops}: ${at.name}.`;
  out.push(`${top(r)}. ${lies}`, "", `SHE: hull ${r.health.now} of ${r.health.most}, steel ${r.money}.${at.then === undefined ? "" : ` With what is chosen: hull ${at.then.health}, steel ${at.then.money}.`}`, `Deck, ${count(deck.n, "card")}: ${counted(names(deck.cards))}.`, ...parts(r));
  for (const x of of(r.begins)) out.push(`The next fight begins with ${x}.`);
  const told = here(at, r.health.now, acts), cards = [...new Map(deck.cards.filter((c) => c.says !== undefined).map((c) => [c.name, c])).values()];
  if (told.length > 0) out.push("", "HERE", ...told);
  if (cards.length > 0) out.push("", "HER CARDS", ...cards.map((c) => `${cardLine(c)}${c.better === undefined ? "" : ` Refitted: ${cardLine(c.better)}`}`));
  out.push("", `THE MAP. A stop is its row and its lane; -> says which it leads to.${m.ground === undefined ? "" : ` In every fight here: ${m.ground}`}`, ...chart(m));
  if (m.foes !== undefined) out.push("", "WHO FIGHTS THERE", ...m.foes.map((x) => `${x.name}: ${x.says}`));
  const offers = new Map(at.offers.map((o) => [o.act, o]));
  out.push("", LIST, ...joined(acts.map((a) => ({ act: a, says: a.undoes !== undefined ? `takes back ${a.undoes}` : offers.has(a.id) ? beside(offers.get(a.id)!) : "" }))));
  if (!acts.some((a) => a.id === "sail:")) out.push(`She can't go yet: ${at.asks === undefined ? "she can't pay for that" : "something is still to be chosen"}.`);
  return out;
}

// ---------------------------------------------------------------------------
// The whole

export const top = (r: ShipPage["run"]): string => `${r.game}, ${r.difficulty === "hard" ? "Hard" : "Regular"}. Act ${r.act}, ${r.actName}`;
export const parts = (r: ShipPage["run"]): string[] => of(r.relics).map((p) => `Part, ${p.bay === undefined ? "" : `${p.bay}: `}${p.name}: ${p.says}`);

export const LIST = "WHAT CAN BE DONE. Type the words before the colon, one of those between the strokes; the number will do for the first command of a call.";
/** Lines "3-5. Gun at port bow / port middle / port stern: ...": acts that differ only in where they go to and come to the same. */
export function joined(all: readonly { readonly act: ShipAct; readonly says: string; readonly at?: string }[]): string[] {
  const out: { from: number; to: number; words: string; head: string; says: string }[] = [];
  for (const [i, { act, says, at = "" }] of all.entries()) {
    const last = out.at(-1), to = act.to ?? "", head = act.says.slice(0, act.says.length - to.length), spot = at === "" ? "" : ` (${at})`;
    if (last !== undefined && to !== "" && last.head === head && last.says === says) { last.to = i + 1; last.words += ` / ${to}${spot}`; } else out.push({ from: i + 1, to: i + 1, words: `${act.says}${spot}`, head, says });
  }
  return out.map((x) => `${x.from === x.to ? x.from : `${x.from}-${x.to}`}. ${x.words}${x.says === "" ? "" : `: ${x.says}`}`);
}

/** The rules: those of a name stand under it. */
const rules = ({ words }: ShipPage): string[] => of(words).flatMap(({ name, says }, i, all) => (name === undefined ? [says] : [...(all[i - 1]?.name === name ? [] : [`${name}:`]), `- ${says}`]));

function over({ run: r }: ShipPage, at: { readonly won: boolean; readonly against?: string }): string[] {
  return [`${r.game}. THE RUN IS ${at.won ? "WON" : "LOST"}. Act ${r.act}, stop ${r.day}${at.against === undefined ? "" : `, against ${at.against}`}.`, `Hull ${r.health.now} of ${r.health.most}, steel ${r.money}. Deck: ${counted(names(r.deck!.cards))}. Parts: ${list(names(of(r.relics))) || "none"}.`, "There is nothing more to do."];
}

/** The screen of a page. It takes the page and nothing else, which is what keeps the two alike. */
export function tell(page: ShipPage): string {
  const { at, line, hint } = page, all = page.form === "all", listed = page.acts.filter((a) => a.alike !== true && a.open !== true);
  // The first page of a run has the rules before it.
  const first = !all && page.words !== undefined ? [...rules(page), `(${hint})`, ""] : [];
  const its = at.place === "over" ? over(page, at) : at.place === "fight" ? [] : stop(page, at, listed);
  return [...first, ...(line === undefined ? [] : [`After line ${line} of the log.`]), ...(all ? [...rules(page), ""] : []), ...its].map((l) => (/^[a-z]/.test(l) ? big(l) : l)).join("\n");
}
