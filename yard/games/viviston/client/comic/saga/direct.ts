// Each scene of a story as a panel: where the camera stands, what is in the picture, and what the ship says over it. The state
// it shows is the one that was: these wounds, these hands, on these things. Places are in dots of her picture (`shot.ts`).

import { book, tongue } from "../../../content/game.ts";
import type { PersonId } from "../../../story/people.ts";
import { ABOARD, IT, PRONOUN, SEES, STRIKES, TELLS, type Tells, WAITS } from "../../../story/comic/saga.ts";
import { peopleOf } from "../../peoples.ts";
import { WAITING } from "../chapter/waits.ts";
import { slimFirst, stands } from "../chapter/figures.ts";
import { boxOf, lay, shaken } from "../draw.ts";
import type { Balloon, Box, Panel, Picture, Point } from "../page.ts";
import type { Turn, Who } from "./log.ts";
import { type Hand, type Shot, type Sky, type Thing, nameOfShot, shapeOf } from "./shot.ts";
import type { Scene, Told } from "./story.ts";

// ---------------------------------------------------------------------------
// Words.

const SMALL = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"] as const;
const spell = (n: number): string => SMALL[n] ?? String(n);
const upper = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
/** Bosses and ships with a name of their own go without an article, or bring their own. */
const OWN: ReadonlySet<string> = new Set(["everythingInItsPlace", "appeal", "talok", "knowYourStation"]), ONE: ReadonlySet<string> = new Set(["turretA", "turretB", "turretC", "turretD", "clerk", "chain", "cable"]);
const theShip = (kind: string): string => { const name = tongue.name(kind); return kind === "talok" ? `the ${name}` : OWN.has(kind) ? name : /^The /.test(name) ? `the ${name.slice(4)}` : `the ${name}`; };
const aShip = (kind: string): string => { const name = tongue.name(kind); return book.groups[kind]?.rank === "hard" || book.groups[kind]?.rank === "boss" || ONE.has(kind) ? theShip(kind) : `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`; };
const many = (name: string): string => (/(s|sh|ch|x)$/.test(name) ? `${name}es` : `${name}s`);
/** All that were there: "two Raiders and a Snatcher". */
function gang(kinds: readonly string[]): string {
  const n = new Map<string, number>(); for (const k of kinds) n.set(k, (n.get(k) ?? 0) + 1);
  const all = [...n].map(([k, x]) => (x === 1 ? aShip(k) : `${spell(x)} ${many(tongue.name(k))}`));
  return all.length <= 1 ? (all[0] ?? "") : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
}
const nameOf = (who: Who): string => tongue.name(who.slice(who.indexOf(":") + 1));
/** Who earned their keep, by name, and since when, where no picture before this one has shown them. */
const whomOf = (who: Who, old: number | undefined): Slots => { const name = who.startsWith("p:") ? nameOf(who) : `the ${nameOf(who)}`; return { whom: name, Whom: upper(name), ...says(who), n: spell(old ?? 0), came: who.startsWith("p:") ? `${says(who).they} came aboard` : "we got it" }; };
const says = (who: Who) => (who.startsWith("p:") ? (PRONOUN[who.slice(2) as PersonId] ?? IT) : IT);
const later = (days: number): string => (days <= 0 ? "the same day" : days === 1 ? "the next day" : days === 7 ? "a week later" : `${spell(days)} days later`);
const earlier = (days: number): string => (days === 1 ? "one day earlier" : days === 7 ? "a week earlier" : `${spell(days)} days earlier`);
/** What it was that hit her: the ship, or what it strikes with, "a Lurker's missile"; more than one of these, "the Lurker's missiles". */
const striker = ([kind, times]: readonly [string, number]): string => { const with_ = STRIKES[kind]; return with_ === undefined ? aShip(kind) : with_.startsWith(" ") ? `${aShip(kind)}${with_}` : times > 1 && !with_.endsWith("s") && with_ === "missile" ? `${theShip(kind)}'s ${with_}s` : `${aShip(kind)}'s ${with_}`; };
type Slots = Readonly<Record<string, string | number>>;
/** One way to say it, the same each time the act is told. */
function tells(what: Tells, slots: Slots, seed: number): string {
  const all: readonly string[] = TELLS[what], form = all[seed % all.length]!;
  return upper(form.replace(/\{(\w+)\}/g, (_, k: string) => { const low = k.charAt(0).toLowerCase() + k.slice(1), v = String(slots[low] ?? ""); return k === low ? v : upper(v); }).replace(/^(\d+)(?= containers)/, (d) => spell(Number(d))));
}
export const aboard = (n: number): string => (n === 0 ? ABOARD.none : n === 1 ? ABOARD.one : upper(ABOARD.many.replace("{n}", spell(n))));

/** A caption in a corner of its panel. */
type At = "tl" | "tr" | "bl" | "br";
export function caption(text: string, [x, y, w, h]: Box, at: At, slant: readonly [number, number] = [0, 0], narrow = 1): Balloon {
  let it: Balloon = { who: "", kind: "tell", text, at: [0, 0], wide: Math.min(430, narrow * w, w - 70 - Math.abs(slant[0]) - Math.abs(slant[1])) }, [, , bw, bh] = boxOf(lay(it));
  if (bw > w - 30) { it = { ...it, wide: w - 60, size: 0.85 }; [, , bw, bh] = boxOf(lay(it)); }
  return { ...it, at: [at[1] === "l" ? x + 13 + slant[0] + bw / 2 : x + w - 13 - slant[1] - bw / 2, at[0] === "t" ? y + 13 + bh / 2 : y + h - 13 - bh / 2] };
}

// ---------------------------------------------------------------------------
// Pictures.

/** Where her bays are cut, 0 at her bow. */
const RIBS = [1077, 898.9, 720.9, 542.9, 364.9] as const, CUT = 291;
/** Which picture stands for a ship that has none of its own on a page. */
const FACE: Readonly<Record<string, string>> = { station: "everythingInItsPlace", chain: "capstan", cable: "properDistance" };
const faceOf = (kind: string): string => FACE[kind] ?? kind;
const isCourt = (kind: string): boolean => peopleOf(faceOf(kind)) === "court" || ["everythingInItsPlace", "station", "appeal", "sentence"].includes(kind);
const whose = (kind: string): "melk" | "bitaxi" | "court" => (isCourt(kind) ? "court" : (peopleOf(faceOf(kind)) ?? "melk"));
/** How long a ship is beside her, whose length is 1736. */
function longOf(kind: string): number { const k = faceOf(kind), rank = book.groups[k]?.rank, high = shapeOf(k)?.high ?? 0.6; const base = rank === "boss" ? 1450 : isCourt(k) ? 1100 : rank === "hard" ? 780 : 560; return high > 0.95 ? base * 0.72 : high < 0.3 ? base * 1.25 : base; }
const turned = ([x, y]: Point, deg: number): Point => { const a = (deg * Math.PI) / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
/** The ship so that what it strikes with is at this place. */
function strikes(kind: string, at: Point, long: number, turn: number, dark = false): Thing {
  const k = faceOf(kind), s = shapeOf(k), [bx, by] = turned(s === null ? [-0.4, 0.2] : [s.bow[0] * long, s.bow[1] * long], turn);
  return { t: "ship", kind: k, at: [at[0] - bx, at[1] - by], long, turn, as: "strikes", ...(dark ? { dark: true } : {}) };
}
const BIG: ReadonlySet<string> = new Set(["greatArm"]);
const sizeOf = (card: string): number => (BIG.has(card) ? 210 : card === "palm" || card === "pinkie" ? 118 : 138);
const partOf = (card: string): string => (card === "palm" ? "plain-hold" : card);
const near = (x: number, but: ReadonlySet<number>): number => { const free = RIBS.filter((r) => !but.has(r)), all = free.length > 0 ? free : [...RIBS]; return all.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); };

/** Her hands as they were on her wounds and on a ship that is over her there: each comes up out of the bay nearest to where it is wanted. */
function atWork(t: Turn, ship: { readonly at: Point; readonly r: Point } | null, kind: string): readonly Hand[] {
  const ids = new Set(t.foes.filter((f) => f[1] === kind || faceOf(f[1]) === faceOf(kind)).map((f) => f[0])), used = new Set<number>(), out: Hand[] = [], on = t.hands.filter(([, x]) => x !== null && ids.has(x)).sort((a, b) => sizeOf(b[0]) - sizeOf(a[0])).slice(0, 4), wounds = t.hands.filter(([, x]) => x !== null && /^w\d$/.test(x)).slice(0, 5);
  const count = new Map<string, number>();
  for (const [card, x] of wounds) {
    const rib = Number(x!.slice(1)), wx = RIBS[rib]!, nth = count.get(x!) ?? 0, side = (nth % 2 === 0) === (rib < 4) ? 1 : -1; count.set(x!, nth + 1);
    const root = near(wx + side * 150, used); used.add(root); const from = side > 0 ? Math.max(root, wx + 20) : Math.min(root, wx - 20);
    out.push({ part: partOf(card), from: [from, 210], bend: [wx + side * (112 + 26 * nth), 20 - 34 * nth], to: [wx + side * (52 + 12 * nth), 178 + 14 * nth], turn: side > 0 ? 112 : 68, size: sizeOf(card) * 0.96, ...(side > 0 ? {} : { flip: true }) });
  }
  if (ship !== null) on.forEach(([card], i) => {
    const a = ([14, 66, 118, 164][i] ?? 14) * (Math.PI / 180), size = sizeOf(card) * 0.88, palm: Point = [ship.at[0] + Math.cos(a) * ship.r[0], ship.at[1] + Math.sin(a) * ship.r[1]], turn = (a * 180) / Math.PI + 180 + (i === 0 ? 8 : 0), b = (turn * Math.PI) / 180, to: Point = [palm[0] - Math.cos(b) * size * 0.95, palm[1] - Math.sin(b) * size * 0.95], root = near(to[0] + 120, used); used.add(root);
    const mid: Point = [(root + to[0]) / 2 + (to[0] < root ? 120 : -60), Math.min(20, (to[1] + 210) / 2 - 40)];
    out.push({ part: partOf(card), from: [root, 210], bend: mid, to, turn, size });
  });
  // The large ones lie behind the small ones, and nothing is hidden twice.
  return out.sort((a, b) => b.size - a.size);
}
type Make = { readonly of: string | Picture; readonly tells?: readonly (readonly [text: string, at: At])[]; readonly sees: string; /** Its words have no more than this share of the width: a face is beside them. */ readonly narrow?: number };
/** Somebody in a door: they stand to the right, whole, and the words have the left. `door`: how far down the sill is, and where its middle is. */
/** A door that is higher than wide has no room beside a face: there the words stand at their feet, and they in the middle. */
const slimDoor = ({ w, h, cut }: How): boolean => cut !== true && w < 420 && h > 1.05 * w;
function inDoor(of: "cell" | "hatch", id: string, how: How): Picture {
  const { w, h, cut } = how;
  const [mid, sill, tall] = of === "cell" ? [0.56, 0.81, 0.52] : [0.5, 0.8, 0.46], shape = 1.25, seen = Math.min(1, 1.12 * tall + 0.12), rw = Math.min(1, (seen * (w / h)) / shape), rh = (rw * shape) / (w / h), y = Math.max(0, Math.min(1 - rh, sill + 0.07 * Math.min(1, rh / 0.6) - rh)), x = Math.max(0, Math.min(1 - rw, mid - (cut === true ? 0.46 : slimDoor(how) ? 0.52 : 0.68) * rw));
  return { of, shows: [x, y, rw, rh], lays: [stands(id, [mid, sill], Math.min(tall, rh * 0.78)).lay] };
}
type How = { readonly w: number; readonly h: number; readonly act: number; readonly seed: number; /** What waits will be cut into its lower right corner. */ readonly cut?: true; /** The picture before it on this page has said this day already. */ readonly said?: number };
const shot = ({ w, h }: How, s: Omit<Shot, "w" | "h">): string => nameOfShot({ w: Math.round(w), h: Math.round(h), ...s });
const skyOf = (act: number): Sky => (`act${Math.max(1, Math.min(3, act))}` as Sky);
const her = (o: Omit<Extract<Thing, { t: "her" }>, "t"> = {}): Thing => ({ t: "her", ...o });
/** So that this many dots of the scene are seen from side to side, or from top to bottom, whichever asks for less. */
const fits = ({ w, h }: How, wide: number, high: number): number => Math.min(w / wide, h / high);
const covers = ({ w, h }: How, wide: number, high: number): number => Math.max(w / wide, h / high);

/** The captain at his ease. A low panel begins just above the heads of his spare bodies, and has all of him in it. */
const calm = ({ w, h }: How): Picture => { const high = 1672 / 941 / (w / h); return { of: "cabin-calm", ...(high >= 0.94 ? {} : { shows: [0, Math.min(0.13, Math.max(0.07, 0.8 - high)), 1, high] as const }) }; };
export function make(x: Scene, how: How): Make {
  const { w, h, act, seed } = how, sky = skyOf(act), way = seed % 2 === 0 ? 1 : -1;
  switch (x.s) {
    case "opens": return { of: shot(how, { sky: skyOf(x.act), at: [w > 2.4 * h ? 560 + (seed % 5) * 70 : 868, 262], k: fits(how, 2500, 640 + (seed % 3) * 60), turn: ((seed % 7) - 3) * 0.7, things: [her({ boxes: x.at, lid: 0.6, looks: [1, 0] })] }), tells: [[x.ago === undefined ? tells("opens", { day: x.day, boxes: x.boxes === null ? "" : aboard(x.boxes) }, seed).trim() : x.boxes === null ? tells("opensAgoOnly", { day: x.day, earlier: earlier(x.ago) }, seed) : tells("opensAgo", { day: x.day, earlier: earlier(x.ago), boxes: aboard(x.boxes).replace(/^./, (c) => c.toLowerCase()) }, seed), "tl"]], sees: SEES.opens };
    case "worst": {
      const kind = faceOf(x.by[0]?.[0] ?? "picket"), t = x.turn, /* Where it was a wound that bled, and hands lay on it, that is what is told: how large it was, and how little came. */ torn = t.open.indexOf(Math.max(...t.open)), on = t.hands.filter(([, q]) => q === `w${torn}`), held = on.length > 0 && t.hits.length === 0 && x.n < t.open[torn]! && t.open.every((n, i) => n === 0 || i === torn), rib = held ? torn : t.hits.find(([k]) => k === x.by[0]?.[0])?.[1] ?? Math.max(0, t.open.indexOf(Math.max(...t.open))), wx = RIBS[rib]!, court = isCourt(kind), wounds = t.open.map((n, i) => Math.max(n, t.cut[i] ?? 0)), bled = wounds.some((n) => n > 0), long = Math.min(860, Math.max(620, longOf(kind))), what = x.by.map(striker).join(" and ");
      const ship: Thing = court ? { t: "ship", kind, at: [wx + 40, 150 - ((shapeOf(kind)?.high ?? 0.5) * 1100) / 2], long: 1100, turn: 0 } : strikes(kind, [wx - 14, 128], long, -20);
      return { of: shot(how, { sky, at: [wx + 40, 96], k: covers(how, 860, 560), turn: 4 * way, things: [her({ wounds, boxes: t.boxes, lid: 1, looks: [wx < 1000 ? -1 : -0.5, -0.4], ...(held ? { arms: atWork({ ...t, hands: on }, { at: [wx, -200], r: [200, 100] }, kind) } : {}) }), ship, { t: "bits", at: [wx + 20, 110], n: 9, far: 230, of: "hers", size: 40, seed, way: [0.4, -0.3] }, ...(bled ? [{ t: "blood", at: [wx + 20, 300], n: 6, far: 190, size: 14, seed: seed + 3, way: [0.8, 0.3] } as Thing] : [])] }), tells: [[tells(x.amid === true ? "worstAmid" : x.only ? "worstOnly" : "worst", { day: x.day, what }, seed), "tl"], [held ? tells(on.length === 1 ? "tookHeldOne" : "tookHeld", { was: t.open[torn]!, hands: spell(on.length), n: x.n }, seed) : tells(x.left === undefined ? "took" : "tookLeft", { n: x.n, left: x.left ?? 0 }, seed), "br"]], sees: SEES.worst.replace("{Foe}", upper(x.by.map(([k]) => aShip(k)).join(" and "))) };
    }
    case "spared": {
      // What was to come is there, and so is what kept it off her: nothing of her is broken, and nothing flies but what was held in the way.
      const kind = faceOf(x.kind), wx = RIBS[2]!, court = isCourt(kind), long = court ? 1100 : Math.min(900, Math.max(660, longOf(kind))), by = x.by, /* the Muster is many hulls and one ship */ whole = x.foes.filter((k, i, all) => !["hard", "boss"].includes(book.groups[k]?.rank ?? "") || all.indexOf(k) === i), foes = new Set(whole).size > 2 ? `${aShip(x.kind)} and the others` : gang(whole.length === 0 ? [x.kind] : whole), several = / and |^(two|three|four|five|six) /.test(foes), it = several ? "them" : "it", slots = { day: x.day, n: x.due, foe: foes, foes, hands: spell(x.hands ?? 0) }, free = { free: tells(x.paid === true ? "sparedTurn" : "sparedFree", {}, seed) };
      const ship: readonly Thing[] = by === "broke" ? [{ t: "ship", kind, at: [wx - 270, -110], long, turn: -24, as: "bow" }, { t: "ship", kind, at: [wx + 330, -150], long, turn: 20, as: "stern" }, { t: "bits", at: [wx + 20, -140], n: 10, far: 300, of: whose(kind), size: 44, seed }] : [court ? { t: "ship", kind, at: [wx + 40, -40 - ((shapeOf(kind)?.high ?? 0.5) * 1100) / 2], long: 1100, turn: 0 } : strikes(kind, [wx + 26, -36], long, -20)];
      // The ship that was held in the way is one that a hand had hold of.
      const shield = x.turn.foes.find((q) => q[1] !== x.kind && x.turn.hands.some(([, on]) => on === q[0]))?.[1] ?? x.turn.foes.find((q) => x.turn.hands.some(([, on]) => on === q[0]))?.[1] ?? x.kind;
      const hand = (part: string, to: Point, size: number): Thing => ({ t: "hand", part, from: [wx - 330, 420], bend: [wx - 330, 150], to, turn: -36, size }), did = by === "broke" && x.broke?.[0].startsWith("c:") === true ? x.broke[0] : null;
      const held: readonly Thing[] = by === "box" || by === "ship" ? [by === "box" ? { t: "box", n: seed % 6, at: [wx + 10, 14], size: 150, turn: -14 } : { t: "ship", kind: faceOf(shield), at: [wx + 20, 40], long: 380, turn: -8 }, hand("plain-fist", [wx - 90, 60], 130), { t: "bits", at: [wx + 10, -30], n: 7, far: 170, of: whose(kind), size: 34, seed }]
        // The hand that broke it stands between the two halves, and covers neither.
        : did !== null ? [{ t: "hand", part: partOf(did.slice(2)), from: [wx + 60, 460], bend: [wx - 30, 250], to: [wx + 24, 40], turn: -84, size: Math.min(170, sizeOf(did.slice(2))) }] : by !== null && by.startsWith("c:") ? [hand(partOf(by.slice(2)), [wx - 60, -40], 1.1 * sizeOf(by.slice(2)))] : by !== null && by.startsWith("p:") ? [{ t: "person", id: by.slice(2), at: [wx - 130, 160], high: 330 }] : [];
      const how_ = by === null ? tells("spared", {}, seed) : by === "box" ? tells("sparedBox", free, seed) : by === "ship" ? tells("sparedShip", free, seed) : by === "broke" ? (several && (x.broke?.[1] ?? 0) >= x.foes.length ? tells("sparedBrokeAll", free, seed) : several ? tells("sparedBrokeOf", { ...free, n: spell(x.broke?.[1] ?? 1) }, seed) : did !== null && did !== "c:palm" ? tells("sparedBrokeBy", { ...free, who: nameOf(did) }, seed) : tells("sparedBroke", free, seed)) : by === "let go" ? tells("sparedLet", free, seed) : by.startsWith("p:") ? tells("sparedPerson", { ...free, who: nameOf(by) }, seed) : by === "c:palm" ? tells("sparedHands", { ...free, it }, seed) : tells("sparedHand", { ...free, who: nameOf(by), it }, seed);
      const says_ = x.hands === undefined ? (several ? "loomsMany" : "looms") : x.others === true ? (several ? "loomsHeldMany" : "loomsHeld") : several ? "loomsFullMany" : "loomsFull";
      // In a low picture across the page it is seen from further off, or there would be an arm and no ship.
      return { of: shot(how, { sky, at: [wx + 70, -30], k: Math.min(covers(how, 900, 600), h / 470), turn: -3 * way, things: [her({ boxes: x.turn.boxes, wounds: x.turn.open, lid: 1, looks: [-0.8, -0.6] }), ...ship, ...held] }), tells: [[tells(says_, slots, seed), "tl"], [how_, "br"]], sees: SEES.spared.replace("{Foe}", upper(foes)) };
    }
    case "joins": {
      const id = x.who.slice(2), undated = (text: string): string => (how.said === x.day ? text.replace(/^Day \d+\. /, "") : text), slots = { day: x.day, who: nameOf(x.who), foe: x.of !== undefined ? aShip(x.of) : "it", ...says(x.who) }, sees = SEES.joins.replace("{who}", nameOf(x.who));
      if (x.who.startsWith("p:")) {
        const kind = Object.entries(book.foes).find(([, f]) => (f as { readonly frees?: string }).frees === id)?.[0], cell = x.from === "hard" || x.from === "boss";
        return { of: inDoor(cell ? "cell" : "hatch", id, how), narrow: how.cut === true ? 0.36 : slimDoor(how) ? 1 : 0.46, tells: [[undated(tells(cell && kind !== undefined ? "freed" : x.from === "lifeboat" ? "pod" : "came", { ...slots, foe: kind === undefined ? "it" : theShip(kind) }, seed)), slimDoor(how) ? "bl" : "tl"]], sees };
      }
      return { of: shot(how, { sky: skyOf(x.act), at: [0, -20], k: fits(how, 760, 560), things: [...(x.of === undefined ? [] : [{ t: "ship", kind: faceOf(x.of), at: [250, -190], long: 760, turn: 16, as: "stern" } as Thing, { t: "bits", at: [130, -60], n: 9, far: 330, of: whose(x.of), size: 54, seed } as Thing]), { t: "hand", part: id, from: [-470, 330], bend: [-330, 130], to: [-170, 60], turn: -14, size: 220 }] }), tells: [[undated(tells(x.of !== undefined ? "cut" : x.from === "port" ? "bought" : x.from === "quiet" ? "grown" : "found", slots, seed)), "tl"]], sees };
    }
    case "meets": {
      const kind = faceOf(x.kind), others = x.foes.filter((f) => f[1] !== x.kind).map((f) => faceOf(f[1])).slice(0, 3), sole = new Set(x.foes.map((f) => f[1])).size <= 1 && x.foes.length <= 1 || book.groups[x.group]?.rank !== "fight", foe = !sole ? "" : book.groups[x.group]?.rank === "fight" ? aShip(x.kind) : theShip(x.group), foes = gang(x.foes.map((f) => f[1]));
      const text = x.keeps !== undefined ? x.since === undefined ? tells(x.old === undefined ? "keepDay" : "keepOld", { day: x.day, ...whomOf(x.keeps, x.old) }, seed) : tells("keep", { later: later(x.since), ...says(x.keeps) }, seed) : x.again === true ? tells("again", { later: later(x.since ?? 0) }, seed) : x.since === undefined ? tells(sole ? "meetsFirst" : "meetsManyFirst", { day: x.day, foe, foes }, seed) : x.since === 0 ? tells(sole ? "meetsThen" : "meetsManyThen", { foe, foes }, seed) : tells(sole ? "meets" : "meetsMany", { later: later(x.since), foe, foes }, seed);
      const sees = SEES.meets.replace("{Foe}", upper(sole ? foe : foes)), great = longOf(kind) > 1000;
      // A great one is seen from outside first: she is small under it. Any other comes at her from close by.
      if (great) { const high = shapeOf(kind)?.high ?? 0.5, long = isCourt(kind) ? 3300 : 2300, k = fits(how, isCourt(kind) ? 2900 : 2500, 620 + high * long * 0.9); return { of: shot(how, { sky, at: [868 + 60 * way, 250 - (high * long) / 2 + 40], k, turn: isCourt(kind) ? 0 : -3 * way, things: [{ t: "ship", kind, at: [isCourt(kind) ? 868 : 1000, -90 - (high * long) / 2], long, turn: isCourt(kind) ? 0 : -4 }, her({ boxes: x.boxes, lid: 1, looks: [0, -1] })] }), tells: [[text, "tl"]], sees }; }
      const long = longOf(kind), at: Point = [1010, -130];
      return { of: shot(how, { sky, at: [1150, 60], k: covers(how, 1000, 560), turn: -5, things: [...others.map((k, i): Thing => ({ t: "ship", kind: k, at: [[1520, -96], [1330, -230], [1700, -210]][i] as unknown as Point, long: longOf(k) * [0.62, 0.5, 0.42][i]!, turn: -10 })), her({ boxes: x.boxes, lid: 1, looks: [-0.6, -1] }), { t: "ship", kind, at, long, turn: -14 }] }), tells: [[text, "bl"]], sees };
    }
    case "before": { const k = covers(how, 760, 480); return { of: shot(how, { sky, at: [760, 210], k, turn: 5, things: [her({ wounds: [0, Math.min(16, x.n * 0.7), 0, 0, 0] }), strikes(x.kind, [900, 200], longOf(x.kind), -16), { t: "bits", at: [900, 150], n: 8, far: 240, of: "hers", size: 40, seed }] }), tells: [[tells("before", { day: x.day, foe: aShip(x.kind), n: x.n }, seed), "tl"]], sees: SEES.before.replace("{Foe}", upper(aShip(x.kind))) }; }
    case "near": { const t = x.turn, wounds = t.cut, k = fits(how, 1900, 700) * 1.12; return { of: shot(how, { sky: "hot", at: [868, 170], k, turn: 7 * way, things: [her({ wounds, boxes: t.boxes, lid: 0.45, looks: [-0.5, 0.4] }), ...wounds.flatMap((n, rib): Thing[] => (n < 4 ? [] : [{ t: "blood", at: [RIBS[rib]! + 20, CUT + 60], n: 5, far: 200, size: 13, seed: seed + rib, way: [0.4, 0.5] }]))] }), tells: [[tells("near", { day: x.day, foe: x.sole ? theShip(x.kind) : gang(x.foes), n: t.blood }, seed), "tl"]], sees: SEES.beat.replace("{Foe}", upper(theShip(x.kind))) }; }
    case "holds": {
      const ids = new Set(x.turn.foes.filter((f) => f[1] === x.kind).map((f) => f[0])), on = x.turn.hands.filter(([, o]) => o !== null && ids.has(o)).map(([c]) => c).slice(0, 5), kind = faceOf(x.kind), long = Math.min(900, Math.max(700, longOf(kind))), high = Math.min(300, ((shapeOf(kind)?.high ?? 0.6) * long) / 2), n = on.length;
      const hands = on.map((card, i): Thing => { const u = n === 1 ? 0.1 : -1 + (2 * i) / (n - 1), x0 = u * 330, a = -90 - u * 26, b = (a * Math.PI) / 180, size = sizeOf(card) * 1.08, to: Point = [x0 - Math.cos(b) * size * 0.7, high * 0.2 - Math.sin(b) * size * 0.95 + Math.abs(u) * 20]; return { t: "hand", part: partOf(card), from: [x0 * 1.7, 640], bend: [x0 * 1.35 + (u < 0 ? -40 : 40), to[1] + 170], to, turn: a, size, ...(u > 0 ? { flip: true } : {}) }; });
      return { of: shot(how, { sky, at: [0, 60], k: covers(how, 860, 560), turn: 3 * way, things: [{ t: "ship", kind, at: [0, -20], long, turn: -10 }, ...hands.toSorted((a, b) => (b as Hand).size - (a as Hand).size)] }), tells: [[n === 1 ? tells("holdsOne", {}, seed) : tells("holds", { n: spell(n) }, seed), "tl"]], sees: SEES.holds.replace("{foe}", theShip(x.kind)) };
    }
    case "beat": {
      const t = x.turn, mine = t.hits.filter(([k]) => k === x.kind), hit = [...(mine.length > 0 ? mine : t.hits)].sort((a, b) => b[2] - a[2])[0], deepest = t.cut.indexOf(Math.max(...t.cut)), rib = hit?.[1] ?? (t.cut[deepest]! > 0 ? deepest : 1), blunt = hit?.[3] === 1, wx = RIBS[rib]!, step = x.of - x.nth, k = covers(how, [0, 330, 450, 590][Math.min(3, step)]!, [0, 260, 330, 440][Math.min(3, step)]!) * (x.of === 1 ? 0.62 : 1), turn = [-15, -9, -4][Math.min(2, step - 1)]! * way, long = Math.min(900, longOf(x.kind) * 1.05);
      const ship = isCourt(x.kind) ? { t: "ship", kind: faceOf(x.kind), at: [wx + 40, 178 - ((shapeOf(faceOf(x.kind))?.high ?? 0.5) * 1100) / 2], long: 1100, turn: 0 } as Thing : strikes(x.kind, [wx - 18, 150], long, -16 - 6 * (x.of - step));
      // In a low panel that has the whole width the camera stands higher: what strikes her has to be in the picture.
      const low = w / h > 3; return { of: shot(how, { sky: step === 1 && x.of > 1 ? "hot" : x.of - x.nth === 2 || x.of === 1 ? "warm" : sky, at: [wx + 55, low ? 150 : 232], k, turn, things: [her({ wounds: t.cut, boxes: t.boxes }), ship, { t: "bits", at: [wx + 30, blunt ? 120 : 160], n: 7 + 2 * x.nth, far: 210, of: "hers", size: 40, seed: seed + x.nth, way: [0.4, -0.3] }, ...(blunt ? [] : [{ t: "blood", at: [wx + 20, 300], n: 5 + 2 * x.nth, far: 210, size: 14 + x.nth, seed: seed + 7 + x.nth, way: [0.8, 0.3] } as Thing])] }), tells: [[x.nth === 0 ? tells("left", { n: t.blood }, seed) : tells("count", { n: t.blood }, seed), "bl"]], sees: SEES.beat.replace("{Foe}", upper(theShip(x.kind))) };
    }
    case "bleeds": {
      // Nothing strikes her any more: she lies there alone among what is left of them, and it runs on.
      const t = x.turn, sum = t.open.reduce((a, b) => a + b, 0), mid = sum === 0 ? 2 : t.open.reduce((a, b, i) => a + b * i, 0) / sum, sx = RIBS[Math.round(mid)] ?? 868, wide = w / h > 1.35;
      return { of: shot(how, { sky: t.blood > 0.3 * t.max ? "hot" : "red", at: [wide ? 868 : Math.max(620, Math.min(1080, sx)), 150], k: wide ? fits(how, 1790, 900) * 1.04 : covers(how, 1050, 1000), turn: -9 * way, things: [{ t: "bits", at: [sx, -190], n: 16, far: 760, of: whose(faceOf(x.kind)), size: 58, seed }, her({ wounds: t.open, boxes: t.boxes, lid: 0.4, looks: [sx < 1000 ? -1 : 0, 0.3], arms: atWork(t, null, "") }), ...[...t.open.entries()].filter(([, n]) => n > 0).map(([rib, n], i): Thing => ({ t: "blood", at: [RIBS[rib]! + 20, CUT + 60], n: Math.min(13, 4 + Math.round(n / 2)), far: 260 + n * 9, size: 13 + Math.min(9, n / 2), seed: seed + 20 + i, way: [i % 2 === 0 ? 0.5 : -0.4, 0.55] }))] }), tells: [[/* one blood more or less is no story */ x.had - t.blood < 0.07 * t.max ? tells(t.blood > 0.2 * t.max ? "lowestMuch" : "lowest", { n: t.blood }, seed) : tells(x.said === true ? "bleeds" : "bleedsFrom", { n: t.blood, had: x.had }, seed), way > 0 ? "br" : "bl"]], sees: SEES.bleeds };
    }
    case "lowest": case "blow": {
      const t = x.turn, wounds = x.s === "blow" ? t.open : t.cut, kind = faceOf(x.kind), court = isCourt(kind), long = court ? 1500 : Math.min(980, Math.max(780, longOf(kind))), high = (shapeOf(kind)?.high ?? 0.6) * long, sum = wounds.reduce((a, b) => a + b, 0), mid = sum === 0 ? 1.6 : wounds.reduce((a, b, i) => a + b * i, 0) / sum, sx = court ? 800 : mid > 1.8 ? 610 : 1010, at: Point = [sx, court ? 176 - high / 2 : -40 - high * 0.34];
      const ship: Thing = { t: "ship", kind, at, long, turn: court ? 0 : -18, as: "strikes" }, arms = atWork(t, { at, r: [long * 0.3, high * 0.34] }, x.kind), worst = [...wounds.entries()].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const close = !court && seed % 3 === 1 && sx > 900, wide = w / h > 1.35, k = close ? covers(how, 1330, 720) : wide ? fits(how, 1790, 960) * 1.04 : covers(how, 1050, 1050), look: Point = [at[0] - 1360, at[1] - 333];
      // The red sky belongs to the worst of all. Where she had a third of her blood left, it is only hot.
      return { of: shot(how, { sky: x.s === "lowest" && t.blood > 0.3 * t.max ? "hot" : "red", at: [close ? 1060 : wide ? 860 : Math.max(620, Math.min(1080, sx + 150)), court ? 170 : close ? 140 : 110], k, ...(seed % 5 === 2 ? { mirror: true } : {}), turn: -10 * (court ? 0.5 : 1) * way, things: [{ t: "bits", at: [sx, 0], n: 14, far: 620, of: "hers", size: 42, seed, way: [0, -0.1] }, ...(court ? [] : [ship]), her({ wounds, boxes: t.boxes, lid: x.s === "blow" ? 0.25 : 0.5, looks: [look[0] / 900, look[1] / 700], arms }), ...(court ? [ship] : []), ...worst.map(([rib, n], i): Thing => ({ t: "blood", at: [RIBS[rib]! + 20, CUT + 60], n: Math.min(13, 4 + Math.round(n / 2)), far: 260 + n * 13, size: 13 + Math.min(9, n / 2), seed: seed + 20 + i, way: [i % 2 === 0 ? 0.5 : -0.4, 0.55] }))] }), tells: [[x.s === "lowest" ? tells(t.blood > 0.2 * t.max ? "lowestMuch" : "lowest", { n: t.blood }, seed) : t.cost !== undefined && !(t.hits.length === 1 && t.hits[0]![2] === x.n) ? tells(x.said === true ? "lostTurn" : "lostTurnMuch", { n: x.had, m: x.n }, seed) : x.said === true ? tells(t.hits.some((q) => q[3] === 1) && x.n >= x.had ? "lostNext" : "lostLast", { m: x.n }, seed) : x.n >= x.had && t.hits.some((q) => q[3] === 1) ? tells("lost", { n: x.had, m: x.n }, seed) : tells("lostMuch", { n: x.had }, seed), way > 0 ? "br" : "bl"]], sees: SEES.lowest.replace("{foe}", theShip(x.kind)) };
    }
    case "earns": {
      const kind = faceOf(x.kind), id = x.who.slice(2), { did } = x, slots = { ...says(x.who), who: nameOf(x.who), n: 0 }, long = Math.min(1250, Math.max(900, longOf(kind)));
      // What they did most of, as it is counted: damage, blows that came to nothing, blood that stayed in her, or hands.
      const n = Math.round, here = x.took === undefined ? "" : ` ${tells(x.took.only ? "tookOnly" : "tookHere", { n: x.took.n, what: x.took.by.map(striker).join(" and ") }, seed)}`, text = ((did.once ?? 0) >= (x.who.startsWith("p:") ? 2 : 3) ? tells("once", { ...slots, n: spell(did.once) }, seed) : did.ofHull > 0.5 && x.small !== true ? tells("mostHull", slots, seed) : did.blows >= 2 && did.hull < 30 ? tells("blows", { ...slots, n: spell(n(did.blows)) }, seed) : did.hands >= 3 && did.hull + did.stopped + did.closed < 20 ? tells("hands", { ...slots, n: spell(n(did.hands)) }, seed) : did.hull >= did.stopped + did.closed ? tells("someHull", { ...slots, n: n(did.hull) }, seed) : did.stopped >= did.closed ? tells("stopped", { ...slots, n: n(did.stopped) }, seed) : tells("saved", { ...slots, n: n(did.closed) }, seed)) + here, sees = SEES.earns.replace("{who}", nameOf(x.who)).replace("{foe}", theShip(x.kind));
      // Where no picture before this one has shown the fight, it says here against whom it was, and how long after they had come.
      const sole = x.meets === undefined ? "" : book.groups[x.meets.group]?.rank === "fight" ? (x.meets.foes.length > 2 ? `${aShip(x.kind)} and ${spell(x.meets.foes.length - 1)} others` : gang(x.meets.foes)) : theShip(x.meets.group), first: readonly (readonly [string, At])[] = x.meets === undefined ? [] : [[x.meets.since === undefined ? tells(x.meets.old === undefined || w < 700 ? "keepAtDay" : "keepAtOld", { ...whomOf(x.who, x.meets.old), day: x.day, foe: sole }, seed) : tells("keepAt", { ...slots, later: later(x.meets.since), foe: sole }, seed), x.who.startsWith("p:") ? "tr" : "tl"]], said = (alone: At): readonly (readonly [string, At])[] => (first.length === 0 ? [[text, alone]] : [...first, [text, "br"]]);
      // Somebody aboard has a face when they do it: they stand close to us, at the left, and beyond them is what they do it to.
      if (x.who.startsWith("p:")) {
        const k = covers(how, 760, 400), wide = w / k, high = h / k, at: Point = [900, 60], floor = at[1] + high / 2, tall = Math.min(0.9 * high, 0.62 * wide);
        return { of: shot(how, { sky: "warm", at, k, things: [her({ boxes: x.turn?.boxes ?? [], wounds: x.turn?.open ?? [], lid: 0.9, looks: [-0.4, -1] }), { t: "ship", kind, at: [at[0] + wide * 0.17, at[1] + 24 - 0.42 * (shapeOf(kind)?.high ?? 0.6) * 0.62 * wide], long: 0.62 * wide, turn: -9, as: "strikes" }, { t: "bits", at: [at[0] + wide * 0.12, at[1] - 20], n: 16, far: wide * 0.36, of: whose(kind), size: wide * 0.05, seed }, { t: "person", id, at: [at[0] - wide * 0.27, floor + tall * 0.1], high: tall * 1.06 }] }), tells: said("tr"), narrow: first.length === 0 ? 1 : 0.5, sees };
      }
      const others = (x.turn?.hands ?? []).filter(([c, o]) => c !== id && o !== null && o.startsWith("f")).slice(0, 1).map(([c]): Thing => ({ t: "hand", part: partOf(c), from: [640, 600], bend: [780, 330], to: [540, 130], turn: -160, size: sizeOf(c) * 1.15 }));
      return { of: shot(how, { sky: "warm", at: [0, 0], k: covers(how, 1500, 640), turn: -6 * way, things: [{ t: "ship", kind, at: [110, -20], long, turn: -8 }, { t: "bits", at: [80, 30], n: 24, far: 720, of: whose(kind), size: 62, seed }, ...others, { t: "hand", part: id, from: [-600, 560], bend: [-440, 340], to: [-230, 140], turn: -38, size: 250 }] }), tells: said("tl"), ...(first.length === 0 ? {} : { narrow: 0.6 }), sees };
    }
    case "breaks": {
      const kind = faceOf(x.kind), long = Math.min(1500, Math.max(1050, longOf(kind))), text = x.said === true || x.by === null ? tells(x.many ? "breaksMany" : "breaks", {}, seed) : x.by === "box" ? tells(x.boxes <= 1 ? "byOneBox" : "byBox", { n: Math.max(1, x.boxes) }, seed) : x.by === "ship" ? tells("byShip", {}, seed) : x.by.startsWith("p:") ? tells("byPerson", { who: nameOf(x.by) }, seed) : x.by === "c:palm" ? tells(x.many ? "breaksMany" : "breaks", {}, seed) : tells("byPart", { who: nameOf(x.by) }, seed);
      const by: readonly Thing[] = x.by === "box" ? [{ t: "goes", from: [-760, 420], to: [-140, 90], wide: 110, n: 5 }, { t: "box", n: seed % 6, at: [-20, 30], size: 190, turn: 22 }] : x.by === null || x.by === "ship" || x.by.startsWith("p:") ? [] : [{ t: "hand", part: x.by === "c:palm" ? "plain-fist" : x.by.slice(2), from: [320, 640], bend: [170, 420], to: [70, 210], turn: -104, size: 290 }];
      return { of: shot(how, { sky, at: [0, 10], k: covers(how, 1700, 660), things: [{ t: "bits", at: [0, 0], n: 26, far: 800, of: whose(kind), size: 72, seed }, { t: "ship", kind, at: [-0.44 * long, 70], long, turn: -22, as: "bow" }, { t: "ship", kind, at: [0.46 * long, -80], long, turn: 16, as: "stern" }, ...by] }), tells: [[text, "bl"]], sees: SEES.breaks.replace("{Foe}", upper(theShip(x.kind))) };
    }
    // In a narrow panel it is the chair that is seen, with what sits in it whole.
    case "cabin": return { of: x.how === "tossed" ? { of: "cabin-tossed", ...((share) => (share > 0.86 ? {} : { shows: [0.07, 0, share, 1] as const }))((w / h) * (941 / 1672)) } : calm(how), sees: SEES[x.how], ...(x.how === "calm" ? { tells: [[tells("sits", {}, seed), "bl"]] as const } : {}) };
    case "cell": { const id = x.who.slice(2); return { of: inDoor("cell", id, how), narrow: how.cut === true ? 0.36 : slimDoor(how) ? 1 : 0.46, tells: [[x.in === undefined ? tells("cell", { who: nameOf(x.who) }, seed) : tells("cellIn", { who: nameOf(x.who), foe: theShip(x.in) }, seed), slimDoor(how) ? "bl" : "tl"]], sees: SEES.cell.replace("{who}", nameOf(x.who)) }; }
    case "rests": return { of: shot(how, { sky: "night", at: [700, 262], k: fits(how, 2500, 700), things: [her({ shut: true, lid: 0 })] }), tells: [[tells(x.days === 1 ? "restsOne" : "rests", { day: x.day, n: spell(x.days) }, seed), "tl"]], sees: SEES.rests };
    case "boss": {
      const kind = faceOf(x.group in book.foes ? x.group : x.kind), long = isCourt(kind) ? 2100 : 1560, high = (shapeOf(kind)?.high ?? 0.5) * long, by = x.box === true ? "box" : x.by, k = covers(how, 1900, Math.min(820, Math.max(560, high)));
      const done: readonly Thing[] = by === "box" ? [{ t: "goes", from: [-900, 330], to: [-350, 130], wide: 90, n: 4 }, { t: "goes", from: [-900, 60], to: [-420, -110], wide: 90, n: 4 }, { t: "box", n: 1, at: [-250, 95], size: 190, turn: 24 }, ...(x.boxes > 1 ? [{ t: "box", n: 3, at: [-330, -140], size: 190, turn: -16 } as Thing] : [])] : by === null || by === "ship" || by.startsWith("p:") ? [{ t: "hand", part: "plain-hold", from: [-900, 620], bend: [-640, 400], to: [-450, 220], turn: -36, size: 230 }] : [{ t: "hand", part: partOf(by.slice(2)), from: [-900, 640], bend: [-620, 410], to: [-430, 210], turn: -36, size: 290 }];
      const said = (x.box ?? by === "box") ? tells(x.boxes <= 1 ? "byOneBox" : "byBox", { n: Math.max(1, x.boxes) }, seed) : x.did !== undefined && by !== null && by !== "c:palm" ? tells("topped", { who: nameOf(by), n: x.did }, seed) : x.cost <= 0 ? tells("bossFree", {}, seed) : x.long <= 3 ? tells(x.long === 1 ? "bossOne" : "bossTurns", { n: spell(x.long) }, seed) : tells("bossCost", { n: x.cost }, seed);
      return { of: shot(how, { sky, at: [0, 20], k, turn: -7 * way, things: [{ t: "ship", kind, at: [320, -30], long, turn: isCourt(kind) ? 0 : 2, as: "strikes" }, ...done, { t: "bits", at: [-180, 0], n: 16, far: 430, of: whose(kind), size: 60, seed, way: [-0.35, 0] }] }), tells: [[tells("boss", { day: x.day, foe: theShip(x.group in book.foes ? x.group : x.kind) }, seed), "tl"], [said, "br"]], sees: SEES.boss.replace("{Foe}", upper(theShip(kind))) };
    }
    case "easy": {
      // Only the worst of them is named: three names were larger than the picture they stood on.
      const said = tells(x.with === undefined || (x.way % 2 === 1 && !x.with.out) ? "easy" : x.with.out ? "easyOut" : "easyWith", { day: x.day, foes: aShip(x.worst), ...(x.with === undefined ? {} : { who: nameOf(x.with.who) }) }, seed), rider = (at: Point, high: number): readonly Thing[] => (x.with === undefined ? [] : [{ t: "person", id: x.with.who.slice(2), at, high }]);
      // Told another way: she flies on, and what lies behind her gets more and more. The one that is named lies in the clear, right under her; those before it are small already, far behind.
      if (x.way % 2 === 1) {
        const halves = (foe: string, [u, y]: Point, k: number, i: number): Thing[] => { const kind = faceOf(foe), long = Math.min(900, longOf(kind)) * k; return [{ t: "ship", kind, at: [u - 0.25 * long - 50 * k, y], long, turn: -30 + i * 23, as: "bow" }, { t: "ship", kind, at: [u + 0.25 * long + 50 * k, y - 40 * k], long, turn: 24 + i * 31, as: "stern" }, { t: "bits", at: [u, y], n: 5, far: 260 * k, of: whose(kind), size: 46 * k, seed: seed + i }]; };
        return { of: shot(how, { sky, at: [760, 130], k: fits(how, 1500, 1500), turn: -5, things: [...x.trail.slice(0, -1).toReversed().flatMap((foe, i) => halves(foe, [230 - 60 * i, 40 + 170 * i], 0.42, i + 1)), ...halves(x.worst, [800, 250], 1.1, 0), her({ at: [330, -420 - 30 * x.nth], k: 0.72, shut: true, lid: [0.6, 0.35, 0.12][x.nth] ?? 0.4, looks: [1, 0.1] })] }), tells: [[said, "bl"]], sees: SEES.easy.replace("{Foe}", upper(theShip(faceOf(x.worst)))) };
      }
      // Three times the same picture, and each time another ship goes by in two halves: only her eye changes.
      const kind = faceOf(x.worst), long = Math.min(620, longOf(kind)), lid = (x.of === 1 ? [0.5] : x.of === 2 ? [0.95, 0.14] : [0.95, 0.5, 0.14])[x.nth] ?? 0.5, k = fits(how, 760, 760), up = x.with === undefined ? 0 : 130, broad = w > 1.55 * h;
      return { of: shot(how, { sky, at: [broad ? 1210 : 1370, broad && x.with !== undefined ? -50 : 14], k, things: [{ t: "ship", kind, at: [1190, -96 - 12 * x.nth - up], long, turn: -30 + 46 * x.nth, as: "bow" }, { t: "ship", kind, at: [1548, -128 + 18 * x.nth - up], long, turn: 26 + 32 * x.nth, as: "stern" }, { t: "bits", at: [1370, -90 - up], n: 9, far: 300, of: whose(kind), size: 38, seed: seed + x.nth }, her({ boxes: x.boxes, lid, looks: lid > 0.4 ? [0, -1] : [0, 0.4] }), ...rider([1480, 92], 260)] }), tells: [[said, "tl"]], ...(broad ? { narrow: 0.44 } : {}), sees: SEES.easy.replace("{Foe}", upper(theShip(kind))) };
    }
    case "sum": {
      // What it all came to, where no picture has said it yet, and who came aboard; below that the captain, whose brain no words lie on.
      const all = [...(x.said === true ? [] : [x.cost <= 0 ? tells("easyAll", {}, seed) : tells("easyFew", { n: x.cost }, seed)]), ...(x.guests === undefined || x.way % 2 === 1 ? [] : [tells("guests", { who: x.guests.map(nameOf).join(" and ") }, seed)])].join(" "), cost: readonly (readonly [string, At])[] = all === "" ? [] : [[all, "tl"]];
      // The second time it is those who are aboard: each in a door of the long passage.
      if (x.way % 2 === 1 && x.people.length > 0) { const doors: readonly (readonly [Point, number])[] = [[[0.115, 0.95], 0.6], [[0.885, 0.95], 0.6], [[0.25, 0.82], 0.42], [[0.75, 0.82], 0.42], [[0.335, 0.73], 0.29], [[0.665, 0.73], 0.29]]; return { of: { of: "passage-lit", lays: slimFirst(x.people).slice(0, 6).map((id, i) => stands(id, doors[i]![0], doors[i]![1]).lay).toReversed() }, tells: [...cost, [tells("looks", {}, seed), "br"]], sees: "The long passage in her, doors on both sides, and somebody in every door." }; }
      return x.way % 2 === 1 ? { of: "whole-asleep", tells: [...cost, [tells("sleeps", {}, seed), "br"]], sees: SEES.rests } : { of: { ...calm(how), ...(x.guests === undefined ? {} : { lays: x.guests.map((g, i, all) => stands(g.slice(2), [Math.min(0.635 + 0.13 * i, 0.42 + Math.min(1, ((w / h) * 941) / 1672) / 2 - 0.09 * (all.length - 1 - i)), 0.93 + 0.03 * i], 0.56, 1672 / 941).lay) }) }, tells: [...cost, [tells("sits", {}, seed), w < 800 ? "bl" : "br"]], sees: SEES.calm };
    }
    case "thrown": return { of: "bays", tells: [[tells("thrown", { n: x.n }, seed), "tl"]], sees: "" };
    case "waits": {
      // Its painted trace, nine plates and one gone, told nobody anything who had not met it: this one stands there itself, far off, beside its words and not behind them.
      if (x.id === "glasshouse") { const k = fits(how, 1000, 900), right = Math.min(0.24 * w, 0.5 * w - 0.4 * 0.9 * h); return { of: shot(how, { sky: "night", at: [0, 0], k, things: [{ t: "ship", kind: x.id, at: [Math.max(0, right) / k, 10], long: (0.86 * h) / k, turn: 0 }] }), tells: [[WAITS[x.id]!.tells!, "tl"]], narrow: 0.46, sees: WAITS[x.id]!.sees }; }
      const is = WAITS[x.id], scene = WAITING[x.id]?.(x.slots), names = Object.fromEntries(Object.entries(x.slots).map(([k, v]) => [k, tongue.name(v)])); return { of: scene === undefined ? "bays" : { of: scene.of, ...(scene.lays === undefined ? {} : { lays: scene.lays }) }, ...(is?.tells === undefined ? {} : { tells: [[is.tells.replace("{Foe}", x.slots["foe"] === undefined ? "Somebody" : upper(theShip(x.slots["foe"]))), "tl"]] as const }), sees: (is?.sees ?? "").replace(/\{(\w+)\}/g, (_, k: string) => names[k] ?? "") }; }
  }
}

/** The scene as a panel in this box. `corners`: where its edges are not level. */
export function panelOf(x: Scene, id: string, box: Box, told: Told, nth: number, corners?: readonly Point[], cut = false, said?: number): Panel {
  const it = make(x, { w: box[2], h: box[3], act: told.act, seed: told.seed + nth * 7, ...(cut ? { cut: true } : {}), ...(said === undefined ? {} : { said }) }), lean: readonly [number, number] = corners === undefined ? [0, 0] : [Math.max(0, corners.at(-1)![0] - box[0], corners[0]![0] - box[0]), Math.max(0, box[0] + box[2] - corners[1]![0], box[0] + box[2] - corners[2]![0])];
  return { id, box, ...(corners === undefined ? {} : { corners }), picture: typeof it.of === "string" ? { of: it.of } : it.of, sees: it.sees, says: (it.tells ?? []).map(([text, at]) => caption(text, box, at, lean, it.narrow)) };
}
export { shaken };
