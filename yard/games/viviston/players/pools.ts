// What a run shows of the parts, people and arms there are, for `pnpm yard pools --game viviston` (packages/count/src/walks.ts). Her fights are fought,
// for what she holds as one ends is what she may choose from; one that is lost counts as won and leaves her a third of her blood.

import type { Met, Offer, Pool, Seen } from "../../../packages/count/src/pools.ts";
import { CARD, RARITIES } from "../../../packages/count/src/pools.ts";
import type { How, OwnPools, Walk } from "../../../packages/count/src/walks.ts";
import { book, game, tongue } from "../content/index.ts";
import type { FightDoor } from "../rules/fight-door.ts";
import { runOf } from "../rules/run.ts";
import type { RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import { pilot } from "./run.ts";

const SPARED = 0.3, LONG = 60;
const PERSON = "person", ARM = "arm";
type Laid = Pick<Offer, "from" | "what" | "ids">;

/** What lies before her on this page, each thing to choose from by itself. */
function laidOut(s: RunState): readonly Laid[] {
  const [ask] = s.asks, { place } = s, parts = (from: Offer["from"], cards: readonly { readonly id: string }[]): Laid => ({ from, what: CARD, ids: cards.map((c) => c.id) });
  switch (ask?.ask) {
    case "wrecks": return ask.wrecks.map((w) => parts(ask.rank, w.parts));
    case "parts": return [parts("event", ask.cards)];
    case "aboard": return [{ from: ask.from === "hard" || ask.from === "boss" ? ask.from : "event", what: PERSON, ids: ask.who }];
    case "arm": return [{ from: "boss", what: ARM, ids: ask.kinds }];
    case undefined: break;
    default: return [];
  }
  if (place.at === "port") {
    const goods = place.deals.map((d) => d.goods);
    return [parts("shop", goods.flatMap((g) => (g.kind === "part" ? [g.card] : []))), { from: "shop", what: PERSON, ids: goods.flatMap((g) => (g.kind === "person" ? [g.id] : [])) }];
  }
  return place.at === "graveyard" ? [parts("event", place.things.flatMap((t) => (t.card === null ? [] : [t.card])))] : [];
}

function walk(how: How): Walk {
  let closes = false;
  const door: FightDoor = {
    ...book.door,
    over: (f) => (closes || book.door.over(f) !== null ? "won" : null),
    result(f) {
      const r = book.door.result(f);
      return book.door.over(f) === "won" || r.blood > 0 ? r : { ...r, blood: Math.ceil(SPARED * book.door.health(f).youMax) };
    },
  };
  const run = runOf({ ...book, door }), all = <T>(of: Readonly<Record<string, T>>, is: (x: T, id: string) => boolean): string[] => Object.entries(of).flatMap(([id, x]) => (is(x, id) ? [id] : []));
  const seen = (seed: number): Seen => {
    let s = run.newRun({ seed, difficulty: how.difficulty }), turns = 0, stop = "", open: Offer[] = [], pages = new Set<string>(), end: string = "won";
    const player = pilot(HABITS, how.fought ? "TWO" : "QUICK", seed), offers: Offer[] = [], met: Met[] = [], stops: number[] = [], first = s.deck.length;
    /** It has come aboard: off what lay there, or unasked. */
    const joined = (what: string, id: string): void => {
      const at = open.find((o) => o.what === what && o.ids.includes(id));
      if (at !== undefined) (at.took as string[]).push(id);
      else offers.push({ act: s.act, from: "given", what, ids: [id], took: [id] });
    };
    for (let steps = 0; run.ended(s) === null; steps++) {
      if (steps > 20_000) return { seed, whole: false, end: "does not end", offers, met, stops, deck: { first, last: s.deck.length, better: 0 } };
      // What lay at this stop stays open to its last page, and is laid out once: a part can wait there for another to go overboard.
      const here = `${s.act}:${s.at}:${s.day}`, laid = laidOut(s).filter((o) => o.ids.length > 0), page = JSON.stringify(laid);
      if (here !== stop) [stop, open] = [here, []], pages.clear();
      if (!pages.has(page)) {
        const now = laid.map((o): Offer => ({ ...o, act: s.act, took: [] }));
        open.unshift(...now), offers.push(...now), pages.add(page);
      }
      const key = player(s);
      turns = s.place.at !== "fight" ? 0 : key === "f:end" ? turns + 1 : turns;
      closes = turns > LONG;
      const r = run.step(s, key);
      closes = false;
      if (!r.ok) throw new Error(`seed ${seed}, after ${steps} acts: ${r.why}`);
      for (const e of r.events) {
        if (e.e === "part" && e.what === "joined") joined(CARD, e.id);
        else if (e.e === "person" && e.what === "aboard") joined(PERSON, e.id);
        else if (e.e === "arm") joined(ARM, e.kind);
        else if (e.e === "stop") stops[r.state.act - 1] = (stops[r.state.act - 1] ?? 0) + 1;
        else if (e.e === "fightBegun") met.push({ act: r.state.act, what: e.rank, id: e.group });
      }
      if (r.state.place.at === "signal" && !(s.place.at === "signal" && s.place.id === r.state.place.id)) met.push({ act: r.state.act, what: "event", id: r.state.place.id });
      s = r.state;
    }
    if (run.ended(s) === "lost") end = "the city fell";
    return { seed, whole: end === "won", end, offers, met, stops, deck: { first, last: s.deck.length, better: s.deck.filter((c) => c.level > 0).length } };
  };
  const pools: Pool[] = [
    ...RARITIES.map((r) => ({ what: CARD, group: r, ids: all(book.cards, (c) => c.rarity === r && c.family !== "start") })),
    { what: PERSON, group: "", ids: Object.keys(book.people) }, { what: ARM, group: "", ids: all(book.arms, (_, id) => id !== "plain") },
  ];
  return {
    stock: {
      title: "HOLD FAST", acts: book.numbers.acts, pools, names: Object.fromEntries(pools.flatMap((p) => p.ids.map((id) => [id, tongue.name(id)]))),
      foes: [1, 2, 3].flatMap((act) => (["fight", "hard", "boss"] as const).map((what) => ({ act, what, ids: all(game.content.groups, (g) => g.act === act && g.rank === what) }))).filter((f) => f.ids.length > 0),
    },
    goes: how.fought ? "every fight played" : "her own quick player, who fights every fight",
    run: seen,
  };
}

export const pools: OwnPools = { walk };
