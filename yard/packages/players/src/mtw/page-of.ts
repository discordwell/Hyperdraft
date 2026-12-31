// Makes the page of a session (page.ts) out of the game: what its own pages are drawn from, and nothing of what they hide.

import { only, some } from "../../../protocol/src/only.ts";
import { fightOf } from "./game.ts";
import type { Fight, Mtw } from "./game.ts";
import { cardName } from "./names.ts";
import { isRule } from "./wiki.ts";
import { betweenOf, calendarOf, laterOf, listOf, thingOf } from "./page-between.ts";
import { fightPart, rowsOf, triedOf } from "./page-fight.ts";
import type { Act, FightPage, MtwPage, Thing, Tried } from "./page.ts";
import { stateOf, undoOn } from "./store.ts";
import type { Way } from "./store.ts";
import { offersOn } from "./words.ts";
import type { Offer } from "./words.ts";

export type PageOptions = {
  /** How many things have been done in the run. */ readonly line?: number;
  /** His whole list, the calendar and the rules, wherever he is. */ readonly all?: boolean;
  /** What each way to relocate somebody would do, too, and each pair for a card that takes two of a long row: there are up to a hundred of them. */ readonly moves?: boolean;
};
/** How it goes, and what the game's own words mean: the page says the second wherever one points at such a word. */
const saysAll = (g: Mtw, kind: "rule" | "term"): readonly Thing[] => g.ask.pages.filter((p) => p.kind === kind && (kind === "term" || isRule(p))).map((p) => ({ name: p.title, says: p.text }));

function actsOf(g: Mtw, way: Way, f: Fight | null, offers: readonly Offer[], moves: boolean): readonly Act[] {
  const back = undoOn(g, way);
  return offers.map((o) => {
    const plays = f !== null && f.over === null && o.kind !== "end" && o.kind !== "overtime" && o.kind !== "undo" && (o.listed || (moves && o.other === true));
    return only<Act>({ id: o.id, says: o.words, kind: o.kind, card: o.uid, unlisted: o.listed ? undefined : true, undoes: o.kind === "undo" && back !== null ? back.named.words : undefined, tried: plays ? triedOf(g, f, o.key.slice(2)) : undefined });
  });
}

/** The page of a moment. */
export function mtwPage(g: Mtw, way: Way, { line, all = false, moves = false }: PageOptions = {}): MtwPage {
  const s = stateOf(way), o = g.engine.observe(s), f = fightOf(g, s), { page } = o, at = "at" in page ? page.at : null;
  return only<MtwPage>({
    version: 1, line,
    run: only<MtwPage["run"]>({
      act: o.act, acts: o.acts, difficulty: o.difficulty, patience: { now: f?.patience ?? o.health, most: o.healthMax }, money: Number(o.gold), wears: o.artifacts.map((a) => thingOf(g, a.id)), bag: some(o.own.bag.map((id) => thingOf(g, id))), later: some(laterOf(g, o)),
      deck: o.deck.length, list: all ? listOf(g, o) : undefined, crossed: all ? some(o.own.crossed.map((c) => cardName(g, c))) : undefined,
      starts: ((n) => (o.own.people === "cards" && n > 0 ? g.joins.startsOf(n, o) : undefined))(o.deck.filter((c) => g.joins.whoOf(c.id) !== null).length),
    }),
    at: f !== null ? fightPart(g, f, "at" in page && page.at === "fight" ? page.rank : "") : betweenOf(g, s, o),
    acts: actsOf(g, way, f, offersOn(g, way, o), moves), map: at === "chart" || (all && at !== "end") ? calendarOf(g, s, o) : undefined, rules: all ? saysAll(g, "rule") : undefined, words: all ? saysAll(g, "term") : undefined,
  });
}

/** What one act would do now: a button of the turn's end with both rows as the board has them then, or anything else with both buttons after it. */
export type TriedPage = { readonly act: string; readonly tried: Tried; readonly rows?: Pick<FightPage, "room" | "row"> };
export function triedPage(g: Mtw, f: Fight, o: Offer): TriedPage {
  const key = o.key.slice(2), sums = g.read.ahead(f)!;
  if (o.kind === "end" || o.kind === "overtime") {
    const late = o.kind === "overtime", { end, night } = fightPart(g, f, "");
    return { act: o.words, tried: late ? { night: night! } : { end: end! }, rows: rowsOf(g, f, late ? sums.night : sums.end, late) };
  }
  const w = g.read.tried(f, key), then = w.over === null ? g.read.ahead(w) : null;
  return only<TriedPage>({ act: o.words, tried: triedOf(g, f, key, true), rows: then === null ? undefined : rowsOf(g, w, then.end, false) });
}
