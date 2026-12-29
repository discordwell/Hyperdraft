// The screen in words, out of a Page and nothing else: what the page's type (page.ts) does not hold cannot be told here.

import { leavesTold } from "./leaves.ts";
import type { Act, Ask, Beat, Board, Calls, Card, CardOffered, Count, Extra, Fight, Foe, HandCard, Incoming, ActMap, Move, Moves, Offer, Over, Page, Place, Reward, Road, Setting, Shop, Status, Step, Thing, ThingOffered, Unlisted, Word, Work } from "./page.ts";

const capital = (s: string): string => s.slice(0, 1).toUpperCase() + s.slice(1);
const unstopped = (s: string): string => s.replace(/\.$/, "");
const many = (of: Count): string => `${of.now}/${of.most}`;
const of = <T>(xs: readonly T[] | undefined): readonly T[] => xs ?? [];
const word = (x: Word): string => `${x.name === undefined ? "" : `${x.name}: `}${x.says}`;

/** "Jab #1 (1) [boot]", "Whisk #8 (1 Glow, 1/1 follower)"; one that stays in play says so by its kind, "Night Watch (1), Power". */
function head(c: Card, power?: string): string {
  return `${c.name}${c.id === undefined ? "" : ` #${c.id}`}${c.cost === undefined ? "" : ` (${c.cost})`}${of(c.symbols).length === 0 ? "" : ` [${c.symbols!.join(", ")}]`}${power === undefined ? "" : c.kind !== undefined && c.says !== undefined ? `, ${c.kind}` : c.stays === true ? `, ${power}` : ""}`;
}
/** What a card can become: " Upgraded (1): Deal 9 damage." */
const betterSaid = ({ better: b }: Card, calls: Calls): string => (b === undefined ? "" : ` ${head({ name: calls.better, ...b })}: ${b.says}`);
/** A card with its text, or its head alone where the text was told before. */
const cardLine = (c: Card, power?: string): string => `${head(c, power)}${c.says === undefined ? "" : `: ${c.says}`}`;
/** A card that is offered: its head, its rarity and its text. */
const offeredLine = (c: Card, calls: Calls): string => `${head(c, calls.power)}${c.rarity === undefined ? "" : `, ${c.rarity}`}: ${c.says ?? ""}${betterSaid(c, calls)}`;

const thing = ({ card, thing: t }: Partial<CardOffered & ThingOffered>, calls: Calls): string => (card !== undefined ? offeredLine(card, calls) : `${t!.name}: ${t!.says}`);

// ---------------------------------------------------------------------------
// A fight

const status = (s: Status): string => `${s.name}${s.n === undefined ? "" : ` ${s.adds === true ? "+" : ""}${s.n}`}${s.lasts === undefined ? "" : ` (${s.lasts})`}`;

function move(m: Move): string {
  const stop = "stop" in m && m.stop !== undefined ? ` (${m.stop})` : "";
  switch (m.is) {
    case "hidden":
      return `intent hidden${stop}`;
    case "none":
      return "does nothing";
    case "lost":
      return m.says;
    case "idle":
      return `${m.says} does nothing now${m.when === undefined ? "" : ` ${m.when}`}: ${m.why}`;
    case "meant":
      return `intends ${m.says}${m.lands === undefined ? "" : ` (lands as ${m.lands})`}${m.counts === undefined ? "" : ` (${m.counts})`}${m.limit === undefined ? "" : ` (${unstopped(m.limit)})`}${m.stopped === true ? " (you have stopped it)" : stop}${m.or === undefined ? "" : `; ${m.or}`}`;
  }
}

/** "Moves: Swing, then Brace, Bite over and over", the next one marked. With what each does told, which has commas of its own, they are parted by ";". */
function movesTold(m: Moves): string {
  const once = of(m.once), all = [...once, ...m.then].map((x, i) => (m.next === i ? `${x} (next)` : x));
  const [between, before, after] = m.names === true ? [", ", " ", ", "] : ["; ", ", ", "; "];
  const opener = all.slice(0, once.length).join(between), rest = all.slice(once.length);
  const round = m.random === true ? `picks at random from ${rest.join(between)}` : `${rest.join(between)}${before}${rest.length === 1 ? "every turn" : "over and over"}`;
  const tail = m.instead !== undefined ? `; this turn ${m.instead} instead` : m.hidden === true ? "; which is next is not seen" : "";
  return `Moves: ${opener === "" ? "" : `${opener}${before}once${after}then `}${round}${tail}`;
}

function step(s: Step, n: string): string {
  const mark = { lost: "[lost]", "not needed": "[not needed]", done: "[done]", now: "[now] ", later: "      " }[s.state];
  return `  ${mark} ${n}${s.name}: ${[`${s.asks}${s.progress === undefined ? "" : `, ${s.progress}`}${s.with === undefined ? "" : `, with ${s.with}`}`, ...(s.startedBy === undefined ? [] : [`Started by: ${s.startedBy.join("; ")}`]), ...of(s.then)].join(". ")}`;
}

/** Steps numbered along the fight; those open together set in under a line that says so. */
function steps(beats: readonly Beat[]): string[] {
  let n = 0;
  return beats.flatMap((b) => {
    const together = b.steps.length > 1;
    return [...(together ? [b.any === true ? "  Any one of these is enough:" : "  Together, in any order:"] : []), ...b.steps.map((s) => `${together ? "  " : ""}${step(s, `${++n}. `)}${b.opens === undefined ? "" : `. ${b.opens}`}`)];
  });
}

const signed = (n: number): string => (n < 0 ? `\u2212${-n}` : `+${n}`);
/** What such a number is made of, which the page says when it is pointed at and the text in "all": "+0.92: 0.25 for the trick and 0.67 for the spin", and with one thing in it "+0.25 for the trick". */
const whyOf = ({ n, why }: NonNullable<HandCard["adds"]>): string => ((one) => (one !== null && Number(one[1]) === n ? ` ${one[2]}` : `: ${why}`))(/^([\d.]+) (\D*)$/.exec(why));

function foe(e: Foe, { block, foeHealth }: Page["calls"]): string[] {
  const body = e.body ?? (e.health === undefined ? "" : `${foeHealth} ${many(e.health)}`);
  const marks = [...of(e.statuses).map(status), ...of(e.rules).map((r) => `${r.name} (${unstopped(r.says)})`)];
  const does = e.waits !== undefined ? `${unstopped(e.waits)}${e.turn === undefined ? "; next turn" : ""}: ${move(e.move)}` : `${move(e.move)}${e.next === undefined ? "" : `; next turn: ${move(e.next)}`}`;
  const then = e.then === undefined ? "" : `. ${unstopped(e.then.says)}`;
  return [
    `  ${e.name}: ${[body, e.block === undefined ? "" : `${block} ${e.block}`, ...marks].filter((x) => x !== "").join(", ")}; ${does}${then}`,
    ...(e.now === undefined ? [] : [`    ${e.now}`]),
    ...of(e.notes).map((x) => `    ${x}`),
    ...(e.moves === undefined ? [] : [`    ${movesTold(e.moves)}`]),
  ];
}

function incoming(i: Incoming): string {
  const also = of(i.also).map((x) => `; ${x}`).join("");
  if ("unknown" in i) return `Incoming: unknown, ${i.unknown}${also}`;
  const own = of(i.fromHand).map((x) => `${x.damage} from the ${x.card} in your hand`).join(", ");
  return `Incoming: ${i.damage}${own === "" ? "" : ` (${own})`}, ${i.past} ${[i.after, ...of(i.hidden)].join("; ")}${i.and === undefined ? "" : `, and ${i.and}`}${also}`;
}

/**
 * The reason most of the hand's cards cannot be played, when two or more share it. What a card is short of ("4 mana
 * short") is that card's own and never heads the hand: over a hand of several costs it read as short for all.
 */
function shared(hand: readonly HandCard[]): string | undefined {
  const counts = new Map<string, number>();
  for (const { cannot } of hand) if (cannot !== undefined && !/\bshort\b/.test(cannot)) counts.set(cannot, (counts.get(cannot) ?? 0) + 1);
  const best = [...counts].sort((a, b) => b[1] - a[1])[0];
  return best === undefined || best[1] < 2 ? undefined : best[0];
}

function ask(a: Ask, power: string): string[] {
  return [a.says, ...of(a.cards).map((c, i) => `  ${i + 1}. ${c.from === undefined ? "" : `${c.from}: `}${cardLine(c.card, power)}${c.cannot === undefined ? "" : ` [not now: ${c.cannot}]`}`), ...(a.how === undefined ? [] : [`  ${a.how}`])];
}

function fight(f: Fight, page: Page): string[] {
  const { calls } = page, { energy, block, drunk, spends, wild, statuses } = f.you, noted = (x: { readonly n: number; readonly note?: string }): string => `${x.n}${x.note === undefined ? "" : ` (${x.note})`}`;
  const you = [
    ...(energy === undefined ? [] : [energy.adds === true ? `${capital(calls.energy)} ${energy.now}, and a turn adds ${energy.turn === 0 ? "none" : energy.turn}` : `${capital(calls.energy)} ${energy.now}/${energy.turn}`]),
    ...(block === undefined ? [] : [`${calls.block} ${block}`]),
    ...(drunk === undefined ? [] : [`Drunk ${noted(drunk)}`]),
    ...(spends === undefined ? [] : [`Spend limit ${noted(spends)}`]),
    ...(wild === undefined ? [] : [`${wild.now} of ${wild.of} for a wild`]),
    ...of(statuses).map(status),
    ...(f.you.late === undefined ? [] : [f.you.late]),
  ];
  const pointed = of(f.pointed), { comes, room, piles } = f;
  // Who comes in is told once: where the page's own sentence has them, with the blow they come with, the plain line goes.
  const told = comes !== undefined && comes.names.length > 0 && pointed.some((l) => comes.names.every((name) => l.includes(name)));
  const sooner = comes === undefined ? "" : `${comes.sooner === true ? ", or as soon as you clear the room" : ""}${comes.rule === undefined ? "" : ` (${comes.rule})`}${of(comes.first).map((x) => `; next turn ${x.name}: ${move(x.move)}`).join("")}`;
  // Where the game counts no energy, a reason that the whole hand shares is said once, over it.
  const why = energy !== undefined || f.hand.some((h) => h.cannot === undefined) ? undefined : shared(f.hand);
  return [
    `${f.name}, turn ${f.turn}`,
    ...(you.length === 0 ? [] : [`You: ${you.join(", ")}`]),
    ...(f.steps === undefined && f.optional === undefined && f.rival === undefined ? [] : [`${capital(calls.fight)}:`]),
    ...steps(of(f.steps)),
    ...(f.held === undefined ? [] : [`  ${f.held}`]),
    ...(f.optional === undefined ? [] : [`${step(f.optional, "Optional: ")}. Reward: ${f.optional.reward}`]),
    ...(f.rival === undefined ? [] : [f.rival.owe === true ? `  ${f.rival.name}: you owe ${f.rival.filled}. ${f.rival.says}` : `  Rival: ${f.rival.name}: ${f.rival.says} Meter ${f.rival.filled} of ${f.rival.of}${f.rival.stops === undefined ? "" : `. ${f.rival.stops}`}`]),
    "Enemies:",
    ...(f.foes.length === 0 ? ["  none"] : f.foes.flatMap((e) => foe(e, calls))),
    ...(f.hides === undefined ? [] : [`  Why an intent is hidden: ${f.hides}`]),
    ...of(f.caught).map((x) => `  ${x}`),
    ...of(f.down).map((d) => `  ${d.name}: down; gets up as turn ${d.upOnTurn} starts, with ${d.with.now} of ${d.with.most} ${calls.foeHealth}`),
    ...(room !== undefined
      ? [`Scene: ${room.name}; ${room.next === undefined ? move(room.move) : `does nothing this turn; next turn: ${move(room.next)}`}${comes === undefined ? "" : `; then ${comes.says} at the end of the enemy turn${sooner}`}`]
      : comes === undefined || told ? [] : [`At the end of the enemy turn, ${comes.says}${sooner}.`]),
    ...of(f.around),
    ...of(f.goal),
    ...of(f.notes).map((x) => `Note: ${x}`),
    ...(f.incoming === undefined ? [] : [incoming(f.incoming)]),
    ...of(f.here),
    ...Object.values(f.own ?? {}).flat(),
    // On the page they stand in the box of what is told above: "10 health, whatever you do." by itself read as a price paid now.
    ...(pointed.length > 1 ? ["What the page says of that when pointed at:"] : []),
    ...pointed.map((l) => `  ${l}`),
    ...(f.pays === undefined ? [] : [f.pays]),
    ...(page.form === "brief" ? ["(Brief: a card's text shown earlier this encounter is left out; `show` prints every text.)"] : []),
    ...(f.drawn === undefined ? [] : [f.drawn]),
    why !== undefined ? `Hand (${why}):` : f.free === true ? "Hand (a card costs nothing to play, and you can play them all):" : "Hand:",
    ...(f.hand.length === 0 ? ["  empty"] : f.hand.map((h) => `  ${cardLine(h, calls.power)}${betterSaid(h, calls)}${h.adds === undefined ? "" : ` [${h.adds.to} ${signed(h.adds.n)}${page.form === "all" ? whyOf(h.adds) : ""}]`}${of(h.marks).map((x) => ` [${x}]`).join("")}${h.cannot === undefined || h.cannot === why ? "" : ` [cannot play: ${h.cannot}]`}`)),
    ...(f.handMost === undefined ? [] : [`Your hand holds ${f.handMost} cards at most: once it is full nothing more is drawn, and a card made does not reach it.`]),
    ...(f.owed === undefined ? [] : ["Owes you one (once: ask any time on your turn, for nothing; or spend like a card):", ...f.owed.map((x) => `  ${x.name}${x.symbols === undefined ? "" : ` [${x.symbols.join(" ")}]`}: ${x.says ?? ""}${x.cannot === undefined ? "" : ` [cannot ask: ${x.cannot}]`}`)]),
    ...(f.window === undefined ? [] : f.window.length === 0 ? ["Window: empty"] : ["Window:", ...f.window.map((c) => `  ${cardLine(c, calls.power)}`)]),
    // Under their heading the kind is said.
    ...(f.inPlay === undefined ? [] : [`${calls.powers} in play:`, ...f.inPlay.map((c) => `  ${cardLine(c)}${c.twice === true ? " [happens twice]" : ""}`)]),
    `Draw pile: ${piles.draw.n} (${piles.draw.hidden} unseen). ${calls.discard}: ${piles.discard.n}. ${calls.gone}: ${piles.gone.n}.${piles.standing === undefined ? "" : ` ${calls.standing}: ${piles.standing}.`}`,
    ...of(f.also),
    ...(f.asks === undefined ? [] : ask(f.asks, calls.power)),
  ];
}

// ---------------------------------------------------------------------------
// Between fights

/** From how many on, choices that differ in the card alone are told in one line. */
const ALIKE = 4;

/**
 * The lines told once for all that differ in the card alone. Regression (a test player of Mothlight's, 2026-12-23): a dark
 * water that burns a card of your choice took nineteen lines, one for each card of the deck, and its other two ways stood
 * lost among them.
 */
function onceForCards<T extends { readonly line: string; readonly card?: string | undefined }>(all: readonly T[]): { readonly line: string; readonly alike: readonly T[] }[] {
  const parted = all.map((x) => ({ of: x, but: x.card === undefined ? x.line : x.line.replace(x.card, () => "a card") }));
  return parted.flatMap((p, i) => {
    const alike = p.of.card === undefined ? [] : parted.filter((x) => x.of.card !== undefined && x.but === p.but);
    if (alike.length < ALIKE) return [{ line: p.of.line, alike: [p.of] }];
    return parted.indexOf(alike[0]!) === i ? [{ line: p.but, alike: alike.map((x) => x.of) }] : [];
  });
}

const extraLines = (xs: readonly Extra[]): string[] => onceForCards(xs.map((x) => ({ line: `${x.says}${x.gives === undefined ? "" : `: ${x.gives}`}${x.works === undefined ? "" : `\n    ${x.works}`}`, card: x.card }))).map((x) => `  ${x.line}`);
/** What can be done beside the choice. "Between fights (the choice stays open):" read as a rule's note (T5 r4 looker-screen S33). */
const beside = (xs: readonly Extra[] | undefined, before: string): string[] => (of(xs).length === 0 ? [] : [`${before} you can also:`, ...extraLines(xs!)]);
const settings = (xs: readonly Setting[] | undefined): string[] => (xs === undefined ? [] : ["You can set these as often as you like, typed as each reads:", ...xs.flatMap((x) => [...(x.over === undefined ? [] : [x.over]), `  ${x.says}`])]);

/**
 * What can be done at the stop stood on. Those that are choices of the stop are told with the stop's own, of which one is
 * taken; where nothing else can be done, they are what to choose from. Regression (a test player of Mothlight's,
 * 2026-12-22): its cove said "Before the next stop you can also: A warm bed", which read as a bed beside the rest.
 */
function here(r: Road, acts: readonly Act[]): string[] {
  const xs = r.extras;
  if (xs === undefined) return [];
  const own = acts.filter((a) => !xs.some((x) => x.act === a.id)).map((a) => a.says);
  if (own.length === 0) return ["Before you go on, choose:", ...extraLines(xs)];
  const choices = xs.filter((x) => x.instead === true);
  return [...(choices.length === 0 ? [] : [`You choose one thing here: ${[...own, `or ${choices.length === 1 ? "this" : "one of these"}`].join(", ")}:`, ...extraLines(choices)]), ...beside(xs.filter((x) => x.instead !== true), "Before the next stop")];
}

const rowOf = (id: string): number => Number.parseInt(id, 10);

/**
 * The act's map in few lines, so that a way can be planned: where you stand and may go; each row, each stop by its place,
 * its kind and the stops its paths lead to; then what each kind holds and pays, once a word, and by its place where the
 * stops of a word differ. Regression (test players of Mothlight's, 2026-12-23): "Fight, 9 to 17 gold and a card; 20 damage
 * on turn 1 or 9 to 17 gold and a card" did not say which fight strikes for 20.
 */
export function mapTold(m: ActMap): string[] {
  const at = m.stops.find((s) => s.id === m.on);
  const lines = [`Map (${m.rows} rows; the last fight is row ${m.rows}; ${m.on === undefined ? "you stand before the first row" : `you stand on ${m.on}, ${at?.kind ?? ""}`}${m.next.length === 0 ? "" : `; next: ${m.next.join(", ")}`}):`];
  for (let row = 1; row <= m.rows; row++)
    lines.push(`  ${m.stops.filter((s) => rowOf(s.id) === row).map((s) => `${s.id} ${s.kind}${s.name === undefined ? "" : ` "${s.name}"`}${s.been === undefined ? "" : ` (${s.been})`}${s.to === undefined ? "" : ` > ${s.to.join(" ")}`}`).join(" | ")}`);
  const says = new Map<string, Map<string, string[]>>();
  for (const s of m.stops) {
    if (s.been !== undefined) continue;
    const kind = says.get(s.kind) ?? new Map<string, string[]>(), said = s.says ?? "";
    says.set(s.kind, kind.set(said, [...(kind.get(said) ?? []), s.id]));
  }
  const byPlace = (kind: ReadonlyMap<string, string[]>): boolean => kind.size > 1 || [...kind.keys()].some((x) => x.includes("\n"));
  const alike = [...says].filter(([, kind]) => !byPlace(kind) && !kind.has(""));
  if (alike.length > 0) lines.push(`  Ahead: ${alike.map(([word, kind]) => `${word}, ${[...kind.keys()][0]!}`).join("; ")}.`);
  for (const [word, kind] of says) if (byPlace(kind)) for (const [said, ids] of kind) if (said !== "") lines.push(`  ${word} ${ids.join(", ")}: ${unstopped(said.replace(/\n+/g, " "))}.`);
  const there = new Map<string, string[]>();
  for (const s of m.stops) if (s.there !== undefined) there.set(s.there, [...(there.get(s.there) ?? []), s.id]);
  for (const [said, ids] of there) lines.push(`  ${ids.join(", ")}: ${said}`);
  const { hidden: h } = m;
  if (h !== undefined) lines.push(`  ${h.n} ${h.n === 1 ? "stop is" : "stops are"} ${h.kind} ${h.until}${h.may === undefined ? "" : `: ${h.n === 1 ? "it" : "each"} may be ${h.may}`}.`);
  lines.push(...of(m.owes).map((x) => `  ${x}`));
  if (m.bosses !== undefined) lines.push(`  Last fights to come: ${m.bosses.map((b) => `act ${b.act}, ${b.name}`).join("; ")}.`);
  return lines;
}

function board(b: Board, { daysOff }: Page["calls"]): string[] {
  return [
    ...of(b.news),
    ...(b.caller === undefined ? [] : [b.caller.says, ...b.caller.ways.map((x) => `  ${x}`)]),
    ...(b.door === undefined ? [] : [b.door]),
    ...(b.telephone === undefined ? [] : [b.telephone]),
    b.daysOff === undefined ? "Leads:" : `Leads (${b.daysOff.left} ${daysOff} left${b.daysOff.loses === undefined ? "" : `; ${b.daysOff.loses}`}):`,
    ...of(b.notes).map((x) => `  ${x}`),
    ...(b.leads.length === 0 ? ["  none"] : []),
    ...b.leads.flatMap((l) => [
      `  ${l.title}${l.marks === undefined ? "" : ` (${l.marks.join(", ")})`}${l.says === undefined ? "" : `: ${l.says}`}`,
      ...of(l.kind).map((x) => `    ${x}`),
      `    ${[...(l.hints === undefined ? [] : [`Hints: ${l.hints.join(", ")}.`]), `Open until day ${l.until}.`, ...of(l.leaving), `Reward: ${l.reward}`, ...(l.find === undefined ? [] : [`Find: ${l.find}.`]), l.left].join(" ")}`,
      ...of(l.notes).map((x) => `    ${x}`),
    ]),
    ...beside(b.extras, "Before the next fight"),
    ...settings(b.settings),
  ];
}

function offer(o: Offer, calls: Calls): string[] {
  const paid = o.sold ?? o.price, price = paid === undefined ? "" : `, ${paid}`;
  const line = "says" in o ? o.says : "card" in o ? `${head(o.card, calls.power)}${o.card.rarity === undefined ? "" : `, ${o.card.rarity}`}${o.onlyHere === true ? ", sold only here" : ""}${price}: ${o.card.says ?? ""}${betterSaid(o.card, calls)}` : `${o.thing.name}${price}: ${o.thing.says}`;
  const goes = (x: Card | Thing | undefined): string[] => (x?.works === undefined ? [] : [`    ${x.works}`]);
  return [`  ${line}`, ...goes("card" in o ? o.card : "thing" in o ? o.thing : undefined), ...(o.with === undefined ? [] : [`    with ${offeredLine(o.with, calls)}`, ...goes(o.with)]), ...(o.together === undefined ? [] : [`    ${o.together}`])];
}

const reward = (r: Reward, calls: Calls): string[] => [...(r.opening === undefined ? [] : [r.opening]), `${r.choose}:`, ...r.offers.flatMap((o) => offer(o, calls)), ...beside(r.extras, "Before you choose"), ...settings(r.settings)];

const shop = (s: Shop, calls: Calls): string[] => [
  `${s.name}:`,
  ...of(s.notes).map((x) => `  ${x}`),
  ...s.offers.flatMap((o) => offer(o, calls)),
  ...(s.removal === undefined ? [] : [`  Remove a card, one a visit: ${s.removal}`]),
  ...of(s.never).map((x) => `  ${x}`),
  ...beside(s.extras, "Before you leave"),
  ...settings(s.settings),
];

const work = (w: Work, power: string): string[] => [w.choose, ...of(w.cards).map((c) => `  ${cardLine(c, power)}`), ...of(w.things).map((t) => `  ${t.name}: ${t.says}`), ...of(w.never).map((x) => `  ${x}`)];

const over = (o: Over): string[] => [o.won ? "The run is won." : "The run is lost.", ...of(o.ending).map((x) => `  ${x}`)];

function place(at: Place, page: Page): string[] {
  const { calls } = page;
  switch (at.place) {
    case "fight":
      return fight(at, page);
    case "map":
      return [...(page.map === undefined ? [] : mapTold(page.map)), ...here(at, page.acts), ...of(at.shut).map((x) => `  Not open to you now: ${x}`), ...settings(at.settings)];
    case "leads":
      return board(at, page.calls);
    case "reward":
      return reward(at, calls);
    case "shop":
      return shop(at, calls);
    case "work":
      return work(at, calls.power);
    case "over":
      return over(at);
  }
}

// ---------------------------------------------------------------------------
// What can be done

const ways = (n: number, k: number): number => Array.from({ length: k }, (_, i) => i).reduce((c, i) => (c * (n - i)) / (i + 1), 1);

const does = (a: Act): string[] => of(a.does).map((x) => `     ${x}`);
/** What an end of the turn leaves, under it. */
const leaves = ({ leaves: l }: Act, { at, calls, form }: Page): string[] => (l === undefined ? [] : leavesTold(l, at.place === "fight" ? at.foes : [], calls, form === "all").map((x) => `     ${x}`));
const takes = ({ takes: t }: Act): string => (t === undefined ? "" : `${t.n === undefined ? "" : ` (${t.n})`} [${t.says}]`);

/** Those that differ in the card alone on one line, each card with its number in the list. */
function choices(acts: readonly Act[]): string[] {
  // Two copies of a card make two names, "(1)" and "(2)" (names.ts `actionNames`): on one line the numbers tell them apart.
  const plain = (a: Act): string => a.says.replace(/ \(\d+\)$/, "");
  const copied = (a: Act): boolean => acts.some((x) => x !== a && plain(x) === plain(a));
  return onceForCards(acts.map((a, i) => ({ a, no: i + 1, card: a.card, line: copied(a) ? plain(a) : a.says }))).flatMap(({ line, alike }) =>
    alike.length === 1 ? [`  ${alike[0]!.no}. ${alike[0]!.a.says}`, ...does(alike[0]!.a)] : [`  ${line}. Type the card's number: ${alike.map((x) => `${x.no} ${x.card}`).join(", ")}`],
  );
}

/**
 * A fight's acts, each group of spends (with the same "optional step first") on one line where it is exactly every set of
 * 1 to k of its cards. The others keep their numbers in the list. `each`: every one on a line of its own.
 */
function fightActs(page: Page, each: boolean): string[] {
  const { acts } = page;
  type Group = { readonly cards: string[]; most: number; count: number; readonly first: number; plain: boolean };
  const groups = new Map<boolean, Group>();
  // A spend, by its name: "spend Jab #2 + Duck #3[, optional step first]" (the first game's module names it so).
  const spendOf = (a: Act): { readonly cards: readonly string[]; readonly optionalFirst: boolean } | null => {
    const m = a.ends === true && !each ? /^spend (.+?)(, optional step first)?(?: \[.*\])?$/.exec(a.says) : null;
    return m === null ? null : { cards: m[1]!.split(" + "), optionalFirst: m[2] !== undefined };
  };
  acts.forEach((a, i) => {
    const sp = spendOf(a);
    if (sp === null) return;
    const g = groups.get(sp.optionalFirst) ?? { cards: [], most: 0, count: 0, first: i, plain: true };
    // A name made unique with its key cannot be typed from a compact line.
    if (a.says.includes(" [") || a.takes !== undefined || a.does !== undefined || a.leaves !== undefined) g.plain = false;
    for (const c of sp.cards) if (!g.cards.includes(c)) g.cards.push(c);
    g.most = Math.max(g.most, sp.cards.length);
    g.count += 1;
    groups.set(sp.optionalFirst, g);
  });
  const whole = (g: Group): boolean => g.plain && Array.from({ length: g.most }, (_, k) => ways(g.cards.length, k + 1)).reduce((a, b) => a + b, 0) === g.count;
  return acts.flatMap((a, i) => {
    const sp = spendOf(a), g = sp === null ? undefined : groups.get(sp.optionalFirst);
    if (g === undefined || !whole(g)) return [`  ${i + 1}. ${a.says}${takes(a)}`, ...does(a), ...leaves(a, page)];
    if (g.first !== i) return [];
    const first = sp?.optionalFirst === true ? ", optional step first" : "";
    return [`  spend ${g.most === 1 ? "1" : `1 to ${g.most}`} of: ${g.cards.join(", ")}${first} (ends the turn; type "${g.most === 1 ? "spend A" : "spend A + B"}${first}" with the cards' names)`];
  });
}

// ---------------------------------------------------------------------------
// The whole

function run({ run: r, calls }: Page): string[] {
  const named = (label: string, xs: readonly string[]): string => (xs.length === 0 ? "" : `, ${label}: ${xs.join(", ")}`);
  const parts = [r.tuning ?? r.deal?.name].flatMap((x) => (x === undefined ? [] : [`, ${x}`])).join("");
  return [
    `Act ${r.act}, day ${r.day} (${r.difficulty}${parts}). ${capital(calls.health)} ${many(r.health)}, ${calls.money} ${r.money}${of(r.carried).map((x) => `, ${x}`).join("")}, deck ${r.deck.n}${named(calls.relics, r.relics.map((x) => x.name))}${r.kit === undefined ? "" : `, kit: ${r.kit.length === 0 ? "empty" : r.kit.map((p) => `${p.name} (${p.kind})`).join(", ")}`}${named("owed one by", of(r.owing))}`,
    // The deal the run is played under says its gift and catch on every page (core deals.ts).
    ...(r.deal === undefined ? [] : [`${r.deal.name}: ${r.deal.says}`]),
  ];
}

/** The relics with what they do, what the run has noted, the deck, the piles, and the map where it is not told already. */
function all({ run: r, calls, at, map }: Page): string[] {
  const cards = (xs: readonly Card[] | undefined): string[] => of(xs).map((c) => `  ${cardLine(c, calls.power)}${betterSaid(c, calls)}`);
  const piles = at.place === "fight" ? at.piles : undefined, pile = (name: string, xs: readonly Card[] | undefined): string[] => [`${name}:${of(xs).length === 0 ? " none" : ""}`, ...cards(xs)];
  return [
    `${capital(calls.relics)}:`,
    ...(r.relics.length === 0 ? ["  none"] : r.relics.map((x) => `  ${x.name}: ${x.says ?? ""}`)),
    ...(r.holds === undefined ? [] : ["What else you have for the run:", ...r.holds.map((x) => `  ${word(x)}`)]),
    ...(r.noted === undefined ? [] : [r.noted.length === 0 ? "Noted so far: nothing" : "Noted so far:", ...r.noted.map((x) => `  ${x}`)]),
    `Deck (${r.deck.n}):`,
    ...cards(r.deck.cards),
    ...(piles === undefined ? [] : [`Draw pile, by name and not in its order: ${of(piles.draw.cards).length === 0 ? "none" : of(piles.draw.cards).map((c) => head(c)).join(", ")}`, ...pile(calls.discard, piles.discard.cards), ...pile(calls.gone, piles.gone.cards)]),
    ...(map === undefined || at.place === "map" ? [] : mapTold(map)),
  ];
}

const UNLISTED: Readonly<Record<Unlisted, string>> = { play: "a play", act: "an act", end: "an end of the turn", answer: "an answer" };

function lines(page: Page, each: boolean): string[] {
  const { at, acts, calls } = page, { words } = page;
  return [
    ...(page.line === undefined ? [] : [`== Screen after log line ${page.line} ==`]),
    ...run(page),
    ...of(page.heard),
    ...place(at, page),
    ...(acts.length === 0 ? [] : ["Actions:", ...(at.place === "fight" ? fightActs(page, each) : choices(acts))]),
    ...(page.form !== "all" || page.more === undefined ? [] : [`The list may leave out ${page.more.map((x) => UNLISTED[x]).join(" or ")}: one typed like these is taken too, or refused with why.`]),
    ...of(page.tells),
    ...(page.hint === undefined ? [] : [page.hint]),
    ...(page.named === undefined ? [] : ["What is named above:", ...page.named.map((x) => `  ${thing(x, calls)}`)]),
    ...(page.form === "all" ? all(page) : []),
    ...(of(words).length === 0 ? [] : [`${page.form === "all" ? "Words" : "New words (told once; show --all tells every word on a screen)"}:`, ...words!.map((x) => `  ${word(x)}`)]),
  ];
}

/** The screen of a page. It takes the page and nothing else, which is what keeps the two alike. */
export const tell = (page: Page): string => lines(page, false).join("\n");

/** The same with every spend on a line of its own and by its number, for a person at `pnpm play`. */
export const tellEach = (page: Page): string => lines(page, true).join("\n");
