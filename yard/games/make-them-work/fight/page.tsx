// The fight's page. The room and his row (board.tsx) stand over the hand; what a held card, or one of theirs at his next desk, would
// make of the turn is on the board before anything is let go, and both ways to end the turn say what they come to. OVERTIME is
// played as a night: the office goes dark, the hand gives way to a clock, and the hours run up beside it.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Hand } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { layHand } from "../../../packages/shell/src/ui/hand/lay.ts";
import { type Seated, seated } from "../../../packages/shell/src/ui/hand/places.ts";
import { useHandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import { TABLE, type HandCard, type Way } from "../../../packages/shell/src/ui/hand/plays.ts";
import { TurnEnds } from "../../../packages/shell/src/ui/hand/TurnEnds.tsx";
import { tooDear } from "../../../packages/shell/src/ui/hand/words.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { CITIES, cityOf, DEPTHS } from "../content/cities.ts";
import { beginsWith, saidAt } from "../content/says.ts";
import { ENDINGS, GROUP_NAMES, words } from "../content/words.ts";
import { wornOf } from "../content/gear.ts";
import { PARTNER } from "../content/who.ts";
import type { Model } from "../client/engine.ts";
import { FIGHT } from "../client/engine.ts";
import { Face } from "../client/figure/index.tsx";
import { glyphs } from "../client/glyphs.tsx";
import type { Props } from "../client/parts.tsx";
import { Bar, Behind, barOf, faceOf, key, looksOf, uidOf } from "../client/parts.tsx";
import { follows } from "../client/sound.ts";
import { ASKS, type Heard, Talk } from "../client/talk.tsx";
import { placeOfFight } from "../client/town.ts";
import { seatOf, Board, type Scene, count, placeOf, placesOf } from "./board.tsx";
import { One, useDot } from "./crowd.tsx";
import { LATE_NIGHT, dropOn, stays } from "./cards.ts";
import { ALL as CARDS, alsoSays, higherIn, seatsOf, whoOf } from "./joins.ts";
import { AskedSheet, type Told } from "./asked.tsx";
import { SeatsLeft, useTold } from "./joins-page.tsx";
import { type Shown, signedOf } from "./door.ts";
import { mayCome } from "./along.ts";
import { Flying } from "./fx.ts";
import { GREAT, GREAT_KEYS } from "./great.ts";
import { type Lay, cellOf, heart, layOf } from "./lay.ts";
import { BOSS_SAYS, ME, PEOPLE, amid, inSentence, readWho, worksOf } from "./people.ts";
import { find, usePlay } from "./play.tsx";
import { CLOCK_STANDS } from "./pace.ts";
import { type Ahead, GNOME, type Turn, ahead, now as hoursNow, moved, showsNew, tomorrow, tried, withIt, withPerson } from "./read.ts";
import { WayHome, affords, goes, there, useLifted } from "./seat.tsx";
import { DUE, type Ev, type Fight, type Man, LATE, type Missing, NIGHT, bites, buildingOf, cardOf, costOf as costNow, foremost, forNothing, freeSeats, highest, hasSeat, idle, isAtIt, isLate, laidFor, mostCans, offerNow, roundsOf, seatKey, reviewerOf, manyOf, names, theLast } from "./rules.ts";
import { stoppedOf } from "./noise.ts";
import { type Sign, jobOf } from "./says.ts";

/** What this page keeps of the hand: the card that is up, and for one that takes two of his, the first of them. */
export type HandLocal = { readonly up: number | null; readonly first: number | null };

const FLIES: Readonly<Record<string, Sign>> = { emails: "email", calls: "call", shrug: "shrug", push: "hours" };
const svgOf = (name: string): string => `<svg viewBox="0 0 24 24" width="100%" height="100%">${glyphs[name]?.svg ?? ""}</svg>`;

/** What a fight tells of itself, for him to speak in it (client/talk.tsx). */
const heard = (f: Fight): Heard => ({ turn: f.day, patience: f.patience, most: f.most, handed: f.day === 1 && f.crew.length === f.along + 1 ? f.room.reduce((n, m) => n + m.week - m.free, 0) : 1, signed: f.crew.filter((m) => m.card === undefined).length - 1 - f.along });
/** Which fight of his run it is, from 0, and wherever it began: he said the same twice, for one that began on a bus was not counted (two players by hand, 2026-12-29). */
const nth = (o: NonNullable<Model["obs"]>): number => o.tally.won.fight + o.tally.won.hard;

/** Where somebody is on the page now; his patience is at 0. */
function spotOf(f: Fight, l: Lay, id: number): readonly [number, number] {
  if (id === 0) return [l.side.x + l.side.w + (l.phone ? 22 : 46), l.side.y + (l.phone ? 30 : 44)];
  const i = f.crew.findIndex((m) => m.id === id), j = f.room.findIndex((m) => m.id === id);
  // Whoever is at it from upstairs stands behind his door.
  if (i < 0 && j < 0 && f.lift.some((m) => m.id === id)) return [l.building.x + l.building.w - l.building.h * 0.4, l.building.y + l.building.h * 0.45];
  return i >= 0 ? heart(l, cellOf(l, 0, i, laidFor(f, 0))) : j >= 0 ? heart(l, cellOf(l, 1, j, f.room.length)) : [l.hand.x + l.hand.w / 2, l.hand.y];
}

/** The board with a card let go on it, as far as it shows before the turn: steps, cans, rivals, weeks and what lies on the table. */
function withCard(f: Fight, w: Fight): Fight {
  const now = new Map([...w.crew, ...w.room].map((m) => [m.id, m] as const));
  return { ...f, desk: w.desk, sits: w.sits, crew: f.crew.map((m) => ((x) => (x === undefined ? m : { ...m, step: x.step, cans: x.cans, rivals: x.rivals, asleep: x.asleep }))(now.get(m.id))), room: f.room.map((m) => ((x) => (x === undefined || x.id !== m.id || w.crew.some((q) => q.id === m.id) ? m : { ...m, free: x.free, week: x.week }))(now.get(m.id))) };
}
/** The turn after a card: whoever signs through the card itself signs too, for they stand in the room still as it is shown, and whoever has to make room for them goes home. */
function withSigned(t: Turn, f: Fight, w: Fight): Turn {
  const gone = f.room.filter((m) => !w.room.some((x) => x.id === m.id)).map((m) => m.id), home = [...f.crew.map((m) => m.id), ...gone].filter((id) => !w.crew.some((x) => x.id === id));
  return gone.length + home.length === 0 ? t : { ...t, signs: new Set([...t.signs, ...gone]), goes: new Set([...t.goes, ...home]) };
}
/** Whether the card that is up has two of his trade places, and not one outdo the other. */
const swaps = (f: Fight, up: number | null): boolean => f.cards.some((c) => uidOf(c.uid) === up && CARDS[c.id]!.does[0]!.v === "swap");
/** Of whom a card speaks that says "the highest": of several who are level it is one, and he is shown (two players by hand, 2026-12-29). */
const HIGHEST: Readonly<Record<string, (f: Fight) => Man | null>> = { month: highest, highest, thread: highest, party: foremost };
const highestFor = (f: Fight, id: string | undefined): Man | null => (id === undefined ? null : ((v) => (v === undefined ? null : HIGHEST[v]!(f)))(CARDS[id]?.does.map((u) => u.v).find((v) => HIGHEST[v] !== undefined)));
const GHOST = -7;
/** Who of his hand has too few seats free, where the card that is up is somebody and one of the row has to go home for them (joins.ts); null for any other card. */
const homeFor = (f: Fight, up: number | null): string | null => ((who) => (who === null || hasSeat(f, who) ? null : who))(whoOf(f.cards.find((c) => uidOf(c.uid) === up)?.id ?? ""));
/**
 * The turn as it is, and what one of theirs would hand over in his row. Everybody else's number stays: with them all changed, and END TURN not, "I thought something was wrong until I moved the mouse away"
 * (a player at a desk, 2026-12-30). What the whole row would gain stands beside whoever is pointed at.
 */
const withGhost = (now: Turn, then: Turn, id: number): Turn => ((his) => (his === undefined ? now : { ...now, by: new Map([...now.by, [GHOST, his]]) }))(then.by.get(id));

export function FightPage(props: Props) {
  const { model: m, send, box: { size: { w, h } } } = props, phone = useForm() === "phone", l = layOf(w, h, m.shell.coached !== null ? (phone ? 54 : 80) : barOf(phone), phone);
  const last = useRef<Shown | null>(m.view?.moment ?? null), moment = m.view?.moment ?? last.current, looks = looksOf(m);
  last.current = moment;
  if (moment === null || looks === null) return null;
  return <Fought {...props} l={l} shown={moment} looks={looks} send={send} />;
}

function Fought(props: Props & { readonly l: Lay; readonly shown: Shown; readonly looks: NonNullable<ReturnType<typeof looksOf>> }) {
  const { model: m, send, l, shown, box: { size: { w, h } } } = props, { phone } = l, page = m.obs?.page;
  const layer = useRef<HTMLDivElement>(null), flying = useRef<Flying | null>(null), quiet = levelOf(useSnap().shell.settings.motion) === "off";
  useLayoutEffect(() => void (flying.current = layer.current === null ? null : new Flying(layer.current, svgOf, phone ? 15 : 26)), [phone]);
  // What he does as things happen: he hands something over, shrugs it off, or loses patience.
  const [doing, setDoing] = useState({ pose: "idle", act: 0 }), last = useRef(0);
  const does = (pose: string): void => {
    if (performance.now() - last.current < 700) return;
    last.current = performance.now();
    setDoing((d) => ({ pose, act: d.act + 1 }));
  };
  const each = (e: Ev, v: Fight, late: boolean): void => {
    follows(e, v, shown);
    if (e.t === "answer") setTold((was) => ({ q: e.q, a: e.a, gnome: e.gnome === true, n: (was?.n ?? 0) + 1 }));
    if (e.t === "strike" && e.side === 1) does(e.n > e.held ? "fed" : "shrug");
    else if (e.t === "card") does(dropOn(cardOf(v, e.uid).id) === "none" ? "shrug" : "give");
    const fly = flying.current;
    if (e.t === "signs" || e.t === "join" || e.t === "home") fly?.gone(e.t === "join" ? e.man.id : e.id);
    if (fly === null || quiet || late) return;
    // What is said of a boss stands at the windows they come from: over themselves the words hid a face, and then their hours,
    // just when one looks (five players by hand, 2026-12-28).
    const call = (says: string, ms?: number): void => ((b, size) => fly.word(says, [b.x + (b.w - size * says.length * 0.61) / 2, b.y + b.h / 2], size, ms))(l.building, Math.min(phone ? 22 : 50, (l.building.w - 16) / (says.length * 0.61)));
    const spot = (id: number): readonly [number, number] => spotOf(v, l, id), hand = [l.hand.x + l.hand.w / 2, l.hand.y] as const, ms = night ? 120 : 260;
    const tray = (side: 0 | 1): readonly [number, number] => ((r) => [l.x0 * 0.4, r.y + r.h / 2] as const)(side === 1 ? l.theirs : l.his);
    if (e.t === "horn") {
      setHorn((n) => n + 1);
      fly.shake(24);
      fly.word("HOOOONK", [l.theirs.x + l.x0 + l.cell * 0.9, l.his.y - 6], phone ? 34 : 92);
      for (const x of v.room) fly.move(x.id, "anew");
    } else if (e.t === "work") fly.move((worker.current = e.id), "works");
    else if (e.t === "morning") worker.current = null;
    else if (e.t === "strike") {
      fly.fly("hours", e.by === 0 ? hand : spot(e.by), spot(e.at), ms);
      if (e.n > e.held) fly.count(e.at, e.side === 1 ? -(e.n - e.held) : e.n - e.held, e.side === 1 ? spot(e.at) : [spot(e.at)[0], l.theirs.y + l.number + l.figure * 0.86], e.side === 1 ? "var(--game-red)" : "var(--paper)");
      if (e.side === 1) e.n > e.held && fly.shake(e.n - e.held);
      else fly.move(e.at, "hit");
    } else if (e.t === "poach") {
      fly.word("TAKEN BACK!", [Math.max(l.x0, spot(e.man.id)[0] - (phone ? 60 : 150)), l.theirs.y + l.number * 1.3], phone ? 22 : 50);
      fly.move(e.man.id, "anew");
    } else if (e.t === "chute") call("GOLDEN PARACHUTE", 1500);
    else if (e.t === "home") ((p) => p !== null && fly.word("GOES HOME", [p[0], p[1] + l.number * 1.1], phone ? 15 : 30, 750))(fly.placed(e.id));
    else if (e.t === "make" && e.n > 0) fly.fly(FLIES[e.what]!, e.by === 0 ? hand : spot(e.by), tray(e.side), ms);
    else if (e.t === "step") {
      const by = worker.current, lifts = by !== null && by !== e.id ? find(v, by) : undefined;
      if (lifts !== undefined && PEOPLE[lifts.who]!.does === "lift") fly.fly("step", spot(by!), spot(e.id), 380);
      fly.move(e.id, "step");
    }
    else if (e.t === "arrive" && e.top === true) call("THE BOSS");
    else if (e.t === "done") {
      fly.move(e.id, "fails");
      call("DONE FOR TODAY", 1500);
    }
    else if (e.t === "anew") {
      // Whoever fails is seen to: the word, and a moment in which nothing else happens (pace.ts).
      fly.move(e.id, "fails");
      call(PEOPLE[find(v, e.id)?.who ?? ME]!.odd === "fails" ? "FAILED. AGAIN!" : find(v, e.id)?.who === "retired" ? "OUT OF RETIREMENT!" : "NEXT WEEK", 1900);
    }
    else if (e.t === "closes") {
      fly.move(e.id, "fails");
      call("OUT OF MONEY!", 1900);
    }
    else if (e.t === "full" && PEOPLE[find(v, e.id)?.who ?? ME]!.odd === "returns" && names(v) > 0) call("HE'S OUT!", 1300);
    else if (e.t === "letter") {
      fly.move(e.id, "fails");
      call("HE'S BACK!", 1700);
    }
    else if (e.t === "back") call("MAJOR REVISIONS", 1300);
    else if (e.t === "returned") ((p) => p !== null && fly.word("SENT BACK", [p[0], p[1] + l.number * 1.1], phone ? 15 : 30, 750))(fly.placed(e.id));
    else if (e.t === "tired") fly.count(0, -e.n, spot(0), e.n > 0 ? "var(--game-red)" : "var(--game-week)");
  };
  const [weighs, weigh] = useState<string | null>(null), [told, setTold] = useState<Told | null>(null);
  const [horn, setHorn] = useState(0), worker = useRef<number | null>(null);
  const now = usePlay(shown, each), won = now.fight.over === "won" && !now.playing, [seated, says, alone] = useWon(won, now.night !== null, BOSS_SAYS[readWho(buildingOf(now.fight).top[0])[0]]?.nobody !== undefined), night = now.night !== null && !seated && !alone, f = seated ? withBoss(now.fight) : now.fight, can = !now.playing && !m.shell.busy && m.legal.size > 0 && f.over === null;

  // What would happen: with the card that is held, or with whoever is pointed at next to the others in his row.
  const holds = useHandNow((n) => (n === null || n.by === "read" ? null : (n.key as string | null))), up = useHandNow((n) => n !== null && n.by !== "read");
  const [pointed, point] = useState<number | null>(null), [late, setLate] = useState(false);
  // Or with one of his picked up and held over another place in the row.
  const { held: lifted, takes } = useLifted({ f, l, can: can && !up, give: (k) => send({ kind: "act", key: key(`${FIGHT}${k}`) }) }), seats = lifted !== null && goes(f, lifted) && affords(f, lifted.to) ? tried(f, seatKey(lifted.id, lifted.to!)) : null, hands = up || lifted !== null;
  const tries = seats !== null ? seatKey(lifted!.id, lifted!.to!) : can && holds !== null ? holds.slice(FIGHT.length) : can && weighs !== null && (f.asks ?? []).length > 0 ? weighs : null;
  const sums: Ahead | null = can ? ahead(f) : null, with_ = seats ?? (tries === null ? null : tried(f, tries)), answers = holds === null && seats === null && with_ !== null;
  // Somebody of his who is a card (joins.ts) is held: there is a place more in the row, and over one of them they sit there already.
  const joins = useHandNow((n) => n !== null && n.by !== "read" && n.uid !== null && f.cards.some((c) => uidOf(c.uid) === n.uid && whoOf(c.id) !== null));
  // Whom of his it is held over.
  const at_held = lifted !== null && seats !== null ? lifted.id : holds === null ? null : joins ? (with_?.crew.find((x) => x.card === holds.split(":")[2])?.id ?? null) : ((id) => (f.crew.some((x) => x.id === id) ? id : null))(Number(holds.split(":").at(-1)));
  const did = seats !== null ? seatKey(lifted!.id, lifted!.to!) : holds === null ? null : holds.slice(FIGHT.length), over = tries === null ? null : withIt(f, tries), of = (a: Ahead | null): Turn | null => (a === null ? null : late ? a.night : a.end);
  const at_ = can && !hands && pointed !== null ? f.room.find((x) => x.id === pointed && x.top !== true && !x.full) : undefined;
  const ghost: Man | null = at_ !== undefined && hasSeat(f, at_.who) && PEOPLE[at_.who]!.rung !== "owner" ? { ...at_, id: GHOST, rivals: [] } : null;
  const plain = of(sums), turn = over !== null ? withSigned(of(over)!, f, with_!) : ghost !== null && plain !== null ? withGhost(plain, of(ahead(moved(f, at_!.id)))!, at_!.id) : plain;
  const board = with_ === null || over === null ? null : answers ? with_ : joins ? withPerson(f, with_) : withCard(seats === null ? f : there(f, lifted!), with_);
  const read = useHandNow((n) => n?.uid ?? null), named = can && read !== null ? highestFor(f, f.cards.find((c) => uidOf(c.uid) === read)?.id) : null;
  // In a full row somebody goes home for whoever is held, and it is said who.
  const card = !joins ? undefined : f.cards.find((c) => uidOf(c.uid) === read), roomy = card === undefined || hasSeat(f, whoOf(card.id)!), went = !joins || with_ === null ? [] : f.crew.filter((m) => !with_.crew.some((x) => x.id === m.id));
  const out = went.length === 0 || at_held === null ? null : { id: at_held, says: `${went.map((m) => PEOPLE[m.who]!.name).join(", ")} ${went.length === 1 ? "goes" : "go"} home` };
  const scene: Scene = { signing: now.evening, highest: named?.id ?? null, places: joins && board === null && roomy ? f.crew.length + 1 : null, out, f: board ?? f, turn, plain: turn === plain ? null : plain, then: board, held: lifted, ghost, night, playing: now.playing || !can, first: can && m.local.first !== null ? { id: m.local.first, asks: swaps(f, m.local.up) ? "trades places with?" : "outdoes whom?" } : null, goes: seated, by: now.playing || won ? now.by : null, late, now: with_ !== null && at_held !== null ? { id: at_held, n: hoursNow(f, did!) } : null, tires: with_ === null ? 0 : Math.max(0, f.patience - with_.patience) };

  // The last building of a city: first it says so, and only then does anybody speak.
  const opening = m.obs !== null && m.shell.coached === null && page !== undefined && "at" in page && page.at === "fight" && page.rank === "boss" && f.day === 1, [opened, open] = useState(false);
  useEffect(() => {
    if (!opening) return;
    const wait = setTimeout(() => open(true), OPENS_MS);
    return () => clearTimeout(wait);
  }, [opening]);

  // What those who came along cost him, over each of them one after the other, before anything else happens.
  const pays = f.bore !== undefined && f.day === 1 && f.handed === 0 && !quiet && (opened || !opening);
  useEffect(() => {
    if (!pays) return;
    const all = Object.entries(f.bore!).map(([id, n], i) => setTimeout(() => {
      const spot = spotOf(f, l, Number(id));
      flying.current?.fly("health", [l.hand.x * 0.18, l.hand.y + l.hand.h * 0.2], spot, 420);
      flying.current?.count(Number(id), -n, [spot[0], spot[1] + l.figure * 0.14], "var(--game-red)");
    }, 500 + i * 420));
    return () => all.forEach(clearTimeout);
  }, [pays]);

  useShown(can, send);
  useTold(m.obs !== null && m.obs.own.people !== "cards");

  // As many windows as people were upstairs on the first day.
  const B = buildingOf(f), windows = Math.max(f.lift.filter((x) => x.top !== true).length, B.who.flat().length - Math.min(B.first, B.who.flat().length));
  const view = m.view === null ? null : { ...m.view, health: f.patience, moment: null }, bar = { ...props, model: { ...m, view } };
  return (
    <div data-region="fight" data-night={night ? "true" : undefined} style={{ position: "absolute", inset: 0 }}>
      <Behind {...props} at={placeOfFight(f.group)} building={f.group} />
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "var(--ink)", opacity: night ? 0.72 : 0, transition: "opacity .45s", pointerEvents: "none" }} />
      <Bar {...bar} />
      {!phone && m.shell.coached === null && page !== undefined && "at" in page && page.at === "fight" && <h1 className="display" style={{ position: "absolute", left: 0, right: 0, top: 0, height: barOf(phone), margin: 0, display: "grid", placeItems: "center", fontSize: 20, pointerEvents: "none" }}>{GROUP_NAMES[page.group]}, day {f.day}{isLate(f) ? ". They all go up a step every morning now" : ""}</h1>}
      <Board s={scene} l={l} windows={windows} looks={{ ...props.looks, signed: [...(props.looks.signed ?? []), ...signedOf(f)] }} pose={doing.pose} act={String(doing.act)} pointed={hands ? null : pointed} onPoint={point} takes={takes} />
      {f.rules["people"] !== undefined && f.over === null && <SeatsLeft l={l} f={with_ ?? f} />}
      {phone && can && homeFor(f, m.local.up) !== null && <span data-region="home-for" style={{ position: "absolute", left: 225, right: w - 590, top: 15, textAlign: "center", whiteSpace: "nowrap", zIndex: 60, pointerEvents: "none" }}><b style={{ background: "var(--focus)", color: "var(--ink)", fontSize: 10.5, lineHeight: 1.2, padding: "2px 7px", borderRadius: 3 }}>{((n, free) => (free === 0 ? "No seat is free." : `Takes ${n} seats, ${free === 1 ? "one is" : `${free} are`} free.`))(seatsOf(f, homeFor(f, m.local.up)!), freeSeats(f))} Tap whoever goes home.</b></span>}
      <Side l={l} f={f} then={with_} turn={over !== null ? turn : plain} send={send} />
      <Stays l={l} f={f} />
      {!now.playing && f.over === null && <Revisions l={l} f={f} />}
      {f.day < DUE && !night && (opened || !opening) && <Gift l={l} f={f} late={f.day === 1 && m.obs !== null && m.shell.coached === null} />}
      {opening && <Opens l={l} w={w} f={f} last={m.obs?.act === DEPTHS.length} gone={opened} />}
      {(opened || !opening) && <BossSays l={l} f={f} signed={m.obs?.own.signed ?? []} won={seated} hidden={night || hands || now.playing} asks={m.obs !== null && m.shell.coached === null && f.day === 1 ? saidAt(beginsWith(nth(m.obs), m.obs.act, opening), 0).asks : null} />}
      {m.obs !== null && m.shell.coached === null && f.over === null && (opened || !opening) && <Says l={l} w={w} model={m} f={f} far={props.looks.far} hidden={night || hands} />}
      {horn > 0 && <Honks key={horn} l={l} />}
      {night && <Night l={l} r={now.night!} total={now.total} times={now.night! >= LATE_NIGHT ? 1 + (f.stands.redeye ?? 0) : 1} />}
      {(opened || !opening) && f.over === null && <AskedSheet f={f} l={l} can={can} told={told} weigh={weigh} hidden={hands || night} spot={(id) => spotOf(f, l, id)} />}
      <Ends l={l} f={f} sums={sums} over={over} onLate={setLate} night={night} />
      {/* Whatever flies lies over the board and under the hand. */}
      <div ref={layer} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 8 }} />
      <Cards {...props} f={f} can={can} ends={now.playing && shown.ev.some((e) => e.t === "night" || e.t === "theirs")} over={shown.fight.over !== null} />
      <WayHome f={f} l={l} held={lifted} />
      {seated && <AllTwelve l={l} f={f} />}
      {f.over !== null && !now.playing && (says || !won) && <Over l={l} f={f} w={w} hours={f.handed ?? now.total} city={(m.obs === null ? undefined : CITIES[cityOf(m.obs.chart)]?.name) ?? "the town"} />}
    </div>
  );
}

/** A won fight ends with whoever it was about: he gets up, comes over and sits down (`seated`), and only then the words are there. */
const GETS_UP = 420, IS_SAID = 1650, ALONE = 2600;
function useWon(won: boolean, night: boolean, /** He has something to say first, up there, with nothing over it. */ speaks: boolean): readonly [seated: boolean, said: boolean, alone: boolean] {
  const [at, set] = useState(0);
  useEffect(() => {
    if (!won) return set(0);
    const clock = night ? CLOCK_STANDS : 0, stands = clock + (speaks ? ALONE : 0), waits = [...(speaks ? [setTimeout(() => set(0.5), clock)] : []), setTimeout(() => set(1), GETS_UP + stands), setTimeout(() => set(2), IS_SAID + stands)];
    return () => waits.forEach(clearTimeout);
  }, [won]);
  return [at >= 1, at > 1, at === 0.5];
}
const withBoss = (f: Fight): Fight => ({ ...f, crew: [...f.crew, ...f.room.filter((m) => m.top === true).map((m) => ({ ...m, full: false, asleep: false, cans: 0 }))], room: f.room.filter((m) => m.top !== true) });

/** The last building of a city is said to be so, for a moment as one walks in; and the last one of all to be the last. */
const OPENS_MS = 2900;
function Opens({ l, w, f, last, gone }: { readonly l: Lay; readonly w: number; readonly f: Fight; readonly last: boolean; readonly gone: boolean }) {
  const [boss] = readWho(buildingOf(f).top[0]), { phone } = l;
  return (
    <div data-region="opens" style={{ position: "absolute", left: 0, width: w, top: l.his.y - (phone ? 40 : 84), height: phone ? 80 : 168, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: phone ? 1 : 4, background: "var(--ink)", color: "var(--paper)", zIndex: 25, pointerEvents: "none", opacity: gone ? 0 : 1, transition: "opacity .5s", textAlign: "center" }}>
      <b className="display" style={{ fontSize: phone ? 30 : 60, lineHeight: 1, color: "var(--focus)", whiteSpace: "nowrap" }}>{PEOPLE[boss]!.name}</b>
      <span style={{ fontSize: phone ? 14 : 24 }}>{last ? "The last boss." : "The whole town works for this one."}</span>
    </div>
  );
}

/** What a boss says as he comes down, for as long as one reads at it, for it lies on his body, and as he sits down in the row. */
const heardFor = (words: string): number => 2400 + words.length * 70;
function BossSays({ l, f, won, hidden, asks, signed }: { readonly l: Lay; /** Who has signed so far. */ readonly signed: readonly string[]; readonly f: Fight; readonly won: boolean; readonly hidden: boolean; /** What he asks Doug as the fight begins, in place of his own words. */ readonly asks: string | null }) {
  // Where no such boss is there yet, whoever stands first asks.
  const boss = (won ? f.crew : f.room).findLast((m) => m.top === true && BOSS_SAYS[m.who] !== undefined) ?? (asks === null ? undefined : f.room[0]), [quiet, setQuiet] = useState(false), { phone } = l;
  // As it was when the fight began: he counts among them himself as soon as he has signed.
  const [before] = useState(signed), met = boss !== undefined && before.includes(boss.who);
  // Whoever starts again says so: his money was gone, or his week was full.
  const [line, setLine] = useState<string | null>(null), was = useRef(boss);
  useEffect(() => {
    const had = was.current;
    was.current = boss;
    const says = boss === undefined || had?.id !== boss.id ? undefined : BOSS_SAYS[boss.who];
    if (boss?.money !== undefined && (had?.more !== boss.more || had.step !== boss.step)) setLine((had?.more !== boss.more ? says?.anew : says?.closes) ?? null);
    if (says?.returns !== undefined && boss!.returned !== had?.returned) setLine(says.returns[Math.min(boss!.returned!, says.returns.length) - 1]!);
  }, [boss?.id, boss?.more, boss?.step, boss?.returned]);
  const side = won ? 0 : 1, row = won ? f.crew : f.room, own = boss === undefined ? undefined : f.over === "won" && !won ? BOSS_SAYS[boss.who]?.nobody : won || line === null ? undefined : line, words = own !== undefined ? own : boss === undefined ? undefined : ((said) => ((x) => (won ? x?.signs : asks !== null ? asks : row.filter((m) => m.top === true).length > 1 ? (x?.next ?? x?.comes) : x?.comes))(met && said?.again !== undefined ? { ...said, ...said.again } : said))(BOSS_SAYS[boss.who]);
  useEffect(() => {
    if (boss === undefined) return;
    setQuiet(false);
    const wait = setTimeout(() => setQuiet(true), asks === null ? heardFor(words ?? "") : ASKS);
    return () => clearTimeout(wait);
  }, [asks === null ? boss?.id : "asks", won, line, line === null ? 0 : boss?.step, f.over]);
  if (boss === undefined || words === undefined || hidden) return null;
  return (
    <span data-region="boss-says" data-words="story" style={{ position: "absolute", ...onBody(l, cellOf(l, side, row.indexOf(boss), laidFor(f, side)), l.his.w, won ? 0.72 : LOW.has(boss.who) ? 0.61 : undefined), zIndex: 7, pointerEvents: "none", opacity: quiet ? 0 : 1, transition: "opacity .5s" }}>
      <span style={{ background: "var(--paper)", color: "var(--ink)", borderRadius: 10, padding: phone ? "2px 7px" : "6px 10px", fontSize: phone ? 11 : 16, lineHeight: 1.15 }}>{words}</span>
    </span>
  );
}

/** Tess, for as long as she leans on it: her face comes in at the edge of the street. */
function Honks({ l }: { readonly l: Lay }) {
  const h = l.phone ? 120 : 300;
  return (
    <span aria-hidden="true" data-region="honks" style={{ position: "absolute", left: 0, top: l.his.y + l.his.h - h, zIndex: 9, pointerEvents: "none", animation: "honks 1.7s both" }}>
      <style>{"@keyframes honks { 0% { transform: translateX(-100%) } 14% { transform: translateX(0) } 86% { transform: translateX(0) } 100% { transform: translateX(-100%) } }"}</style>
      <Face who="tess" mood="glad" h={h} dot={l.phone ? 1 : 2} />
    </span>
  );
}

/** The great turn plays itself (great.ts), a key at a time, until somebody presses anything else. */
const FIRST = 2600, BEFORE = 1300, BEFORE_NIGHT = 2200;
function useShown(can: boolean, send: Props["send"]): void {
  const next = useRef(typeof location !== "undefined" && new URLSearchParams(location.search).get("start") === GREAT ? 0 : GREAT_KEYS.length);
  useEffect(() => {
    const own = (): void => void (next.current = GREAT_KEYS.length);
    window.addEventListener("pointerdown", own);
    return () => window.removeEventListener("pointerdown", own);
  }, []);
  useEffect(() => {
    const press = GREAT_KEYS[next.current];
    if (!can || press === undefined) return;
    const wait = setTimeout(() => {
      next.current++;
      send({ kind: "act", key: key(`${FIGHT}${press}`) });
    }, next.current === 0 ? FIRST : press === "ot" ? BEFORE_NIGHT : BEFORE);
    return () => clearTimeout(wait);
  }, [can]);
}

/** What he can count: his patience and what the turn leaves of it, his energy, his piles, and her horn where she is outside. */
function Side({ l, f, then, turn, send }: { readonly l: Lay; readonly f: Fight; readonly then: Fight | null; readonly turn: Turn | null; readonly send: Props["send"] }) {
  // What a held card itself costs him comes first: he works too, and by one card six times (a player on a phone, 2026-12-28).
  const { phone } = l, at_once = then !== null && then.patience < f.patience, left = at_once ? then.patience : (turn?.end.patience ?? f.patience), shrug = (then ?? f).desk[0].shrug, energy = then?.energy ?? f.energy, all = Math.max(f.rules["energy"]!, f.energy);
  // Three numbers in one line: they come closer together.
  const full = shrug > 0 && left < f.patience, wide = f.patience > 99;
  const patience = useTip({ title: `Patience ${f.patience} of ${f.most}`, line: `At 0 he gives in, and the run is over.${isLate(f) ? "" : ` From day ${LATE} on everybody up there goes up a step every morning.`}` }), bolts = useTip({ title: `Energy: ${f.energy}`, line: "Pays for the cards you play this turn, and for whoever you relocate." });
  const horn = useTip({ title: `${PARTNER} leans on the horn`, line: "Everybody up there forgets what they were about to do, and costs you nothing this turn. Once in this fight." });
  const pile = (name: string, n: number, says: string) => <PileButton key={name} glyph={name === "draw" ? "draw" : "discard"} n={n} says={says} small={phone} open={() => send({ kind: "drawer", open: name })} control={name} />;
  return (
    <div className="col" data-region="side" style={at(l.side, { justifyContent: "space-between", alignItems: "flex-start", gap: 2, zIndex: 9, boxSizing: "border-box", padding: phone ? "4px 6px" : "10px 12px", background: "color-mix(in srgb, var(--ink) 78%, transparent)", borderRadius: 8 })}>
      <span {...patience} className="display" data-region="patience" style={{ display: "inline-flex", alignItems: "center", gap: full ? (phone ? 2 : 5) : phone ? 4 : 7, fontSize: phone ? (full && wide ? 13 : full || wide || shrug > 0 ? 16 : 21) : full && wide ? 23 : full || wide ? 28 : 36, lineHeight: 1, whiteSpace: "nowrap", height: phone ? 22 : 38, color: "var(--paper)" }}><Glyph name="health" size={full ? (phone ? 14 : 22) : phone ? 20 : 30} />{f.patience}{left < f.patience && <span style={{ fontSize: "0.6em", color: "var(--game-red)", background: "var(--paper)", padding: "2px 5px", borderRadius: 4 }}>{at_once ? "now" : "to"} {left}</span>}{shrug > 0 && <span style={{ display: "inline-flex", alignItems: "center", fontSize: "0.6em" }}><Glyph name="shrug" size={full ? (phone ? 11 : 18) : phone ? 13 : 22} />{shrug}</span>}</span>
      <span {...bolts} role="img" aria-label={`Energy ${f.energy}`} style={{ display: "inline-flex", gap: 1, color: "var(--focus)" }}>{all > 6 ? <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: phone ? 16 : 26, lineHeight: 1 }}><Glyph name="energy" size={phone ? 17 : 27} />{energy}</span> : Array.from({ length: all }, (_, i) => <span key={i} style={{ opacity: i < energy ? 1 : i < f.energy ? 0.55 : 0.22, display: "inline-flex" }}><Glyph name="energy" size={phone ? 17 : 27} /></span>)}</span>
      {f.horn !== null && (
        <ActionButton actionKey={`${FIGHT}horn`} control="horn" reason={f.horn.now ? "She is leaning on it: they have forgotten what they were about to do." : "She has done it once in this fight."} tip={horn} style={{ minHeight: phone ? 34 : 50, maxWidth: "100%", padding: phone ? "0 3px" : "0 10px", display: "inline-flex", alignItems: "center", gap: phone ? 2 : 6, fontSize: phone ? 10 : 16, overflow: "hidden", boxSizing: "border-box", whiteSpace: "nowrap" }}>
          <span style={{ background: "var(--game-glass)", display: "inline-flex" }}><Face who="tess" mood={f.horn.now ? "glad" : "calm"} h={phone ? 24 : 40} dot={1} /></span>{f.horn.now ? "HOOONK" : f.horn.left ? <span className="col" style={{ gap: 1, alignItems: "flex-start", lineHeight: 1.05 }}><span>{PARTNER}: HORN</span><span style={{ fontSize: "0.8em", color: "var(--focus)", display: "inline-flex", alignItems: "center", gap: 2 }}><Glyph name="health" size={phone ? 8 : 12} />−0 today</span></span> : "once a fight"}
        </ActionButton>
      )}
      <span style={{ display: "inline-flex", gap: phone ? 4 : 8 }}>{pile("draw", f.draw.length, "Cards still to draw.")}{pile("gone", f.used.length, "Played and spent. They come back when the pile is empty.")}</span>
    </div>
  );
}
function PileButton(props: { readonly glyph: string; readonly n: number; readonly says: string; readonly small: boolean; readonly open: () => void; readonly control: string }) {
  const title = props.glyph === "draw" ? "Draw pile" : "Discard pile";
  return <button type="button" {...useTip({ title: `${title}: ${props.n}`, line: props.says })} data-control={props.control} aria-label={`${title}: ${props.n}`} className="display" onClick={props.open} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: props.small ? "0 5px" : "0 9px", minWidth: 0, minHeight: props.small ? 26 : 36, fontSize: props.small ? 13 : 19 }}><Glyph name={props.glyph} size={props.small ? 14 : 20} />{props.n}</button>;
}

/** What a Peer Reviewer does to the card he plays next, over the hand and before he plays it: with one in his fingers it is said of that one (the coordinator, 2026-12-30). */
function Revisions({ l, f }: { readonly l: Lay; readonly f: Fight }) {
  const uid = useHandNow((n) => (n === null || n.by === "read" ? null : n.uid)), card = uid === null ? undefined : f.cards.find((c) => uidOf(c.uid) === uid), cost = card === undefined ? 0 : (costNow(f, card.uid) ?? 0);
  if (reviewerOf(f) === null || f.hand.length === 0) return null;
  const says = card === undefined ? "comes back and does nothing, and its energy is gone" : `comes back and does nothing${cost > 0 ? `, and ${cost} energy is gone` : ""}`;
  return (
    <div data-region="revisions" style={{ position: "absolute", left: l.hand.x, width: l.hand.w, top: l.hand.y - (l.phone ? 12 : 31), display: "grid", placeItems: "center", zIndex: 8, pointerEvents: "none" }}>
      <span style={{ background: "var(--game-red)", color: "var(--paper)", fontWeight: 700, fontSize: l.phone ? 10.5 : 15, lineHeight: 1.2, borderRadius: 4, padding: l.phone ? "0 6px" : "3px 10px", whiteSpace: "nowrap" }}>{card === undefined ? "Peer review: today's first card" : words.name(card.id)} {says}</span>
    </div>
  );
}

/** What somebody has lent him this morning, in their own words, until it is wanted back. */
/** `late`: on the first day whoever stands at the top asks who he is first, in the same place. After a night its sum still stands there. */
function Gift({ l, f, late }: { readonly l: Lay; readonly f: Fight; readonly late: boolean }) {
  const i = f.room.findIndex((m) => PEOPLE[m.who]!.does === "debt" && m.top === true);
  if (i < 0) return null;
  const r = cellOf(l, 1, i, f.room.length);
  return <span data-region="gift" style={{ position: "absolute", left: r.x, width: r.w, top: r.y + l.number + l.figure * 0.62, display: "grid", placeItems: "center", zIndex: 5, pointerEvents: "none", animation: `gift .3s ${late ? ASKS + 500 : 1200}ms backwards` }}><style>{"@keyframes gift { from { opacity: 0 } }"}</style><span style={{ background: "var(--paper)", color: "var(--ink)", borderRadius: 8, padding: l.phone ? "1px 6px" : "4px 9px", fontSize: l.phone ? 10 : 15, lineHeight: 1.15, textAlign: "center" }}>{l.phone ? `Back on day ${DUE}, please.` : `${f.day === 1 ? "3 energy, 2 cards. My gift. " : ""}Day ${DUE}, I want it back.`}</span></span>;
}

/** Of which kind a card is, in a sign. */
const KINDS_SIGN: Readonly<Record<string, Sign>> = { starter: "hours", chores: "hours", people: "person", night: "can", steps: "step", rivals: "work-again", emails: "email" };
/** The cards that stay, under his row, by their names. */
function Stays({ l, f }: { readonly l: Lay; readonly f: Fight }) {
  if (f.stays.length === 0) return null;
  const where = l.phone ? { left: 4, top: l.his.y + 4, width: l.x0 - 4, gap: 2, flexWrap: "wrap" as const } : { left: 16, right: 16, top: l.his.y + l.his.h + 4, gap: 6, flexWrap: "nowrap" as const };
  return <div className="row" data-region="stays" style={{ position: "absolute", ...where, alignItems: "center", zIndex: 7 }}>{!l.phone && <span style={{ fontSize: 14, lineHeight: 1.25, background: "var(--ink)", color: "var(--paper)", border: "1px solid var(--ink)", borderRadius: 4, padding: "1px 8px" }}>Until you have won:</span>}{f.stays.map((uid) => <Stay key={uid} f={f} uid={uid} small={l.phone} />)}</div>;
}
function Stay({ f, uid, small }: { readonly f: Fight; readonly uid: string; readonly small: boolean }) {
  const { id, level } = cardOf(f, uid), face = faceOf(id, level, uidOf(uid), f.rules);
  const him = highestFor(f, id);
  return <span {...useTip({ title: face.title, line: [face.text, ...(him === null ? [] : [`The highest is ${amid(him.who)} now.`]), ...(id === "tomorrow" && (f.last ?? []).length > 0 ? [`Back tomorrow: ${f.last!.map((uid) => words.name(cardOf(f, uid).id)).join(" and ")}.`] : [])].join("\n") })} style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "var(--ink)", color: "var(--paper)", border: "1px solid var(--focus)", borderRadius: 4, padding: small ? 1 : "1px 8px", fontSize: 14, lineHeight: 1.25, whiteSpace: "nowrap" }}><Glyph name={KINDS_SIGN[CARDS[id]!.build]!} size={small ? 13 : 15} />{!small && face.title}</span>;
}

/** Who of the bosses works sitting down. */
const LOW: ReadonlySet<string> = new Set(["founder", "angel", "admissions", "twelve"]);
/** Where words stand that somebody says: over their own body and under their face, so that nobody takes them for the next one's. On a phone two lines are all there is room for over somebody's week. */
function onBody(l: Lay, r: { readonly x: number; readonly y: number; readonly w: number }, page: number, /** How far down their figure: whoever sits has their face lower. */ down = 0.52) {
  const wide = Math.max(r.w * 0.98, l.phone ? 156 : 176);
  // At the edge of the page the words keep to their side of the box, so that they are not the neighbour's.
  const over = r.x + r.w / 2 + wide / 2 > page - 4;
  return { left: Math.max(4, Math.min(page - wide - 4, r.x + r.w / 2 - wide / 2)), width: wide, top: r.y + l.number + l.figure * down, display: "grid", justifyItems: over ? "end" : "center", textAlign: "center" } as const;
}

/** What he says, over his own head. When, and how long it stands, is his own page's (client/talk.tsx). */
function Says({ l, w, model: { obs }, f, far, hidden }: { readonly l: Lay; readonly w: number; readonly model: Model; readonly f: Fight; readonly far: number; readonly hidden: boolean }) {
  const now = heard(f), last = f.crew.at(-1)?.id ?? null, [thanks, setThanks] = useState<number | null>(null);
  if (obs === null || (l.phone && w < 760)) return null;
  // Who has just signed says so themselves: over Doug the words were taken for his (a player by hand, 2026-12-29).
  const at = (i: number) => onBody(l, cellOf(l, 0, Math.max(0, i), laidFor(f, 0)), w), newest = f.crew.findIndex((m) => m.id === thanks);
  const where = newest >= 0 ? at(newest) : l.phone ? { left: 340, right: 262, top: 0, height: barOf(true), display: "grid", alignItems: "center" } : at(f.crew.findIndex((m) => m.who === ME));
  return (
    <div data-region="says" style={{ position: "absolute", ...where, opacity: hidden ? 0 : 1, transition: "opacity .4s", pointerEvents: "none", zIndex: 7 }}>
      <Talk hush={hidden} key={`${obs.act}:${obs.chart.at}`} nth={nth(obs)} act={obs.act} last={obs.chart.stops.find((x) => x.id === obs.chart.at)?.kind === "boss"} far={far} gear={wornOf(obs.artifacts)} now={now} phone={l.phone} asked={f.day === 1} onThanks={(on) => setThanks(on ? last : null)} />
    </div>
  );
}

/** A night: the clock goes round once for every can, and the hours run up. */
function Night({ l, r, total, times }: { readonly l: Lay; readonly r: number; readonly total: number; /** What The Red-Eye makes of every hour by now. */ readonly times: number }) {
  const { x, y, w, h } = l.clock;
  return (
    <div data-region="night" style={{ position: "absolute", left: x, top: y, height: h, display: "flex", alignItems: "center", gap: l.phone ? 16 : 34, zIndex: 6, pointerEvents: "none" }}>
      <svg viewBox="0 0 100 100" width={w} height={h} role="img" aria-label={`Round ${r} of ${NIGHT}`}>
        <circle cx="50" cy="50" r="47" fill="var(--paper)" stroke="var(--ink)" strokeWidth="4" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M50 7v${i % 3 === 0 ? 9 : 5}`} stroke="var(--ink)" strokeWidth={i % 3 === 0 ? 3.5 : 2} transform={`rotate(${i * 30} 50 50)`} />)}
        <path d="M50 50V24" stroke="var(--ink)" strokeWidth="5.5" strokeLinecap="round" style={{ transformOrigin: "50px 50px", transform: `rotate(${180 + r * 30}deg)`, transition: "transform .2s" }} />
        <path d="M50 50V12" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" style={{ transformOrigin: "50px 50px", transform: `rotate(${r * 360}deg)`, transition: "transform .24s linear" }} />
        <circle cx="50" cy="50" r="4" fill="var(--ink)" />
      </svg>
      <span className="col" style={{ gap: 0, alignItems: "flex-start", color: "var(--paper)" }}>
        <b className="display" data-region="total" style={{ fontSize: l.phone ? 58 : 128, lineHeight: 0.95, fontVariantNumeric: "tabular-nums" }}>{total.toLocaleString("en-US")}</b>
        <span style={{ fontSize: l.phone ? 13 : 22 }}>hours of work{times > 1 && <b style={{ color: "var(--focus)" }}>, ×{times}</b>}</span>
      </span>
    </div>
  );
}

/** What a turn comes to, on its button: the hours it hands over and what is then left of the boss's week; and under them what it costs, his patience and who sleeps the day after, or what the day after costs. */
function Comes({ t, f, phone, w, bossFirst, late }: { readonly t: Turn; readonly f: Fight; readonly phone: boolean; readonly w: number; /** It would win if everybody went for the boss first. */ readonly bossFirst: boolean; /** It is a night. */ readonly late: boolean }) {
  // Written shorter once it is long: 12.5k.
  const few = (n: number): string => (n >= (phone ? 1000 : 10_000) ? `${(Math.round(n / 100) / 10).toLocaleString("en-US")}k` : count(n));
  const won = t.end.over === "won", lost = t.end.over === "lost", less = f.patience - t.end.patience, asleep = t.end.crew.filter((m) => m.asleep && f.crew.find((x) => x.id === m.id)?.asleep !== true).length;
  const gives = `+${few(t.hours)} h`, left = won ? (t.rounds > 0 ? `wins in round ${t.rounds}` : "wins") : bossFirst ? "boss first: wins" : `boss › ${few(t.top)} h`, costs = lost ? `you give in${phone ? "" : `, −${count([...t.costs.values()].reduce((a, b) => a + b, 0) - t.held + t.tired)}`}` : less > 0 ? `−${count(less)}` : "", sleep = won ? (theLast(f) ? "" : ((n) => (n === 0 ? "" : `${n} could join${phone ? "" : " you"}`))(mayCome(signedOf(t.end)).length)) : lost ? "" : asleep > 0 ? (phone ? `${asleep} sleep` : `${asleep} of yours ${asleep === 1 ? "sleeps" : "sleep"}`) : late ? "" : ((n) => (n > 0 ? `tomorrow −${count(n)}` : ""))(tomorrow(t));
  // Each line is as large as its button lets it be.
  const line = (long: number, wide = 0.62) => ({ display: "inline-flex", alignItems: "center", gap: phone ? 4 : 9, fontSize: Math.min(phone ? 10.5 : 15, (w - (phone ? 10 : 24)) / (long * wide)), lineHeight: 1.1, whiteSpace: "nowrap" }) as const;
  return (
    <>
      <span style={line(gives.length + left.length + 1)}><span>{gives}</span><span style={won || bossFirst ? { color: "var(--game-week)" } : undefined}>{left}</span></span>
      {/* In capitals and with the heart before it, this one is wider for its letters: on a phone "TOMORROW −61" stood out of the button on both sides. */}
      <span style={line(costs.length + sleep.length + 4, phone ? 0.74 : 0.62)}>
        {costs !== "" && <span style={{ display: "inline-flex", alignItems: "center", gap: 2, background: "var(--game-red)", color: "var(--paper)", borderRadius: 3, padding: "0 5px", fontWeight: 700 }}><Glyph name="health" size={phone ? 10.5 : 15} />{costs}</span>}
        {sleep !== "" && <span style={{ color: "var(--focus)" }}>{sleep}</span>}
      </span>
    </>
  );
}

/** What a turn that wins leads to: "7 to pick" was read by two players and understood by neither (2026-12-28), and "4 to pick from" by three more as cards, until the page came (2026-12-30). */
const leadsTo = (t: Turn | undefined, f: Fight): string => (t?.end.over !== "won" || theLast(f) ? "" : ((n) => (n === 0 ? "\nIt wins." : `\nIt wins. Then one of the ${n} people who could join you goes on your list, or nobody.`))(mayCome(signedOf(t.end)).length));

/** Of several on one place how many there are by then, and how many of them came only through this turn: an evening of 328 hours ended the fight and one of 104 did not, and it had to be worked out that whoever signed had
 *  brought new Assistants (a player on Hard, 2026-12-30). */
const grown = (m: Man, end: Fight): string => ((n) => (n < 2 ? "" : ` ×${n}${n > manyOf(m) ? `, ${n - manyOf(m)} of them new` : ""}:`))(manyOf([...end.room, ...end.lift].find((x) => x.id === m.id) ?? m));
/** What a turn costs him, by whom, for the note on its button. */
function costOf(t: Turn | undefined, f: Fight): string {
  if (t === undefined || (t.end.over !== "lost" && t.end.patience >= f.patience)) return "";
  const all = [...f.room, ...f.lift, ...t.end.room, ...t.end.lift];
  const by = [...t.costs].flatMap(([id, n]) => (id === GNOME ? [{ n, says: `the gnome ${count(n)}, for he answers if you don't` }] : ((m) => (m === undefined || n === 0 ? [] : [{ n, says: `${amid(m.who)}${grown(m, t.end)} ${count(n)}${f.room.includes(m) ? "" : t.end.lift.some((x) => x.id === id) || isAtIt(f, m) ? ", from upstairs" : ", who comes down in the night"}` }]))(all.find((x) => x.id === id)))).sort((a, b) => b.n - a.n);
  return `${by.length === 0 ? "" : `\nWhat they do to you: ${by.slice(0, 4).map((x) => x.says).join("; ")}${by.length > 4 ? `; the others ${count(by.slice(4).reduce((n, x) => n + x.n, 0))}` : ""}.${t.held > 0 ? ` You shrug off ${count(t.held)} of it.` : ""}`}${t.tired > 0 ? `\nDoug's own work: ${t.tired}, and no shrug helps.${f.sits ? "" : " Press him and he sits, and it costs nothing."}` : ""}`;
}

/** What the evening after it costs, for the same note. */
const nextOf = (t: Turn | undefined): string => ((n) => (n === 0 ? "" : `\nTomorrow evening costs you ${count(n)}, if you play nothing until then.`))(t === undefined ? 0 : tomorrow(t));

/** Whether this turn would win if everybody went for the boss first: it is one press away, and he is told. */
function firstWins(f: Fight, which: "end" | "night"): boolean {
  const boss = f.room.filter((m) => m.top === true && !m.full);
  return boss.length === 1 && !f.lift.some((m) => m.top === true) && f.aim[0] !== boss[0]!.id && ahead(tried(f, `aim:${boss[0]!.id}`))?.[which].end.over === "won";
}

/** The two ways a turn ends, each with the hours it hands over, what is then left of the boss's week, and of his patience. */
function Ends({ l, f, sums, over, onLate, night }: { readonly l: Lay; readonly f: Fight; readonly sums: Ahead | null; readonly over: Ahead | null; readonly onLate: (late: boolean) => void; readonly night: boolean }) {
  const { phone } = l, held = over !== null, gap = phone ? 4 : 9, undo = phone ? 24 : 32, high = (l.buttons.h - undo - gap * 2) / 2;
  const small = { minHeight: 0, minWidth: 0 } as const;
  const button = (which: "end" | "night", word: string, line: string) => (
    <TurnEnds held={held}>
      {(counts) => {
        const t = counts ? over?.[which] : sums?.[which], won = t?.end.over === "won", lost = t?.end.over === "lost";
        return (
          <span style={{ display: "contents" }} onPointerEnter={(e) => e.pointerType === "mouse" && onLate(which === "night")} onPointerLeave={() => onLate(false)}>
            <EndButton act={which === "end" ? "end" : "ot"} word={word} line={line + leadsTo(t, f) + costOf(t, f) + nextOf(t)} style={{ width: "100%", height: high, ...small, padding: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: phone ? 0 : 1, fontSize: phone ? 14 : 20, lineHeight: 1.05, ...(which === "night" ? { background: "var(--game-dusk)" } : {}), ...(won ? { outline: "4px solid var(--game-week)" } : lost ? { outline: "4px solid var(--game-red)" } : {}) }}>
              <span>{word}</span>
              {t !== undefined && <Comes t={t} f={f} phone={phone} w={l.buttons.w} bossFirst={!won && firstWins(f, which)} late={which === "night"} />}
            </EndButton>
          </span>
        );
      }}
    </TurnEnds>
  );
  return (
    <>
    <span aria-hidden="true" data-region="turn-note" style={{ position: "absolute", left: l.building.x, width: l.building.w, top: l.building.y + l.building.h - 2, height: 1, pointerEvents: "none" }} />
    <div className="col" data-region="ends" style={at(l.buttons, { gap, alignItems: "stretch", zIndex: 9, opacity: night ? 0.35 : 1, transition: "opacity .4s" })}>
      {button("night", "OVERTIME", `Everybody works once, and then once more for each can. ${f.rules["people"] === undefined ? "" : "Whoever is out of cans is asleep, and nobody can have them work. "}${bites(f) ? ((n) => n === 0 ? "Nobody who works has one today." : mostCans(f) > NIGHT ? `${NIGHT} rounds tonight, and no night has more.` : `${n === 1 ? "One round" : `${n} rounds`} tonight: nobody who works has more than ${n === 1 ? "one can" : `${n} cans`}.`)(roundsOf(f)) : `It has ${NIGHT} rounds at the most.`} ${f.rules["people"] === undefined ? "Whoever signs in the night works along. " : ""}${f.alarm ? "Nobody sleeps tomorrow, for the alarm is set." : "Whoever has no can left sleeps the next day, all but Doug."}`)}
      {button("end", "END TURN", "Everybody in your row works once, from left to right. Then theirs do.")}
      <UndoButton style={{ ...small, height: undo, padding: 0, width: "100%", flex: "none", flexDirection: "row", fontSize: phone ? 12 : 16 }} />
    </div>
    </>
  );
}
function EndButton(props: { readonly act: "end" | "ot"; readonly word: string; readonly line: string; readonly style: React.CSSProperties; readonly children: React.ReactNode }) {
  // Its note stands clear of the other button; at a desk over what is upstairs, for beside the buttons it lay on the hand (a player on Hard, 2026-12-30).
  const phone = useForm() === "phone", tip = useTip({ title: props.word, line: props.line }, { anchor: () => document.querySelector<HTMLElement>(phone ? '[data-region="ends"]' : '[data-region="turn-note"]') });
  return <ActionButton actionKey={`${FIGHT}${props.act}`} moveOn={props.act === "end" ? "end-turn" : "overtime"} control={props.act === "end" ? "end-turn" : "overtime"} tip={tip} style={props.style}>{props.children}</ActionButton>;
}

/** Why a card that can be paid for can't be played now. */
const IDLE: Readonly<Record<Missing | "nobody", string>> = {
  emails: "You have too few emails for it.", desks: "No seat in your row is free.", rivals: "Nobody in your row outdoes anybody.", signed: "Nobody has signed today.", sleepers: "Nobody in your row sleeps.", awake: "Everybody in your row sleeps.",
  steps: "Nobody in your row is on the first step.", cans: "Nobody has cans enough for it.", row: "There are too few in your row for it.", nobody: "There is nobody it would do anything for now.",
};
/** What a card says besides that lies on the table from then on; and whom one can't outdo: two players had counted on a chain of three, and two of them had the same job (2026-12-30). On the card it was a line too much for a phone. */
const ONE_ONLY = "One can only outdo one, and the new one takes the place of whoever it was until now.", STAYS = "It stays until the fight is over.", SAME_JOB = "Nobody outdoes somebody with the same job: then it is the next one before him.";
const noteOf = (id: string): string => [...(CARDS[id]?.does.some((u) => HIGHEST[u.v] !== undefined) ? [LEFTMOST] : []), ...(stays(id) ? [STAYS] : []), ...(id === "seating" || id === "openplan" ? [SAME_JOB] : []), ...(id === "team" ? [ONE_ONLY] : [])].join(" ");
const LEFTMOST = "Of several on the same step it is the first from the left.";
/** Whether it shows him something new, and so can't be taken back: with Fingerless Gloves on the last card of the hand draws one, and nothing had said so before UNDO was gone (a player on Hard, 2026-12-30). */
const SHOWS = "A new card is drawn then, so you can't undo it.";
/** Why nobody can sit down now (joins.ts). */
const noSeat = (f: Fight, who: string): string => ((n, free) => (free === 0 ? "Every seat in your row is taken." : `${inSentence(who)} takes ${n} seats, and ${free === 1 ? "one is" : `${free} are`} free.`))(seatsOf(f, who), freeSeats(f));
/** The hand. A card for one of them, or one of his, goes onto that one; every other is let go on his row or anywhere over it. */
const DAY_OFF = "Started the last fight, and has the day off. Comes up another morning.";
/** Over the card of somebody who has the day off, in the middle of what one sees of it beside the next. */
const DayOff = ({ w }: { readonly w: number }) => (
  <span aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: "inherit", background: "color-mix(in srgb, var(--ink) 62%, transparent)", pointerEvents: "none" }}>
    <span className="display" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: w, color: "var(--paper)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1.05, fontSize: Math.min(15, w * 0.32) }}>
      <span style={{ fontSize: "1.35em" }}>z<span style={{ fontSize: "0.75em" }}>z</span><span style={{ fontSize: "0.55em" }}>z</span></span>
      <span>DAY</span><span>OFF</span>
    </span>
  </span>
);
function Cards(props: Props & { readonly l: Lay; readonly f: Fight; readonly can: boolean; /** The turn is over, and plays. */ readonly ends: boolean; readonly over: boolean }) {
  const { model: m, send, l, f, can } = props, { up, first } = m.local, keys = can ? [...m.legal].filter((k) => k.startsWith(`${FIGHT}play:`)).map((k) => k.slice(FIGHT.length)) : [];
  // A turn that ends clears the hand at once; what a card draws comes as it is drawn. With the last who signs there is no hand any more:
  // whoever dragged one card more was told that it can't be played now, and read it over what the next page offered.
  const hand = props.ends || props.over ? [] : f.hand;
  // At a desk a card that was played leaves its place empty until the evening: four players had pulled a second one at once and took the wrong card, for the row had closed up (2026-12-29 and 30). Where they lie over
  // each other they close up all the same, and can be read again; and so they do once he has chosen who starts.
  // Whoever started the last fight lies among those he chooses from, and has the day off: else one thinks that somebody has got lost (main, 2026-12-30). On a phone thirteen cards were too many for their names, and there
  // they stand by name over the number who start (joins-page.tsx `SeatsLeft`).
  const off = !l.phone && (f.gratis ?? 0) > 0 && hand.length > 0 ? (f.resting ?? []) : [], his = (uid: string): boolean => whoOf(cardOf(f, uid).id) !== null, shown = off.length === 0 ? hand : [...hand.filter(his), ...off, ...hand.filter((uid) => !his(uid))];
  const laid = useRef<Seated | null>(null), stood = (laid.current = seated(laid.current, `${f.day}${(f.gratis ?? 0) > 0 ? ", who starts" : ""}`, shown.map(uidOf))), wide = { ...l.card, ...(l.phone ? { raised: 0 } : {}) }, places = layHand(stood.whose.length, l.hand.w, wide);
  const keeps = !l.phone && places.every((p) => !p.narrow), placed = (uid: string): number => stood.whose.indexOf(uidOf(uid)), row = keeps ? [...shown].sort((a, b) => placed(a) - placed(b)) : shown;
  const cards = row.map((uid): HandCard => {
    if (off.includes(uid)) return ((face): HandCard => ({ uid: uidOf(uid), face, ways: [], why: DAY_OFF, tip: { title: face.title, line: DAY_OFF }, over: (w) => <DayOff w={w} /> }))(faceOf(cardOf(f, uid).id, cardOf(f, uid).level, uidOf(uid), f.rules));
    const { id, level } = cardOf(f, uid), most = offerNow(f, uid), plainly = faceOf(id, level, uidOf(uid), f.rules), cost = costNow(f, uid), as = cost === plainly.cost ? plainly : { ...plainly, cost, was: { text: plainly.text, cost: plainly.cost, now: true as const } }, who = whoOf(id), mine = keys.filter((k) => k.split(":")[1] === uid), two = dropOn(id) === "two";
    // What it comes to with the row as it is now stands on the card: "I have to count heads and multiply every time" (a player by hand, 2026-12-28).
    const face = who !== null || most === null ? as : { ...as, text: l.phone ? as.text.replace(/at most (\d+) (.*?) for each.*$/, `at most ${most} $2.`) : as.text.replace(/at most (\d+) (.*?) for each/, `at most ${most} $2, $1 for each`) };
    const starts = two ? [...new Set(mine.map((k) => Number(k.split(":")[2])))] : [], begun = two && up === face.uid && first !== null && starts.includes(first);
    const ways = (two ? (begun ? mine.filter((k) => Number(k.split(":")[2]) === first) : []) : mine).map((k): Way => ((at) => ({ key: key(`${FIGHT}${k}`), at }))(((p) => (p.length === 2 ? TABLE : who !== null && p.length === 3 ? seatOf(Number(p[2])) : placeOf(Number(p.at(-1)))))(k.split(":"))));
    // "Hand somebody" let go on the open table goes to whoever goes first, or to the only one there is: it had gone back into the hand without a word (The Treadmill, a player on Hard, 2026-12-30).
    const aims = who === null && !two && mine.length > 0 && !mine.some((k) => k.split(":").length === 2) ? (mine.length === 1 ? mine[0] : mine.find((k) => f.room.some((m) => m.id === f.aim[0]) && Number(k.split(":").at(-1)) === f.aim[0])) : undefined;
    if (aims !== undefined) ways.push({ key: key(`${FIGHT}${aims}`), at: TABLE });
    const none = mine.length === 0 && can, shows = mine.length > 0 && showsNew(f, mine[0]!), more = [noteOf(id), ...(shows ? [SHOWS] : [])].filter((x) => x !== "").join(" ");
    return {
      uid: face.uid, face, ways, waits: !can, ...(two && !begun ? { gives: starts.map(placeOf) } : {}),
      why: none ? (tooDear(face.cost ?? 0, f.energy) ?? (who !== null ? noSeat(f, who) : most === null ? IDLE[idle(f, uid) ?? "nobody"] : `Today somebody with at most ${most} free hours signs, ${f.room.some((x) => !x.full && x.free <= most) ? "but no boss does" : "and nobody up there has so few"}.`)) : undefined,
      // What is the same for all of his people stands in the note, and the seats they take in the picture: with it a phone's card lost its last line.
      // "Neither the card nor its note says that it stays" (Exit Interview, a player on a phone, 2026-12-30).
      ...(who === null ? (more !== "" ? { rule: `${face.text} ${more}` } : {}) : { rule: `${jobOf(who, level + 1, 0, 0, higherIn(f))}${alsoSays(who, forNothing(f, uid))}${shows ? ` ${SHOWS}` : ""}${hasSeat(f, who) || none ? "" : " No seat is free: let go on somebody, and that one goes home."}` }),
      // "It did not say in words that I must send somebody home" (a player on a phone, 2026-12-30).
      ...(who === null || none || hasSeat(f, who) ? {} : { next: `${noSeat(f, who)} ${l.phone ? "Tap" : "Click"} whoever goes home for them.` }),
      // On a phone the card itself is held up beside its note, which need not say the same again.
      ...(l.phone && !two && !none ? { tip: { title: face.title, line: who === null ? (/(\d+) free hours for each.*$/.exec(most === null ? "" : as.text)?.[0] ?? more) : `${alsoSays(who, forNothing(f, uid))}${shows ? ` ${SHOWS}` : ""}`.trim() } } : {}),
      ...(two && !none ? { tip: { title: face.title, line: begun ? id === "swap" ? `Now on whoever ${amid(f.crew.find((x) => x.id === first)!.who)} trades places with.` : `Now on whoever ${amid(f.crew.find((x) => x.id === first)!.who)} is to outdo.${((had) => (had === undefined ? "" : ` Until now that is ${amid(had.who)}, and one can only outdo one.`))(f.crew.find((x) => x.rivals.includes(first!)))}` : face.text } } : {}),
    };
  });
  const uid = useHandNow((n) => (n === null || n.by === "read" ? null : n.uid)), held = uid === null ? null : (f.cards.find((c) => uidOf(c.uid) === uid)?.id ?? null);
  const table = { x: 2, y: l.theirs.y, w: l.his.w - 4, h: l.his.y + l.his.h - l.theirs.y };
  return (
    <Hand
      cards={cards}
      up={up}
      onUp={(uid) => send({ kind: "local", msg: { up: uid, first: uid === up ? first : null } })}
      onGive={(uid, place) => send({ kind: "local", msg: { up: uid, first: Number(place.slice(2)) } })}
      row={l.hand}
      {...(keeps ? { spots: places, keeps: { nth: stood.nth, order: [...places.keys()], at: row.map(placed) } } : { spots: layHand(cards.length, l.hand.w, wide) })}
      // The second of two is chosen on the row, and so is whoever goes home for somebody: on a phone the card would stand over them, and lay on two whom he could have tapped (a player on a phone, 2026-12-30).
      {...(l.phone && (first !== null || homeFor(f, up) !== null) ? { look: () => null } : {})}
      table={{ rect: table, says: "your row" }}
      places={placesOf(f, l, held === null ? null : dropOn(held), held !== null && ((u) => u?.v === "step" && Number((u as { readonly n?: number }).n) > 0)(CARDS[held]!.does[0]), held === null ? null : whoOf(held))}
      // Somebody who sits down hangs over their place and not beside it: "the card I hold hangs to the right of the pointer, so my eye goes by the card", and twice it was the next seat (a player at a desk, 2026-12-30).
      heldOver={(place) => (place === TABLE ? undefined : held !== null && whoOf(held) !== null ? (l.phone ? { w: 66, h: 84, above: 22 } : { w: 98, h: 136, above: Math.round(l.figure * 0.3) }) : l.phone ? { w: 46, h: 64, beside: 48 } : { w: 98, h: 136, beside: l.cell * 0.44 })}
      kindWord={() => false}
      hintClear
      least={l.phone ? 10.5 : 12}
      {...(l.phone || cards.length > 6 ? { wordsFirst: true } : {})}
    />
  );
}

/** How long one of them takes to come down, and how much later the next one comes, in ms. */
const COMES_DOWN = 380, NEXT_DOWN = 190;
/** The Twelve Founders are won, and whoever of them was still asleep upstairs comes down too, for once all at the same time (a player by hand, 2026-12-28: "I had wanted to see twelve of them, and I have never seen more than two"). */
function AllTwelve({ l, f }: { readonly l: Lay; readonly f: Fight }) {
  const dot = useDot(l.phone ? 1 : 2), came = f.crew.filter((m) => m.who === "twelve").length, rest = Array.from({ length: 12 - came }, (_, i) => came + 1 + i), wide = (l.theirs.w - (l.phone ? 8 : 24)) / rest.length;
  if (came === 0) return null;
  return (
    <div data-region="all-twelve" aria-hidden="true" style={{ position: "absolute", left: 0, top: l.theirs.y, width: l.theirs.w, height: l.theirs.h, overflow: "hidden", zIndex: 4, pointerEvents: "none" }}>
      <style>{`@keyframes down { from { transform: translateY(-100%) } } @media (prefers-reduced-motion: no-preference) { .down { animation: down ${COMES_DOWN}ms cubic-bezier(.3,.9,.5,1) backwards } }`}</style>
      {rest.map((n, i) => (
        <div key={n} className="down" style={{ position: "absolute", left: (l.phone ? 4 : 12) + i * wide, top: 0, width: wide, height: l.theirs.h, animationDelay: `${i * NEXT_DOWN}ms` }}>
          <b className="display" style={{ position: "absolute", left: 0, right: 0, top: l.number * 0.3, textAlign: "center", fontSize: l.text.tag * (l.phone ? 1 : 1.2), lineHeight: 1, color: "var(--focus)" }}>shift {n}</b>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: l.phone ? 6 : 14, height: l.figure }}><One who="twelve" pose="signed" wait={0} grey={0} h={l.figure} dot={dot} seed={n} /></div>
        </div>
      ))}
    </div>
  );
}

/** The end of a fight, in the room where it happened: the noise has stopped. `hours`: what the last turn handed over, cards and all, as the run's last page counts it. */
function Over({ l, f, w, hours, city }: { readonly city: string; readonly l: Lay; readonly f: Fight; readonly w: number; readonly hours: number }) {
  const [boss] = readWho(buildingOf(f).top[0]), won = f.over === "won", { phone } = l;
  return (
    <div data-region="fight-over" style={{ position: "absolute", left: 0, width: w, top: l.hand.y, height: l.hand.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: phone ? 2 : 6, background: won ? "var(--game-moss)" : "var(--ink)", color: "var(--paper)", zIndex: 30, textAlign: "center" }}>
      <b className="display" style={{ fontSize: (phone ? 28 : 54) * (inSentence(boss).length > 18 ? 0.8 : 1), lineHeight: 1, whiteSpace: "nowrap" }}>{won ? `${inSentence(boss)} ${worksOf(boss)} for you now.` : ENDINGS.lost.title}</b>
      <span style={{ fontSize: phone ? 14 : 22 }}>{won ? `${hours >= 10 ? `${hours.toLocaleString("en-US")} hours of work in the last turn. ` : ""}${buildingOf(f).rank === "boss" ? `All of ${city} is quiet.` : stoppedOf(f.group)}` : `${f.crew.length - 1} of them were working for you.`}</span>
    </div>
  );
}
