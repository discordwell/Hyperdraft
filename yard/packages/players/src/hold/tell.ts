// The screen in words, out of a page and nothing else: what the page's type (page.ts) does not hold cannot be told here.

import type { AtChart, Battle, Chart, Choice, Face, HoldFight, HoldPage, Holds, Named, Offer, Part, Pays, Ship, ShipMove, Stop, StopFight } from "./page.ts";
import { big, counted, list, s } from "./say.ts";

const of = <T>(xs: readonly T[] | undefined): readonly T[] => xs ?? [];
const names = (xs: readonly { readonly name: string }[]): string[] => xs.map((x) => x.name);
/** The name of a thing of the board without its number. */
const bare = ({ id, name }: { readonly id: string; readonly name: string }): string => name.slice(0, -id.length - 1);
const holds = (by: Holds): string => by.map((x) => `${x.name} (${x.grip})`).join(", ");

/** The city's lights: less than 0, so many are black. */
const lit = (n: number): string => (n < 0 ? `${s(-n, "light")} black` : n === 0 ? "no light" : s(n, "light"));

const size = ({ grip, grown, places }: Partial<Face>): string => `grip ${grip}${grown === undefined ? "" : ` (${grown})`}${places === undefined ? "" : `, takes ${places} places`}`;
/** A part in one line without its name: what it is now, and what both ways of getting better make of it. */
function partIs(p: Part): string {
  const now = p.says ?? "", word = p.word === undefined ? "" : ` (${now.split(".")[0]}: ${p.word})`;
  // Most ways keep the part's words and add some: what is new is said alone.
  const better = (f: Face): string => { const is = f.says ?? "", adds = now !== "" && is.startsWith(now); return `${f.way === undefined ? "" : `${f.way}, `}${size(f)}${is === now ? "" : adds ? `, and: ${is.slice(now.length).trim()}` : `. ${now === "" ? "" : "Instead: "}${is}`}`.replace(/\.?$/, "."); };
  return `${p.rarity === undefined ? "" : `${p.rarity}, `}${p.way === undefined ? "" : `${p.way}, `}${size(p)}.${now === "" ? "" : ` ${now}`}${word}${p.better === undefined ? "" : ` [Can get better as ${better(p.better.own)} Or as ${better(p.better.metal)}]`}`;
}
const partLine = (p: Part): string => `${p.name}: ${partIs(p)}`;
const whoLine = ({ name, says }: Named): string => `${name}: ${says}`;

// ---------------------------------------------------------------------------
// The top of every screen

function top({ run: r, at }: HoldPage): string[] {
  const { larger, largerAt: next } = r, when = next === undefined ? "" : `with ${lit(next.lights)}${next.lights < 0 ? "" : " left"}`, goes = at.place === "fight" && at.battle !== undefined ? "" : r.lights > 0 ? ", one goes out each day" : ", one more turns black each day";
  const tight = larger > 0 ? `Each ship's first blow of a turn is ${larger} larger now${at.place === "fight" ? " (the numbers here have it in them)" : ""}${next === undefined ? "" : `, and ${when} ${next.larger}`}.` : next === undefined ? "" : `${big(when)} each ship's first blow of a turn gets ${next.larger} larger.`;
  return [
    `HOLD FAST, ${r.difficulty === "hard" ? "Hard" : "Regular"}. Act ${r.act} of ${r.acts}, ${r.actName}, day ${r.day}. Viviston: ${lit(r.lights)}${r.lights > 0 ? " lit" : r.lights === 0 ? " left" : ""}${goes}.${tight === "" ? "" : ` ${tight}`}`,
    `Blood ${r.health.now} of ${r.health.most}.${at.place === "fight" ? "" : ` ${s(r.money!, "container")} aboard, ${s(r.cubicles!.free, "cubicle")} free of ${r.cubicles!.all} (${r.cubicles!.parts} taken by parts that joined). ${s(r.arms!, "arm")}.`}`,
    ...(r.begins === undefined ? [] : [`${r.begins.join(". ")}.`]),
  ];
}
/** What she has, short: the parts by name, who is aboard. */
const hers = ({ run: r }: HoldPage): string[] => [
  `Your ${r.deck!.n} parts: ${counted(names(r.deck!.cards))}.`,
  ...of(r.away).map(({ name, back, says }) => `${name} is away and back on day ${back}, by itself.${says === undefined ? "" : ` ${says}`}`),
  ...(r.aboard === undefined ? [] : [`Aboard: ${names(r.aboard).join(", ")}.`]),
  ...(r.otherArms === undefined ? [] : [`Arms beside the plain ones: ${names(r.otherArms).join(", ")}.`]),
];

// ---------------------------------------------------------------------------
// A fight

type Listed = readonly { readonly says: string; readonly does?: readonly string[] }[];
/** What can be done, each hand's on one line: "Palm a4: take hold of [1] Raider f2, [2] Container c1; [3] let go". */
function fightList(acts: Listed): string[] {
  // What each would do now stands beneath it, so each has a line of its own.
  if (acts.some((a) => a.does !== undefined)) return acts.flatMap((a, i) => [`  ${i + 1}. ${a.says}`, ...of(a.does).map((x) => `     ${x}`)]);
  const lines = new Map<string, Map<string, string[]>>();
  acts.forEach(({ says: words }, i) => {
    const [, who = "", rest = ""] = /^(.*? [a-z]\d+|[^:]+): (.*)$/.exec(words) ?? [], [, does = "", to = ""] = /^(let go, and take hold of|take hold of|in front of|hit|take)\s(.*)$/.exec(rest) ?? /^((?:Throw|Use) .*? (?:at|on)) (.*)$/.exec(words) ?? [];
    const its = lines.get(who) ?? new Map<string, string[]>(), says = does === "" ? (who === "" ? words : rest) : does;
    its.set(says, [...(its.get(says) ?? []), to === "" ? `[${i + 1}] ${says}` : `[${i + 1}] ${to}`]);
    lines.set(who, its);
  });
  // Like hands can do the same: it is written out once.
  const had = new Map<string, string>();
  const told = ([head, its]: [string, Map<string, string[]>]): string[] => {
    const parts = [...its].map(([says, all]) => (all[0]!.endsWith(`] ${says}`) ? all.join(", ") : `${says} ${all.join(", ")}`)), line = parts.join("; ");
    if (head === "") return parts;
    const numbers = [...line.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])), same = line.replace(/\[\d+\] /g, ""), like = had.get(same), row = numbers.every((n, i) => n === numbers[0]! + i);
    if (like !== undefined && row && numbers.length > 2) return [`${head}: the same as ${like}, [${numbers[0]}] to [${numbers.at(-1)}]`];
    if (row) had.set(same, head);
    return [`${head}: ${line}`];
  };
  const alone = lines.get("");
  lines.delete("");
  return [...[...lines].flatMap(told), ...(alone === undefined ? [] : told(["", alone]))].map((l) => `  ${l}`);
}

const saysOf = (m: ShipMove): string => m.says ?? "nothing.";

/** The battle over the city: its lights, and whose Swarmers are where. */
const city = ({ swarmers: n, sent, at, lightsThen, says }: Battle): string[] => [
  `${n === 0 ? "No Swarmers." : n < 0 ? `Their Swarmers: ${-n}.` : `Your Swarmers: ${n}, sent to ${sent!.name}. Now ${of(at).map((x) => `${x.n} ${x.id === "her" ? "with you" : `on ${x.name}`}`).join(", ")}.`} After this turn: ${lit(lightsThen)}${lightsThen > 0 ? " lit" : ""}.`,
  ...says.map((l) => `  ${l}`),
];

function fight(f: HoldFight, acts: Listed): string[] {
  const out: string[] = [], bay = (n: number): string => f.bays[n - 1]!.name;
  out.push(`TURN ${f.turn} of ${f.kind}: ${f.name}.${f.lightGoes === undefined ? "" : " A light goes out as this turn ends."}`, ...(f.battle === undefined ? [] : city(f.battle)), "");

  const ship = (x: Ship): string[] => [
    `  ${x.name}: hull ${x.health.now} of ${x.health.most}, ${x.pull === undefined ? "no grip catches it" : `pull ${x.pull}`}, ${x.outOfReach === undefined ? "" : `out of reach now for ${{ hands: "every hand", throws: "every throw", both: "hands and throws" }[x.outOfReach]}, `}${x.held === undefined ? "no hand on it" : `${x.held.by.length === 0 ? "no hand on it, " : ""}grip on it ${x.held.grip}: ${[...x.held.by.map((a) => `${a.name} (${a.grip})`), ...(x.held.line === undefined ? [] : [`a line (${x.held.line})`]), ...(x.held.swarmers === undefined ? [] : [`Swarmers (${x.held.swarmers})`])].join(", ")}`}${x.caught === undefined ? "" : `. Caught${x.caughtBefore === undefined ? "" : ", and can be thrown"}`}${x.bay === undefined ? "" : `. It stands before ${bay(x.bay)}`}.`,
    ...(x.pieces === undefined ? [] : [`    In pieces: ${x.pieces.gone} of ${x.pieces.many} ${x.pieces.gone === 1 ? "is" : "are"} gone. ${x.pieces.left === 0 ? "This turn has taken its piece, and nothing more comes off before the next one" : `The one at stake has ${x.pieces.left} of ${x.pieces.most} left, and this turn takes no more than that off its hull`}.`]),
    ...(x.loosens === undefined ? [] : [`    ${x.loosens}`]), ...(x.owes === undefined ? [] : [`    ${x.owes}`]), ...of(x.signs).map((l) => `    ${l}`),
    ...(x.has === undefined ? [] : [`    It has taken ${list(x.has.map((y) => `${y.name}${y.untilBroken === true ? " (until it breaks)" : ""}`))}. That drifts once it breaks, or is caught as a turn ends, and is lost if it leaves.`]),
    ...of(x.rules).map((r) => `    Always: ${r.says}`),
    `    This turn: ${saysOf(x.move)}`,
    ...(x.next === undefined ? [] : [`    Next turn: ${saysOf(x.next)}`]),
  ];
  out.push("Ships, from left to right:", ...f.foes.flatMap(ship), ...(f.foes.length === 0 ? ["  None is left."] : []));
  for (const x of of(f.later)) out.push(`  Still to come: ${x.name}. ${of(x.rules)[0]?.says ?? ""} ${saysOf(x.move)}`);

  // Like hands on one line: a page shows them side by side, and their words once.
  out.push("", `Your hands (${s(f.places, "place")}):`);
  const hands = new Map<string, HoldFight["hand"][number][]>();
  for (const a of f.hand) {
    const state = [`grip ${a.grip}${a.grown === undefined ? "" : ` (full: ${a.grown})`}`, ...(a.places === undefined ? [] : [`takes ${a.places} places`]), a.on === undefined ? "empty" : `holds ${a.on.map((x) => `${x.name}${x.grip === a.grip ? "" : ` with ${x.grip}`}`).join(" and ")}`, ...(a.cannot === undefined ? [] : [a.cannot]), ...(a.arm === undefined ? [] : [`in ${a.arm}`])].join(", ");
    const line = [`${state}.`, a.says, a.now].filter((x) => x !== undefined).join(" ");
    hands.set(line, [...(hands.get(line) ?? []), a]);
  }
  for (const [line, its] of hands) out.push(`  ${its.every((a) => bare(a) === bare(its[0]!)) ? `${bare(its[0]!)} ${its.map((a) => a.id).join(", ")}` : names(its).join(", ")}: ${line}`);

  out.push("", "Your bays, from your head to your tail:");
  for (const { n, name, front, wound, inside, free } of f.bays) {
    const whole = of(inside).filter((x) => x.whole === true), rest = of(inside).filter((x) => x.whole !== true);
    out.push(`  ${n}, ${name}: ${[
      front === undefined ? "unguarded" : `${front.name} stands before it (${front.n})`,
      ...(wound === undefined ? [] : [`a wound. ${wound.says}${wound.by.length === 0 ? " No hand is on it" : ` On it: ${holds(wound.by)}`}`]),
      ...(inside === undefined ? [] : [`in its cubicles ${[...(whole.length === 0 ? [] : [`Container ${whole.map((x) => x.id).join(", ")}`]), ...rest.map((x) => `${x.name} (${x.n})`)].join(", ")}`]),
      ...(free === undefined ? [] : [`free ${free.length === 1 ? "cubicle" : "cubicles"} ${free.join(", ")}`]),
    ].join("; ")}.`);
  }
  if (f.space !== undefined) out.push("Out in space:", ...f.space.map((x) => `  ${x.name}, ${x.n}${x.bay === undefined ? "" : `, before ${bay(x.bay)}`}${x.by === undefined ? "" : `, held by ${holds(x.by)}`}.${x.says === undefined ? "" : ` ${x.says}`}`));
  const moved = of(f.moved).map((m) => `${m.name} before ${bay(m.bay)}: ${[...of(m.gives).map((g) => `${g.name}: ${g.says}`), ...(m.loose === undefined ? [] : [`${list(names(m.loose))} would come loose`]), ...(m.dragged === undefined ? [] : ["it is dragged there past the bays between"])].join("; ")}`);
  if (moved.length > 0) out.push("Moved there, it comes to this:", ...moved.map((l) => `  ${l.replace(/\.$/, "")}.`));

  const { draw, discard } = f.piles, cards = (its: readonly Part[]): string => (its.length === 0 ? "nothing" : counted(names(its)));
  out.push("", `In your deck, order unknown (${draw.n}): ${cards(draw.cards)}. Spent (${discard.n}): ${cards(discard.cards)}.`);
  for (const c of [...draw.cards, ...discard.cards]) if (c.places !== undefined || c.says !== undefined) out.push(`  ${c.name}: ${[...(c.places === undefined ? [] : [`Takes ${c.places} places.`]), ...(c.says === undefined ? [] : [c.says])].join(" ")}`);
  for (const c of of(draw.next)) out.push(`  ${c.name} is the next to come.`);
  for (const p of of(f.aboard)) out.push(`Aboard: ${p.name}. ${p.says}`);
  if (f.stands !== undefined) out.push(`  ${f.stands.join(" ")}`);
  for (const p of of(f.otherArms)) out.push(`Place ${p.at}, ${whoLine(p)}`);

  const { endNow: end, wins } = f;
  out.push("", `If you end the turn now: ${end.happens.length === 0 ? "nothing happens." : end.happens.join(" ")}`);
  if (end.says !== undefined) out.push(end.dies === true ? `${end.says.split(". ")[0]!.toUpperCase()}. ${end.says.split(". ").slice(1).join(". ")}` : end.says);
  if (end.health !== undefined) out.push(`After it: blood ${end.health.now} of ${end.health.most}${end.foes === undefined ? "" : `; ${end.foes.map((x) => `${x.name} hull ${x.hull}`).join(", ")}`}.`);
  if (end.draws !== undefined) out.push(`New hands next turn: ${end.draws.least === end.draws.most ? end.draws.least : `${end.draws.least} to ${end.draws.most}, by how many places they take`}.`);
  if (wins?.run === true) out.push("Ending the turn wins the last fight, and the run with it.");
  else if (wins !== undefined) out.push(`${wins.follows === true ? "Ending the turn breaks the last ship here, and another one follows at once: a new fight, in which no hand holds anything yet. What comes with you" : "Ending the turn wins the fight. What you hold and have in your cubicles is yours"}: ${wins.keeps.length === 0 ? "nothing" : counted(wins.keeps)}. What drifts is lost.${wins.behind === undefined ? "" : ` No cubicle is free for ${s(wins.behind, "container")}, left behind.`}${of(wins.kept).map((w) => ` ${w.by} keeps the wreck of ${w.name}.`).join("")}`);
  out.push("", "What you can do now (any other container can be named the same way, and a free cubicle by its number: \"Container c1: into cubicle 4\"):", ...fightList(acts));
  return out;
}

// ---------------------------------------------------------------------------
// The chart

/** What a deal gives. */
const goods = (o: Offer): string => (o.card !== undefined ? partLine(o.card) : o.thing !== undefined ? whoLine(o.thing) : o.blood !== undefined ? `${o.blood} blood` : o.says!);
/** What lies in a wreck field. */
const find = (o: Offer): string => `it takes ${s(o.hands!, "hand")}. ${o.card !== undefined ? partIs(o.card) : (o.says ?? "")}`.trim();

function paid(p: Pays): string {
  const one = "leaves" in p, who = p.prisoner;
  const gives = one ? `This ship leaves only one wreck, and ${p.keptBy} keeps it.` : `Each wreck you hold${p.keptBy === undefined ? "" : ` but the smallest, which ${p.keptBy} keeps,`} gives one of ${p.parts.join(" or ")} parts, ${p.blood} blood ${p.both === true ? "and" : "or"} ${s(p.containers, "container")}.`;
  return `${gives}${p.arm === true ? " You grow another arm." : ""}${who === undefined ? "" : "name" in who ? ` Its prisoner asks to come aboard: ${whoLine(who)}` : "unknown" in who ? " Somebody asks to come aboard." : ` ${s(who.containers, "container")} lie there.`}`;
}

function fightAhead({ ships, named, back, last, pays, begins }: StopFight): string[] {
  const line = [
    ...(ships === undefined ? [] : [`${list(ships.map((k) => `${k.n} ${k.people === "" ? "" : `${k.people} `}${k.n === 1 ? "ship" : "ships"}`))} there.`]), ...(named === undefined ? [] : [`Its ships: ${list(named.map((k) => `${k.n === 1 ? "" : `${k.n} `}${k.name}`))}.`]),
    ...of(back).map((b) => `${b.name} comes back there${b.blood === undefined ? "" : `: broken, it gives ${b.blood} blood back`}.`), ...(last === undefined ? [] : [`${last.hull === undefined ? "" : `It has ${last.hull} hull. `}${last.says}`]), ...(begins === undefined ? [] : [`${begins}.`]),
  ].join(" ");
  return [...(line === "" ? [] : [`   ${line}`]), ...(pays === undefined ? [] : [`   ${paid(pays)}`])];
}

function stop(x: Stop): string[] {
  const { then: t, heals: h } = x;
  const heals = h === undefined ? "" : `A day there gives ${h.blood} blood.${h.lacks === undefined ? "" : h.lacks === 0 ? " You lack none." : ` You lack ${h.lacks}.`}`;
  return [
    `${x.id} ${x.kind}${x.name === undefined ? "" : `: ${x.name}`}. ${big(x.days === 0 ? "no days" : s(x.days, "day"))} from here${x.halts === undefined ? "" : `, but you stop at ${x.halts} first`}; ${t.falls === true ? "Viviston falls before you get there, and the run is lost" : `${lit(t.lights)}${t.lights > 0 ? " lit" : t.lights === 0 ? " left" : ""} then${t.relit === undefined ? "" : `, and ${t.relit} for what you carry`}`}${t.larger === undefined ? "" : `, and each ship's first blow is ${t.larger} larger`}. Ways: ${ways(x.ways)}.`,
    ...(x.returns === undefined ? [] : [`   ${x.returns}`]), ...(x.says === undefined && heals === "" ? [] : [`   ${[...of(x.says), heals].filter((l) => l !== "").join(" ")}`]), ...(x.fight === undefined ? [] : fightAhead(x.fight)),
  ];
}
const ways = (of: Stop["ways"]): string => of.map((l) => `${l.to} (${s(l.days, "day")})`).join(", ");

const chart = (m: Chart): string[] => [
  `THE CHART. You are at ${m.on}. Ways from here: ${ways(of(m.ways))}. You can sail through stops you have made (${of(m.been).join(", ")}), and only a stop ahead that no other lies before can be gone to.`,
  "", "Stops ahead, from the way in to the way out:", ...m.stops.flatMap(stop),
];

// ---------------------------------------------------------------------------
// The other pages: a head, and what stands beside each thing that can be done

function head(c: Choice): string[] {
  return [
    c.choose, ...(c.rule === undefined ? [] : [c.rule]),
    ...of(c.wrecks).map((w, i) => `  Wreck ${i + 1}, ${w.name}${w.done === undefined ? "" : `: ${w.done}`}`), ...of(c.kept).map((w) => `  ${w.by} keeps the wreck of ${w.name}.`),
    ...(c.part === undefined ? [] : [`  ${c.page === "better" ? "Now: " : ""}${partLine(c.part)}`]), ...of(c.brings).map((x) => `  ${x}`),
    ...of(c.lifted).map((x) => `  Lifted: ${x}`),
    ...(c.lacking === undefined ? [] : [`  ${s(c.lacking, "cubicle")} too few for what is lifted: you say what is cut loose.`]), ...(c.behind === undefined ? [] : [`  ${s(c.behind, "container")} of it would stay here: no cubicle is free.`]),
  ];
}

/** What a choice of a signal comes to. */
const comes = (o: Offer): string => [`Price: ${o.costs}`, `Gain: ${o.gains}`, ...of(o.brings), ...of(o.named).map((x) => `(${"card" in x ? partLine(x.card) : whoLine(x.thing)})`)].join(" ");

/** What stands beside an act. */
function beside(o: Offer, at: AtChart | Choice, most: number): string {
  const gives = [...(o.blood === undefined ? [] : [`${o.blood} blood`]), ...(o.containers === undefined ? [] : [s(o.containers, "container")])].join(" and ");
  if (at.place === "map") return `+${gives}, for ${s(o.price!, "container")} and ${s(o.days!, "day")}: ${lit(o.then!.lights)}${o.then!.lights > 0 ? " lit" : ""} then${o.then!.larger === undefined ? "" : `, and each ship's first blow ${o.then!.larger} larger`}`;
  switch (at.page) {
    case "wrecks": return o.card !== undefined ? partIs(o.card) : `+${gives}`;
    case "aboard": case "arm": return o.thing!.says!;
    case "parts": case "better": return `${partIs(o.card!)}${o.says === undefined ? "" : ` ${o.says}`}`;
    case "cut loose": return o.card !== undefined ? partIs(o.card) : o.says!;
    case "leave": case "send out": case "use up": return [partIs(o.card!), ...(o.frees === true ? ["Leaves a cubicle free."] : []), ...(o.says === undefined ? [] : [o.says])].join(" ");
    case "dock": return o.next !== undefined ? `${o.price === 0 ? "free" : `for ${s(o.price!, "container")}`}. ${o.says} The next one to stay costs ${s(o.next, "container")}` : `${s(o.price!, "container")} for ${o.makes !== undefined ? `${gives}, which makes ${o.makes} of ${most}` : goods(o)}`;
    case "drift": return o.makes !== undefined ? `+${gives}, which makes ${o.makes} of ${most}` : o.says!;
    case "wreck field": return find(o);
    case "signal": return comes(o);
    case "between acts": case "outside the city": return "";
  }
}
/** What can't be done now, and why. */
function shut(o: Offer, at: AtChart | Choice): string {
  const page = at.place === "map" ? "" : at.page;
  const what = page === "dock" && o.price !== undefined ? `${o.name}, ${s(o.price, "container")} for ${goods(o)}` : page === "wreck field" ? `lift ${o.name}: ${find(o)}` : page === "signal" ? `${o.name}. ${comes(o)}` : o.name;
  return `  Not now: ${what} (${o.cannot}).`;
}

// ---------------------------------------------------------------------------
// The whole

/** Every part of hers with what it does, everybody aboard, every arm, and what lies ahead. */
function everything({ run: r, words, map, at }: HoldPage): string[] {
  const kinds = [...new Map(r.deck!.cards.map((c) => [c.name, c])).values()], arms = [...new Map(of(r.otherArms).map((a) => [a.name, a])).values()];
  return [
    "THE RULES", ...of(words).map((w) => w.says), "", "ALL YOUR PARTS",
    ...kinds.map((c) => { const alike = r.deck!.cards.filter((x) => x.name === c.name); return `  ${alike.length === 1 ? "" : `${alike.length} x `}${partLine(c)}${alike.some((x) => x.cubicle === true) ? " Takes a cubicle." : ""}`; }),
    ...(r.aboard === undefined ? [] : ["", "ABOARD", ...r.aboard.map((p) => `  ${whoLine(p)}`)]), ...(arms.length === 0 ? [] : ["", "YOUR ARMS", ...arms.map((a) => `  ${whoLine(a)}`)]),
    ...(at.place === "map" || map === undefined ? [] : ["", "STILL AHEAD ON THE CHART", ...map.stops.flatMap(stop)]),
  ];
}

/** The screen of a page. It takes the page and nothing else, which is what keeps the two alike. */
export function tell(page: HoldPage): string {
  const { at, run, map, words, line, hint } = page, all = page.form === "all", undo = page.acts.find((a) => a.undoes !== undefined), listed = page.acts.filter((a) => a.undoes === undefined && a.alike !== true && a.unlisted !== true), out: string[] = [];
  // The first page of a run has the rules before it.
  if (!all && words !== undefined) out.push(...words.map((w) => w.says), `(${hint})`, "");
  if (line !== undefined) out.push(`After line ${line} of the log.`);
  out.push(...top(page));
  if (at.place === "fight") out.push("", ...fight(at, listed));
  else {
    out.push(...hers(page), "", ...(at.place === "map" ? chart(map!) : at.place === "over" ? of(at.ending) : head(at)));
    if (at.place !== "over" && listed.length > 0) {
      const offers = of(at.offers), more = (id: string): string => { const o = offers.find((x) => x.act === id), says = o === undefined ? "" : beside(o, at, run.health.most); return says === "" ? "" : `${/^Price/.test(says) ? "." : ":"} ${says}`; };
      out.push("", "What you can do now:", ...listed.map((a, i) => `  ${i + 1}. ${a.says}${more(a.id)}`), ...offers.filter((o) => o.cannot !== undefined).map((o) => shut(o, at)));
    }
  }
  if (all) out.push("", ...everything(page));
  if (undo !== undefined) out.push("", `"undo" takes back "${undo.undoes}".`);
  return out.join("\n");
}
