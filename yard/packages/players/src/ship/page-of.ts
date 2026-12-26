// Makes the page of a session (page.ts) out of the game: what its own page is drawn from, and nothing of what that hides.

import { only, some } from "../../../protocol/src/only.ts";
import { PAGE_VERSION } from "../../../protocol/src/page.ts";
import type { Word } from "../../../protocol/src/page.ts";
import { inFight, partName } from "./game.ts";
import type { Run, Seen, Ship } from "./game.ts";
import { fightOf } from "./page-fight.ts";
import { atStop, cardInDeck, cardOf, chartOf } from "./page-between.ts";
import type { Part, ShipAct, ShipPage, ShipPlace, ShipRun } from "./page.ts";
import { count } from "./say.ts";
import { UNDO } from "./store.ts";
import type { Kept } from "./store.ts";
import { bayName, offersOn } from "./words.ts";

export type PageOptions = {
  /** How many things have been done in the run. The first page of a run has the rules on it: whoever plays did not see the run begin. */
  readonly line?: number;
  /** Everything: the rules, every card and part with its words, and all that lies ahead, wherever she is. */
  readonly all?: boolean;
};

const share = (n: number): string => (n < 1 ? "half of" : "all");
/** As the page has it; the game keeps its list of such words to itself (games/broadside/play/grid/board/icons.js `WORDS`). */
const SWING = { name: "Swing", says: "A quarter turn on the spot." };
/** The rules, for whoever sees the game for the first time. */
function rulesOf(g: Ship, hard: Run["hard"]): Word[] {
  const { table: t, words: w } = g, { QUIET, YARD, END, CAPTAIN, JAM, FIGHT, REGULAR } = t, of = t.HULL[hard], easy = hard === "regular", plain = (says: string): Word => ({ says });
  return [
    ...[
      `${w.title.toUpperCase()}. ${w.first}`,
      `The run: three acts (${t.ACTS.map((a) => `${a.name}, ${a.rows} stops`).join("; ")}), a captain at the end of each. Beat the last one and the run is won. She has ${of} hull and keeps what she lost from fight to fight; at 0 the run is lost.`,
      `A won fight mends ${FIGHT.mended + (easy ? REGULAR.mended : 0) || "nothing"}. A captain's yard crew mends ${share(easy ? REGULAR.crew : CAPTAIN.crew)} what the match with him took. At the end of an act ${share(easy ? REGULAR.mends : END.mends)} the hull she lacks is mended. The fight that brings her to ${of * JAM.at} hull or less puts ${count(JAM.brings, "Jammed card")} in the deck. A captain who gets away leaves steel and nothing to choose.`,
      `Cover gives ${count(QUIET.watches, "hour")}: each mends ${QUIET.mend.hull} (${QUIET.mend.times === 1 ? "once" : `${QUIET.mend.times} times`}), refits a card, clears a Jammed card, or breaks up a ship for ${QUIET.strip.hull} hull. A foundry sells hull for ${YARD.plates.price} steel each, parts for ${YARD.price.small} or ${YARD.price.great}, refitted cards for ${Object.values(YARD.cards.price).join(", ")}, and strikes a card off for ${YARD.strike}, ${YARD.more} more each time.`,
      `She is always under way to one stop, and the one after it is ordered too. To turn off to another next stop costs ${t.TURNED.hull} hull. A card she takes is in her first hand of the next fight.`,
    ].map(plain),
    ...w.turn.map((says) => ({ name: "A fight", says })), ...[SWING, g.signs["used"]!].map(({ name, says }) => ({ name: "A fight", says: `${name}: ${says}` })), ...w.match.map((says) => ({ name: "Against a captain", says })),
    plain('Commands are lines of the list at the end of the screen, in its words: act "Gun at port bow; Fire; End turn". Several go in one call, parted by semicolons; it stops where something new is to be seen. Undo takes the last one back, in a fight until End turn or until a card is drawn, at a stop until she goes.'),
  ];
}

/** `v`: her as the fight has her, in one. There her cards lie in its piles, and those of the hand have their words with them. */
function runOf(g: Ship, s: Run, v: Seen | null, all: boolean): ShipRun {
  const part = (id: string, bay: number | undefined): Part => ({ ...(bay === undefined ? {} : { bay: bayName(g, bay) }), name: partName(g, id), says: bay === undefined ? g.words.parts[id]!.text : g.words.hung(id, bay).text });
  const relics = v !== null ? v.me.parts.map((p) => part(p.id, p.bay)) : s.place === "end" ? s.parts.map((id) => part(id, s.sits.includes(id) ? s.sits.indexOf(id) : undefined)) : s.sits.flatMap((id, bay) => (id === null ? [] : [part(id, bay)]));
  // Before the first stop nobody has seen her cards yet.
  const told = all || (s.act === 0 && s.at < 1);
  return only<ShipRun>({
    game: g.words.title, act: s.act + 1, acts: g.table.ACTS.length, actName: g.table.ACTS[s.act]!.name, day: s.at, stops: g.run.rows(s), difficulty: s.hard === "hard" ? "hard" : "regular",
    health: { now: v?.me.hull ?? s.hull, most: v?.me.hullMax ?? s.of }, money: v === null ? s.steel : undefined,
    deck: v !== null ? undefined : { n: s.deck.length, cards: s.deck.map((id) => (told ? cardInDeck(g, id) : { name: cardOf(g, id).name })) },
    relics: some(relics), begins: v === null && s.next.length > 0 ? ["one more of them, already behind her"] : undefined,
  });
}

/** The page of a moment. */
export function shipPage(g: Ship, kept: Kept, o: PageOptions = {}): ShipPage {
  const s = kept.run, f = inFight(s), v = f === null ? null : g.fight.see(f), offers = offersOn(g, kept), all = o.all === true, first = !all && o.line === 0, over = s.place === "end", r = over ? null : g.run.see(s);
  const now = f === null ? null : fightOf(g, s, f, offers, all), against = s.log.at(-1)?.id, who = against === undefined ? undefined : g.run.lineup(against)?.name;
  const at: ShipPlace = r === null ? only<ShipPlace & { place: "over" }>({ place: "over", won: s.end === "won", against: who }) : now !== null ? now.at : atStop(g, s, r, offers);
  const acts = offers.map((c): ShipAct => only<ShipAct>({ id: c.id, says: c.words, who: c.who, to: c.tail === "" ? undefined : c.tail, where: c.where, along: c.along, ends: c.key === "end" ? true : undefined, unlisted: c.listed || !c.key.startsWith("send:") ? undefined : true, alike: c.listed || c.key.startsWith("send:") ? undefined : true, undoes: c.key !== UNDO ? undefined : f === null ? "the last choice" : "the last order", comes: undefined, lies: undefined, ...now?.comes.get(c.key) }));
  const page = only<ShipPage>({
    version: PAGE_VERSION, form: all ? "all" : "new", line: o.line,
    calls: { health: "hull", foeHealth: "hull", energy: "orders", money: "steel", relics: "parts", fight: "fight", better: "refitted", discard: "used", gone: "out for this fight" },
    run: runOf(g, s, v, all), at, acts, map: r === null || (v !== null && !all) ? undefined : chartOf(g, s, r, all),
    named: now === null ? undefined : some(now.named.map((card) => ({ card }))),
    hint: first ? "show --all prints these again, with every card, part and stop in full." : undefined,
    words: all || first ? rulesOf(g, s.hard) : undefined,
  });
  // The game holds some of its words together with a space that does not break.
  return JSON.parse(JSON.stringify(page).replaceAll("\u00a0", " ")) as ShipPage;
}
