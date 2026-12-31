// What lies between two fights, as the page holds it (page.ts): his list, the calendar, and the pages where something is chosen. The sentences are the game's own (content/words.ts, client/says.ts).

import { only, some } from "../../../protocol/src/only.ts";
import { big } from "../hold/say.ts";
import type { Does, Mtw, RunState, Seen, Use } from "./game.ts";
import { cardName, stopName } from "./names.ts";
import type { Between, Calendar, CardOn, Line, Offer, Thing } from "./page.ts";
import { deckNames, idOf } from "./words.ts";

/** The game's words with one full stop behind them: some have theirs already. */
const stop = (x: string): string => `${x.replace(/\.$/, "")}.`;

type InDeck = { readonly id: string; readonly level: number };
/** A card with the number that will count, with whatever he wears in it. `offered`: with what of his it has to do, where the page has that number on it. */
export function cardOn(g: Mtw, o: Seen, { id, level }: InDeck, { better = true, offered = false } = {}): CardOn {
  const adds = g.faces.addsOf(o), of = (n: number) => ((x) => only<{ cost: number; says: string }>({ cost: x.cost ?? undefined, says: x.text }))(g.faces.faceOf(id, n, 0, adds)), who = g.joins.whoOf(id);
  const rarity = g.words.RARITIES[who === null ? g.words.words.card(id, level).rarity : ({ white: "common", executive: "uncommon", owner: "rare" } as const)[g.people.PEOPLE[who]!.rung]];
  return only<CardOn>({ name: cardName(g, { id, level }), ...of(level), rarity, better: better && g.words.words.more(id, level) ? of(level + 1) : undefined, works: offered ? some(worksWith(g, o, { card: id, tier: level })) : undefined });
}
type Asked = Parameters<Mtw["goes"]["together"]>[0];
/** What of his this has to do with, by name: the small number on whatever is on offer. */
const worksWith = (g: Mtw, o: Seen, it: Asked): readonly string[] => [...new Set([...o.deck.filter((c) => g.goes.together(it, { card: c.id, tier: c.level })).map((c) => cardName(g, c)), ...o.artifacts.filter((a) => g.goes.together(it, { thing: a.id })).map((a) => g.words.words.name(a.id))])];
export const thingOf = (g: Mtw, id: string): Thing => ((t) => ({ name: t.name, says: t.text }))(g.faces.thingOf(id));

/** His list, a line for what is the same in all. */
export function listOf(g: Mtw, o: Seen, only_?: readonly string[], better = true): readonly Line[] {
  const names = deckNames(g, o);
  return g.says.linesOf(o.deck, [], o.own.started).filter((l) => only_ === undefined || l.uids.some((uid) => only_.includes(uid))).map((l) => only<Line>({ ...cardOn(g, o, l, { better }), name: names(l.uid).name, n: l.n > 1 ? l.n : undefined, rests: l.rests }));
}

/** The act's calendar: every appointment with its hour, who is there and what it pays, and where one can go from it. */
export function calendarOf(g: Mtw, s: RunState, o: Seen): Calendar {
  const map = g.says.mapIn(o), sign = g.says.signsOf(o), city = g.cities.CITIES[g.cities.cityOf(o.chart)]!, boss = g.people.GROUPS[o.chart.boss]?.foes[0] ?? "", name = (id: string): string => stopName(s, id);
  return only<Calendar>({
    city: city.name, land: city.land === undefined ? undefined : { name: city.land.name, says: city.land.says }, day: g.cities.DAYS[o.act - 1]!, sight: o.own.roams ? g.words.ROAMS : o.chart.at === null ? city.sight : undefined,
    boss: { name: g.people.PEOPLE[boss]!.name, says: g.people.PEOPLE[boss] === undefined ? "" : g.fightSays.jobOf(boss, 1, 1) },
    stops: [...map.stops].filter((x) => x.been !== "passed").sort((a, b) => a.row! - b.row! || a.col! - b.col!).map((x) => ((at) => only<Calendar["stops"][number]>({
      id: name(x.id), hour: at.hour, name: at.what, kind: map.kinds[x.kind] ?? x.kind, says: x.says ?? "", to: some(map.paths.filter(([from]) => from === x.id).map(([, to]) => name(to))), open: map.next?.includes(x.id) === true ? true : undefined, been: x.been === "taken" ? true : undefined,
    }))(sign(x.id))),
  });
}

/** What a choice of an encounter takes or gives, in words: a sum with what is said under it, somebody with what they do, a gamble both ways with its odds. */
function dealt(g: Mtw, o: Seen, u: Use, quits: boolean): readonly string[] {
  const { says, words: w, people: { PEOPLE } } = g, id = String(u["id"]), who = String(u["who"]), job = (): string => g.fightSays.jobOf(who, 1, 0, 0), plain = stop(w.words.words([u]));
  if (u.v === "chance") {
    const of = Number(u["of"]), side = (odds: number, uses: readonly Use[]): string => `${odds}%: ${uses.length === 0 ? "Nothing" : uses.flatMap((x) => dealt(g, o, x, quits)).join(" ")}`;
    return [side(of, u["win"] as readonly Use[]), side(100 - of, u["lose"] as readonly Use[])];
  }
  if (says.SUMS[u.v] !== undefined) return [`${plain}${typeof u["full"] === "number" ? ` ${w.onlyMissing(Number(u["n"]))}` : ""}${says.WHEN[u.v] === undefined ? "" : ` (${says.WHEN[u.v]!(u, o.healthMax)})`}`];
  if (u.v === "signs" || u.v === "quits") return [`${Number(u["n"] ?? 1) > 1 ? `${String(u["n"])} × ` : ""}${PEOPLE[who]!.name}${u.v === "quits" ? " goes home" : ""}: ${job()} ${says.comesTo(o.own, u.v === "quits", quits)}`];
  if (u.v === "lends") return [`${PEOPLE[who]!.name}: ${job()} ${w.awaySays(Number(u["fights"]))}`];
  if (u.v === "piece" || u.v === "strip") return [`${u.v === "strip" ? "Off comes " : ""}${w.words.name(id)}: ${thingOf(g, id).says}`];
  if (u.v === "card" || u.v === "back") { const level = u.v === "card" ? Number(u["up"] ?? 0) : Number(u["level"]) + (w.words.more(id, Number(u["level"])) ? 1 : 0), c = cardOn(g, o, { id, level }, { better: false }); return [`${Number(u["n"] ?? 1) > 1 ? `${String(u["n"])} × ` : ""}${c.name} (${c.cost ?? "-"}): ${c.says}${u.v === "back" ? ` ${w.COMES.back}` : ""}`]; }
  if (u.v === "office") return [`A fight, now: ${says.officeSays(String(u["group"]))}.`];
  return [plain];
}

/** Any page but that of a fight. */
export function betweenOf(g: Mtw, s: RunState, o: Seen): Between {
  const { page } = o, { words: w, says, joins: j, people: { PEOPLE } } = g, act = (is: (a: Does) => boolean): string | undefined => { const a = o.legal.find(is); return a === undefined ? undefined : idOf(a.key); }, shut = (why: string | null): string | undefined => (why === null ? undefined : (w.SHUT[why] ?? "You can't do it now."));
  const wear = (id: string, is: (a: Does) => boolean, more: object = {}): Offer => only<Offer>({ act: act(is), name: w.words.name(id), thing: thingOf(g, id), says: [g.says.putsOn(g.gear.wornOf(o.artifacts), id)], ...more }), leave = (name: string, is: (a: Does) => boolean): Offer => only<Offer>({ act: act(is), name });
  const wearing = (v: string): readonly { readonly id: string; readonly n: number }[] => says.wearing(o.artifacts, v);
  if ("ask" in page) {
    switch (page.ask) {
      case "offer": {
        if (page.cards === null) return { place: "wear", title: "Before you go out", says: ["Take one thing to wear."], offers: [...(page.artifacts ?? []).map((id) => wear(id, (a) => a.do === "hold" && a.artifact === id)), leave("Leave it", (a) => a.do === "decline")] };
        const pays = wearing("gold"), heals = wearing("heal"), brim = heals.length > 0 && o.health >= o.healthMax, got = o.own.got, all = page.gold + pays.reduce((n, x) => n + x.n, 0), back = page.mended + (brim ? 0 : heals.reduce((n, x) => n + x.n, 0));
        return { place: "reward", title: w.QUIET.title, says: [
          ...(all > 0 ? [`+$${all}${pays.map((x) => ` (${w.words.name(x.id)} $${x.n})`).join("")}`] : []), ...o.own.settled.filter((x) => x.n !== 0).map((x) => `${w.LATER[x.by] ?? ""} ${x.n < 0 ? "−" : "+"}$${Math.abs(x.n)}`),
          ...got.flatMap(({ gives, ids }) => (gives === "card" ? ids.map((id) => `${w.words.name(id)}+ ${w.NEW}`) : ids.length === 0 ? [] : [w.betterNow(ids.map((id) => w.words.name(id)))])), ...o.own.back.map((id) => `${w.words.name(id)} ${w.BACK}`),
          ...(back > 0 ? [`${back} patience back${heals.map((x) => ` (${w.words.name(x.id)} ${brim ? "up to " : ""}${x.n})`).join("")}`] : []), w.QUIET.first,
        ], offers: [...page.cards.map((c) => only<Offer>({ act: act((a) => a.do === "take" && a.card === c.id), name: cardName(g, c), card: cardOn(g, o, c, { offered: true }) })), leave("None of them", (a) => a.do === "pass")] };
      }
      case "joins": {
        const has = o.deck.flatMap((c) => j.whoOf(c.id) ?? []);
        return { place: "joins", title: "One of them goes on your list.", says: [g.seats.withOneMore(has.length + 1, o), g.seats.offNext(o)].filter((x) => x !== ""), offers: [
          ...page.from.map((who) => ((also) => only<Offer>({ act: act((a) => a.do === "join" && a.who === who), name: PEOPLE[who]!.name, card: { ...cardOn(g, o, { id: j.cardOfWho(who), level: 0 }, { offered: true }), says: `${g.fightSays.jobOf(who, 1, 0, 0)}${j.alsoSays(who)}` }, says: also === "" ? undefined : [stop(big(also))] }))(g.seats.alsoHas(who, has.filter((x) => x === who).length))), leave("Nobody", (a) => a.do === "done")] };
      }
      case "gear": {
        const some_ = [...new Set([...g.gear.finds(page, o.own.bag), ...o.own.bag])];
        return { place: "mirror", title: "The mirror", says: some_.length === 0 ? [] : ["Each hangs beside the mirror until he puts it on."], offers: [...some_.map((id) => wear(id, (a) => a.do === "wear" && a.id === id)), leave("Go on", (a) => a.do === "done")] };
      }
      case "pick": {
        const asks = w.PICKS[page.another === true ? "change" : page.why], won = ["unknown", "ride"].includes(o.chart.stops.find((x) => x.id === o.chart.at)?.kind ?? "") ? g.events.wonHere(o.chosen.at(-1)) : undefined;
        return { place: "list", title: `${won === undefined ? "" : `${won} `}${asks.ask}`, says: [asks.gone, ...(page.price > 0 ? [`It costs $${page.price}.`] : []), ...(page.left > 1 ? [`${page.left} to pick.`] : [])], list: listOf(g, o, page.cards, page.why === "upgrade") };
      }
      default: return { place: "chairs", title: "Who comes along" };
    }
  }
  switch (page.at) {
    case "chart": return { place: "map", title: w.WAY.name };
    case "shop": {
      const price = (x: { readonly price: number; readonly open: boolean; readonly sale?: boolean }): object => ({ price: x.price, ...(x.sale === true ? { sale: true } : {}), ...(x.open ? {} : { cannot: w.SHUT["pay"] }) }), ware = (id: string) => (a: Does): boolean => a.do === "buy" && a.id === id;
      return { place: "shop", title: w.STOPS.shop.name, says: [...(w.SALES[o.act - 1] === undefined ? [] : [w.SALES[o.act - 1]!]), ...wearing("price").map((x) => `${w.words.name(x.id)} −${Math.round(-x.n * 100)}%`)], offers: [
        ...page.cards.map((c) => only<Offer>({ act: act(ware(c.id)), name: cardName(g, c), card: cardOn(g, o, c, { offered: true }), ...price(c) })), ...page.artifacts.map((x) => wear(x.id, ware(x.id), price(x))),
        ...(page.removal === null ? [] : [only<Offer>({ act: act((a) => a.do === "remove"), name: "Cross a line off your list", says: [w.PICKS.remove.gone, w.ONE_LINE], ...price(page.removal) })]), leave("Go on", (a) => a.do === "leave")] };
    }
    case "rest": {
      const last = says.lastNight(o), bed = last ? w.LAST_NIGHT.says : g.cities.CITIES[g.cities.cityOf(o.chart)]?.land?.bed;
      return { place: "bed", title: w.STOPS.rest.name, ...(bed === undefined ? {} : { says: [bed] }), offers: [
        ...says.restsShown(page.offers).map((x) => only<Offer>({ act: act((a) => a.do === "rest" && a.id === x.id), name: says.restName(x.id, last), says: x.gives > 0 ? [`+${x.gives} patience.${x.mends < x.gives ? ` ${w.onlyMissing(x.mends)}` : ""}`] : [w.REST_SAYS[x.id] ?? `${x.words}.`.replace(/\.\.$/, ".")], cannot: shut(x.shut) })), leave("Go on", (a) => a.do === "leave")] };
    }
    case "encounter": return { place: "encounter", title: w.words.name(page.id), says: [page.says], offers: [
      ...page.options.filter(() => page.done === null).map((x) => only<Offer>({ act: act((a) => a.do === "choose" && a.id === x.id), name: x.word, says: [...x.pays, ...x.gives].flatMap((u) => dealt(g, o, u, x.pays.some((q) => q.v === "quits") || x.gives.some((q) => q.v === "quits"))), cannot: shut(x.shut) })),
      ...(page.done?.cards ?? []).map((c): Offer => ({ name: cardName(g, c), card: cardOn(g, o, c) })), leave(`${page.leave.charAt(0)}${page.leave.slice(1).toLowerCase()}`, (a) => a.do === "leave")] };
    case "seam": {
      const owner = g.people.GROUPS[o.chart.boss]?.foes[0] ?? "";
      return { place: "bus", title: `${w.WAY.seam} to ${g.cities.DAYS[o.act] ?? ""}`, says: [`${PEOPLE[owner]?.name}: "${w.MENTORS[o.act - 1]}"`, ...(w.RIDES[o.act] === undefined ? [] : [w.RIDES[o.act]!]), ...(page.mends > 0 ? [`The ride gives you ${page.mends} patience back`] : []), ...(o.own.people === "cards" ? [`${j.TUNE.seats[o.act]} seats in your row from here on`] : [])], offers: [leave("Go on", (a) => a.do === "on")] };
    }
    case "end": return { place: "over", title: w.ENDINGS[page.won ? "won" : "lost"].title, says: page.won ? [w.wonBy(o.own.signed.length, o.difficulty === "hard", o.own.biggest)] : [w.farOf(o.act, g.cities.CITIES[g.cities.cityOf(o.chart)]?.name ?? "", o.own.signed.length), w.ENDINGS.lost.says] };
    default: return { place: page.at, title: page.at };
  }
}
/** What of the bar over every page still comes, or goes. */
export function laterOf(g: Mtw, o: Seen): readonly Thing[] {
  const { words: w } = g;
  return [
    ...o.own.later.map(({ by, n, left }) => ({ name: w.LATER[by] ?? "", says: w.laterSays(n, left) })), ...Object.entries(o.own.soon).map(([rule, n]) => ({ name: "Your next fight", says: stop(w.words.words([{ v: "soon", rule, n }])) })),
    ...o.own.due.map((x) => ({ name: w.LATER[x.by] ?? "", says: stop(w.words.words([{ v: "due", ...x }])) })), ...o.own.away.map(({ id, left }) => ({ name: w.words.name(id), says: w.awaySays(left) })),
  ];
}
