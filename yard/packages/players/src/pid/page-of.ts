// Makes the page of a session (page.ts) out of the game: what its own page is drawn from, and nothing of what that hides.

import { only } from "../../../protocol/src/only.ts";
import { PAGE_VERSION } from "../../../protocol/src/page.ts";
import type { Word } from "../../../protocol/src/page.ts";
import { fightOf, floorIn } from "./game.ts";
import type { Fight, Pid, RunState, Seen } from "./game.ts";
import { buildingOf, deckKeys, placeOf, thingOf } from "./page-between.ts";
import { bookPage, fightPart, triedOf } from "./page-fight.ts";
import type { PidAct, PidPage, PidRun } from "./page.ts";
import { stateOf, undoOn } from "./store.ts";
import type { Way } from "./store.ts";
import { offersOn } from "./words.ts";

export type PageOptions = {
  /** How many things have been done in the run. The first page of a run has the rules on it: whoever plays did not see the run begin. */
  readonly line?: number;
  /** Everything: the rules in full, the whole deck in its words, who they are, and the building ahead, wherever they are. */
  readonly all?: boolean;
};

/** The clock's own words, and with them what the wiki answers to "What happens if it turns noon in the middle of a fight?". */
const ONE_MORE = "every fight that begins from then on has one more of them. One already begun is not touched.";
/** The rules, for whoever sees the game for the first time. `all`: every word of them with all that its page says, and not its first line alone. */
function rulesOf(p: Pid, all: boolean): readonly Word[] {
  const top = p.acts * p.says.TO_AN_ACT;
  const lines = [
    `PUT IT DOWN. Two movers carry a piano up a house of 40 floors, by the stairs. ${p.says.HOUSE(0).line} This run is the first ${top} of them: the lift on floor ${p.says.floorOf(1, p.says.TO_AN_ACT - 1)} is halfway, and once the piano is round the corner on floor ${top} it is won.`, ...["u:win", "u:carry", "u:doors"].map((id) => bookPage(p, id, true).join(" ")),
    `Doors and rests take minutes, and so does every turn of a fight, ${p.turnMinutes} of them. Up to the lift there is time till ${p.says.hourOf(1)}, and after it till ${p.says.hourOf(2)}. At that hour people come home: ${ONE_MORE}`,
  ];
  return [
    ...lines.map((says) => ({ says })), { name: "A fight", says: bookPage(p, "u:fight", all).join("\n") }, { name: "A key", says: bookPage(p, "u:key", all).join(" ") }, { name: "Undo", says: bookPage(p, "u:undo", all).join(" ") },
    // What is new after the lift each fight says itself, where it comes.
    ...(all ? [{ name: "The afternoon", says: bookPage(p, "u:afternoon", true).join("\n") }] : []),
    ...p.pages.filter((x) => x.kind === "term").map((t) => ({ name: t.title, says: all ? bookPage(p, t.id, true).join(" ") : bookPage(p, t.id, false)[0]! })),
  ];
}

/** The bar over every page. A turn of a fight takes its minutes when the fight is won, and they are off the bar at once. */
function runOf(p: Pid, state: RunState, o: Seen, f: Fight | null, all: boolean): PidRun {
  const left = f === null ? o.gold : Math.max(0, o.gold - (f.turn - 1) * p.turnMinutes), floor = floorIn(p, state), over = p.run.ended(state) !== null;
  return only<PidRun>({
    act: o.act, difficulty: o.difficulty === "hard" ? "hard" : "regular", floor, where: floor === 0 ? p.says.HOUSE(0).title : p.says.onFloor(floor), health: { now: f === null ? o.health : p.beam.health(f), most: o.healthMax },
    // The page of a run that is over shows no clock.
    money: over ? undefined : left, clock: over ? undefined : p.says.till(left, o.act), noon: !over && left === 0 ? `People have come home at ${p.says.hourOf(o.act)}: ${ONE_MORE}` : undefined,
    relics: o.artifacts.map((a) => thingOf(p, a.id)), deck: { n: o.deck.length, ...(all ? { cards: deckKeys(p, o.deck) } : {}) },
  });
}

function actsOf(p: Pid, way: Way, o: Seen, f: Fight | null): readonly PidAct[] {
  const back = undoOn(p, way), stuck = f === null ? [] : p.outcomes.outcomesOf(f).blocked;
  return offersOn(p, way, o).map(({ id, key, words, listed, several }) => only<PidAct>({
    id, says: words, ends: key === "f:end" ? true : undefined, several, alike: listed || several === true ? undefined : true, undoes: back !== null && key === "undo" ? back.named.words : undefined,
    tried: f !== null && /^f:(play|lift):/.test(key) ? triedOf(p, f, key.slice(2), stuck) : undefined,
  }));
}

/** The page of a moment. */
export function pidPage(p: Pid, way: Way, { line, all = false }: PageOptions = {}): PidPage {
  const state = stateOf(way), o = p.client.engine.observe(state), f = fightOf(o), { page } = o, first = !all && line === 0, at = "at" in page ? page.at : null;
  return only<PidPage>({
    version: PAGE_VERSION, form: all ? "all" : "new", line,
    calls: { health: "rungs", foeHealth: "want", money: "minutes", relics: "things on the lid", fight: "fight", energy: "black keys", better: "tuned", discard: "discard pile" },
    run: runOf(p, state, o, f, all), at: f === null ? placeOf(p, o, floorIn(p, state)) : fightPart(p, f, "group" in page ? (p.words.GROUP_NAMES[page.group] ?? "") : "", all),
    acts: actsOf(p, way, o, f), map: at === "chart" || (all && at !== "end") ? buildingOf(p, o) : undefined,
    hint: first ? "show --all prints these again in full, with your deck, everybody here and the building ahead." : undefined, words: all || first ? rulesOf(p, all) : undefined,
  });
}
