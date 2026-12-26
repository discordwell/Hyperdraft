// What lies between two fights, as the page holds it (page.ts): the keys of the deck in words, the building ahead, and the pages where
// something is chosen. The sentences are the game's own (content/words.ts, content/says.ts, content/events.ts).

import { only, some } from "../../../protocol/src/only.ts";
import type { Thing } from "../../../protocol/src/page.ts";
import type { Does, Pid, Seen } from "./game.ts";
import { costOf } from "./page-fight.ts";
import type { AtStop, Building, Choosing, Face, Key, Offer, Offered, PidPlace } from "./page.ts";
import { deckNames, idOf, stopName } from "./words.ts";

type InDeck = { readonly id: string; readonly level: number };
/** A key: what it costs, what it does, and what it is tuned. `deck`: with which keys it would stand, for one that counts them. */
export function keyOf(p: Pid, { id, level }: InDeck, deck: readonly InDeck[], tuned = true): Key {
  const { words: w } = p.words, of = (n: number): Face => only<Face>({ cost: costOf(p.door.costOf(id, n)), says: w.card(id, n).text });
  return only<Key>({ name: p.client.cardName(id, level), ...of(level), comes: p.door.comesTo(id, level, deck) ?? undefined, better: tuned && w.more(id, level) ? of(level + 1) : undefined });
}
/** The keys of the deck. `asked`: those that can be picked now, each as its act calls it. */
export function deckKeys(p: Pid, deck: Seen["deck"], asked?: { readonly of: readonly string[]; readonly tuned: boolean }): readonly Key[] {
  const names = deckNames(p, deck);
  return deck.filter((c) => asked === undefined || asked.of.includes(c.uid)).map((c) => {
    const { name, first } = names(c.uid), key = keyOf(p, c, deck, asked?.tuned);
    return only<Key>({ id: c.uid, ...key, name: asked === undefined ? key.name : name, like: first === c.uid ? undefined : first });
  });
}
export const thingOf = (p: Pid, id: string): Thing => ({ name: p.words.words.name(id), says: p.words.words.artifactWords(id) });
const kindOf = (p: Pid, kind: string): Thing => { const { name, says } = p.words.STOPS[kind]!; return { name, says }; };

/** What is still ahead in the building, floor by floor. */
export function buildingOf(p: Pid, o: Seen): Building {
  const ahead = o.chart.stops.filter((x) => x.been === "ahead"), from = o.chart.stops.find((x) => x.id === o.chart.at), name = (id: string): string => stopName(p, o, id);
  return {
    // From the street the stairs lead to every door of the first floor.
    next: (from === undefined ? ahead.filter((x) => x.row === 0).map((x) => x.id) : from.next).map(name),
    stops: [...ahead].sort((a, b) => a.row - b.row).map((x) => only<Building["stops"][number]>({ id: name(x.id), floor: p.says.floorOf(o.act, x.row), kind: kindOf(p, x.kind).name, to: some(x.next.map(name)), hidden: x.kind === "unknown" ? true : undefined })),
    kinds: [...new Map(ahead.map((x) => [x.kind, x])).values()].map(({ kind, pays }) => ({ ...kindOf(p, kind), ...(pays === null || pays.cards === 0 ? {} : { pays: `A key${pays.artifact ? " and a thing to take up" : ""} afterwards.` }) })),
  };
}

/** What it mends now where that is less than it `says`, for nobody has more rungs than whole ladders; none where that is why it can't be done. */
const mendsNow = (o: Seen, says: number | undefined, can: boolean): number | undefined => ((now) => (says === undefined || now >= says || (now === 0 && !can) ? undefined : now))(o.healthMax - o.health);

/** Any page but that of a fight. */
export function placeOf(p: Pid, o: Seen, floor: number): PidPlace {
  const { page } = o, { says, words: w } = p;
  /** The id of what takes it, where something does now. */
  const act = (is: (a: Does) => boolean): string | undefined => { const a = o.legal.find(is); return a === undefined ? undefined : idOf(a.key); };
  const shut = (why: string | null): string | undefined => (why === null ? undefined : (w.SHUT[why] ?? why));
  if ("ask" in page) {
    if (page.ask === "pick") return { place: "work", choose: `${w.PICKS[page.why]!.ask} ${w.PICKS[page.why]!.gone}`, left: page.left, cards: deckKeys(p, o.deck, { of: page.cards, tuned: page.why === "upgrade" }) } satisfies Choosing;
    const { cards, artifacts } = page;
    return cards !== null
      ? ({ place: "reward", choose: `${says.BOARD.offer}, or none.`, offers: cards.map((c) => only<Offer>({ card: keyOf(p, c, [...o.deck, c]), act: act((a) => a.do === "take" && a.card === c.id) })) } satisfies Offered)
      : ({ place: "reward", choose: `${artifacts?.length === 1 ? says.BOARD.find : says.BOARD.finds}, or none.`, rule: "It stands on the piano in every fight from now on.", offers: (artifacts ?? []).map((id) => only<Offer>({ thing: thingOf(p, id), act: act((a) => a.do === "hold" && a.artifact === id) })) } satisfies Offered);
  }
  switch (page.at) {
    case "chart": return { place: "map" };
    case "shop": {
      const time = (x: { readonly price: number; readonly open: boolean; readonly sale?: boolean }): Pick<Offer, "price" | "sale" | "cannot"> => ({ price: x.price, ...(x.sale === true ? { sale: true as const } : {}), ...(x.open ? {} : { cannot: "there is no time for it" }) });
      const ware = (id: string): string | undefined => act((a) => a.do === "buy" && a.id === id), { removal } = page;
      return {
        place: "shop", page: "shop", ...kindOf(p, "shop"),
        offers: [
          ...page.cards.map((c) => only<Offer>({ card: keyOf(p, c, [...o.deck, c]), act: ware(c.id), ...time(c) })), ...page.artifacts.map((a) => only<Offer>({ thing: thingOf(p, a.id), act: ware(a.id), ...time(a) })),
          ...page.odd.map((x) => only<Offer>({ thing: { name: w.words.name(x.id), says: x.words }, act: ware(x.id), ...time({ price: x.price, open: x.open }) })),
          ...(removal === null ? [] : [only<Offer>({ thing: { name: says.KEYS.out, says: says.TELLS.out }, act: act((a) => a.do === "remove"), ...time(removal) })]),
        ],
      } satisfies AtStop;
    }
    case "rest": return {
      place: "stop", page: "rest", ...kindOf(p, "rest"),
      offers: page.offers.map((x) => {
        // As the page counts it: as often as there is time for it, and something left to mend.
        const does = p.book.rest?.find((r) => r.id === x.id)?.does ?? [], takes = does.find((u) => u.v === "pay")?.n, mends = does.find((u) => u.v === "heal")?.n;
        const times = takes === undefined || !x.open ? 0 : Math.min(Math.floor(o.gold / takes), mends === undefined ? Infinity : Math.ceil((o.healthMax - o.health) / mends));
        return only<Offer>({ thing: { name: says.RESTS[x.id] ?? x.id, says: x.words }, act: act((a) => a.do === "rest" && a.id === x.id), mends: mendsNow(o, mends, x.shut === null), times: times > 1 ? times : undefined, cannot: shut(x.shut) });
      }),
    } satisfies AtStop;
    case "event": {
      const story = p.events[page.id]!;
      return {
        place: "stop", page: "event", name: w.words.name(page.id), says: story.says,
        offers: [
          ...page.choices.map((c) => {
            const named = [...c.pays, ...c.gives].flatMap((u): NonNullable<Offer["named"]>[number][] => {
              const id = String(u["id"]);
              return u.v === "gain" ? [{ thing: thingOf(p, id) }] : u.v === "card" ? [{ card: keyOf(p, { id, level: Number(u["up"] ?? 0) }, [...o.deck, { id, level: 0 }], false) }] : [];
            });
            return only<Offer>({ name: story.named[c.id]!, act: act((a) => a.do === "choose" && a.id === c.id), costs: c.price === "" ? undefined : c.price, gains: c.gain === "" ? undefined : c.gain, named: some(named), mends: mendsNow(o, c.gives.find((u) => u.v === "heal")?.["n"] as number | undefined, c.shut === null), cannot: shut(c.shut) });
          }),
          only<Offer>({ thing: { name: says.KEYS.walk, says: says.TELLS.walk }, act: act((a) => a.do === "leave") }),
        ],
      } satisfies AtStop;
    }
    case "end": {
      const lost = o.tally.lostTo;
      return { place: "over", won: page.won, ending: [page.won ? `${w.ENDINGS.won}. The run is won. ${says.cleared(floor)}` : `${w.ENDINGS.lost}. The run is lost. ${says.onFloor(floor)}${lost === null ? "" : `, to ${w.GROUP_NAMES[lost] ?? lost}`}.`] };
    }
    default: return { place: "stop", page: "on", name: "On the stairs", says: "The way goes on.", offers: [] };
  }
}
