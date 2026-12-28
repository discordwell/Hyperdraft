// Makes the page of a session (page.ts) out of the game: what its own page is drawn from, and nothing of what that hides.

import { only, some } from "../../../protocol/src/only.ts";
import { PAGE_VERSION } from "../../../protocol/src/page.ts";
import type { Word } from "../../../protocol/src/page.ts";
import { cardName, inFight, pageOf } from "./game.ts";
import type { CardInDeck, Fight, Hold, Page, RunState, Seen } from "./game.ts";
import { actName, atChart, chartOf, choiceOf } from "./page-between.ts";
import { fightOf } from "./page-fight.ts";
import type { HoldAct, HoldPage, HoldPlace, HoldRun, Part } from "./page.ts";
import { groupName, inDeck, whoIs } from "./things.ts";
import { idOf, offersOn } from "./words.ts";
import type { Offer } from "./words.ts";

export type PageOptions = {
  /** How many things have been done in the run. The first page of a run has the rules on it: whoever plays did not see the run begin. */
  readonly line?: number;
  /** Everything: the rules, every part, person and arm with its words, and what lies ahead, wherever she is. */
  readonly all?: boolean;
  /** What was done last, in words, where it can be taken back. */
  readonly undoes?: string | null;
};

/** The rules, for whoever sees the game for the first time. */
function rulesOf(h: Hold): Word[] {
  const { crate, dark, drift, stowing, least } = h.engine.RULES as Record<"crate" | "dark" | "drift" | "stowing" | "least", number>, { relights } = h.book.numbers, { whole, page: { words } } = h;
  return [
    "HOLD FAST. You are a living freight ship, bringing containers to Viviston, a city under siege. The run is three acts, each a chart of stops with one ship across its end; win the last fight and it is won. At 0 blood it is lost.",
    `The run: Viviston begins with ${words.BAR.lights.line(whole)} Each container you deliver puts ${relights === 1 ? "one" : relights} more on. The darker the city, the larger each ship's first blow of a turn. When none is left each day turns one black, and with all ${whole} black the city has fallen and the run is lost. The last fight is a battle over the lights: break the flagship or light all ${whole}, and you have won.`,
    `The chart: of a fight it tells how many ships wait and whose they are, of a prison ship nothing but that it is harder, and by name only who lies across the end of the act. ${words.PARTS.ages}`,
    "Containers are thrown, stood before a bay, and pay at docks. Each takes a cubicle, and so does each part that joins you: with none free, something is cut loose. Your parts are a deck of hands. Wounds and what hands grew are gone after a fight; lost blood is not.",
    "A turn: the free places are filled with hands from the top of your deck, and the ships show what they will do. Each hand acts once: take hold of something, change to something else, take something out of another hand, throw what it holds, or hit, if its words say so. What it took hold of this turn it can throw next turn at the earliest. Letting go is free, but after that the hand does nothing more this turn. Putting what a hand holds before another bay is free.",
    "Grip is how hard a hand holds, and for how many turns: as the turn ends a ship loses that much hull, a wound gets that much smaller, and then the hand has 1 grip less; at 0 it lets go. A hand can also hold a hand that holds something: that one then loses no grip as the turn ends, but the one on top does, and its own grip is not on the ship. Several hands may hold the same thing, and a hand that holds something takes hold of nothing else before it lets go. Pull: with that much grip on it a ship is caught. It does not strike, it can be put before a bay to take what comes there, and it can be thrown if it was caught when the last turn ended too.",
    `A blow goes to one of your five bays. One thing stands before a bay: a second one put there changes places with it. What stands before that bay stops as much as its number (a ship: its hull) and loses that much; the rest gets through. It opens a wound, which bleeds its number at every end of a turn until hands have closed it, or, if the blow is blunt, takes the blood at once. A missile is a blow that takes a turn to land: a hand can take it, and throw it. A container (${crate}) taken out of its cubicle stands before that bay, or goes to the unguarded bay that is struck hardest.`,
    `Throwing: all hands on a thing throw it together, and can do no more that turn. What is thrown and the ship it hits both lose the smaller of their two numbers; a container or wreck is gone after it. In the turn in which the last ship breaks, the containers thrown at a ship come back whole. A ship at 0 hull breaks and leaves a wreck, in the strongest hand on it, or adrift. What nobody holds drifts for ${drift} turns more and is gone.`,
    `Stowing puts a held container or wreck into a free cubicle: the hand is empty then, with ${stowing} grip less, and stays a turn. What your hands hold and your cubicles have when the fight ends is yours: each wreck gives one thing, a part, blood or a container.`,
    `As a turn ends, in this order: hands squeeze what they hold; wounds bleed; if no ship is left you have won, and a wreck of this turn that no hand has waits for one more turn, in which nothing bleeds; missiles land, then each ship not caught does what it showed; hands tire by 1; empty hands go among the spent, which become the deck when it is out. A hand that holds stays, so one fewer is drawn. Nothing takes your places below ${least}. From turn ${dark} on, each turn puts out a light, but in the last battle the lights go by their own rule.`,
  ].map((says) => ({ says }));
}

function runOf(h: Hold, obs: Seen, f: Fight | null, all: boolean): HoldRun {
  const { siege: { harder, next }, lights } = obs, there = f === null, special = obs.arms.filter((a) => a !== "plain");
  /** In a fight "c1" is a container, and a part has the number of its hand. */
  const hands = f === null ? null : new Map([...f.arms, ...f.deck, ...f.gone, ...f.later, ...(f.flown ?? []), ...f.things.flatMap((x) => x.card ?? [])].map((c) => [c.uid, c.id]));
  const part = (c: CardInDeck): Part => (hands === null ? inDeck(h, c, all) : only<Part>({ ...inDeck(h, c, all), id: hands.get(c.uid) }));
  return only<HoldRun>({
    act: obs.act, acts: obs.acts, actName: actName(h, obs.act), day: obs.day, difficulty: obs.difficulty === "hard" ? "hard" : "regular",
    health: { now: obs.blood, most: obs.bloodMax }, lights, larger: harder, largerAt: next === null ? undefined : { lights: next.lights, larger: next.harder },
    money: there ? obs.containers : undefined, cubicles: there ? { free: Math.max(0, obs.racks.free), all: obs.racks.all, parts: obs.racks.parts } : undefined,
    begins: there ? some([...new Set(obs.begins)].map((b) => { const n = obs.begins.filter((x) => x === b).length; return `${h.page.beginWords[b] ?? b}${n > 1 ? `. ${h.page.words.CHART.times.line(n).replace(/\.$/, "")}` : ""}`; })) : undefined,
    // In a fight they are her hands, and she has those of the deck beside them when she asks for everything.
    deck: there || all ? { n: obs.deck.length, cards: obs.deck.map(part) } : undefined,
    away: there ? some(obs.out.map(({ card, back, brings }) => ({ name: cardName(h, card), back, ...(brings === "" ? {} : { says: brings }) }))) : undefined,
    aboard: there || all ? some(obs.people.map((p) => whoIs(h, p.id, all))) : undefined,
    arms: there ? obs.arms.length : undefined, otherArms: there || all ? some(special.map((a) => whoIs(h, a, all))) : undefined,
  });
}

/** Its last page: what the words over the ship and beside the city say (look/ending.tsx). */
function endOf(h: Hold, obs: Seen, { won, arrived }: Extract<Page, { kind: "end" }>): string {
  const { END } = h.page.words, carried = won ? arrived : obs.containers, { lostTo = null } = obs.tally;
  return [
    `${(won ? END.won : obs.lights <= -h.whole ? END.fallen : END.lost).toUpperCase()}${won ? `, on day ${obs.day}` : `, ${END.where(obs.act, obs.day)}`}.`, ...(won || lostTo === null ? [] : [END.lostLine(groupName(h, lostTo, obs.difficulty), null)]),
    ...(carried > 0 ? [`${(won ? END.arrived : END.carried)(carried)}.`] : []), `${END.lights(obs.lights)}.`, `The run is ${won ? "won" : "lost"}.`,
  ].join(" ");
}

function placeOf(h: Hold, obs: Seen, page: Page, offers: readonly Offer[]): HoldPlace {
  const keys = offers.map((o) => o.key);
  switch (page.kind) {
    case "fight": return fightOf(h, obs, page);
    case "chart": return atChart(obs, page, keys, idOf);
    case "end": return { place: "over", won: page.won, ending: [endOf(h, obs, page)] };
    default: return choiceOf(h, obs, page, keys, idOf);
  }
}

/** The page of a moment. */
export function holdPage(h: Hold, state: RunState, o: PageOptions = {}): HoldPage {
  const f = inFight(state), all = o.all === true, first = !all && o.line === 0;
  // In a fight the lights and her blood are the fight's: the run has them as they were when it began.
  const obs = h.run.observe(f === null ? state : { ...state, lights: f.lights, blood: f.blood, bloodMax: f.max }), page = pageOf(obs), offers = offersOn(h, state, obs);
  h.page.speaksOf(obs.deck);
  // The page has the fight without what it hides: no dice, and the deck in no order.
  const seen = f === null || page.kind !== "fight" ? null : page.fight;
  const acts = offers.map(({ key, words, listed, other }) => only<HoldAct>({ id: idOf(key), says: words, alike: listed || other === true ? undefined : true, unlisted: other, ends: key === "f:end" ? true : undefined }));
  return only<HoldPage>({
    version: PAGE_VERSION, form: all ? "all" : "new", line: o.line,
    calls: { health: "blood", foeHealth: "hull", money: "containers", fight: "fight", better: "better", discard: "spent" },
    run: runOf(h, obs, seen, all), at: placeOf(h, obs, page, offers),
    acts: [...acts, ...(o.undoes == null ? [] : [{ id: idOf("undo"), says: "undo", undoes: o.undoes }])],
    map: page.kind === "chart" || (all && page.kind !== "end") ? chartOf(h, obs, page.kind === "chart") : undefined,
    hint: first ? "show --all prints these again, with every part, person and stop in full." : undefined,
    words: all || first ? rulesOf(h) : undefined,
  });
}
