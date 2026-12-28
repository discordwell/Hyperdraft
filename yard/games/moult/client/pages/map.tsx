// The act's map, painted whole in a border (lands.tsx): its roads, every stop a roundel on them, and the boss over them all
// from the first step.
// Beside it, what each sign is and what one gets there. Pointing at a stop shows the roads through it, and in the place of
// what one gets stands how many of each those roads hold; a press on one further on marks it, a right click one she may go to
// now (the owner, 2026-12-25), and the counts keep to the roads through every mark. On a phone held sideways the roads go from left to right, and there is no list: a finger on a
// stop has its name and what one gets there in the margin.

import type { CSSProperties, PointerEvent, RefObject } from "react";
import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import type { Difficulty, MapStopView, MapView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { hashId } from "../../../../packages/shell/src/art/seed.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { marking } from "../../../../packages/shell/src/ui/RunMap.tsx";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useOffered } from "../../../../packages/shell/src/ui/Offered.tsx";
import { TIP_SPARE, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../../content/index.ts";
import { DRESSED, SQUIRE } from "../../mechanics/beasts/loy.ts";
import { climbTo, gives, promised } from "../../mechanics/things.ts";
import { wholeOf } from "./frame.ts";
import { whenRead } from "./whenread.ts";
import { beast } from "./figures.tsx";
import type { Props } from "./page.tsx";
import { Border } from "../book/Border.tsx";
import { Field } from "../book/Field.tsx";
import { LEAVES } from "../stage/leaves.ts";
import { Page, Said, fieldIn, figureOf, onPhone, pageObs, roomOf, unitOf, useStill } from "./page.tsx";
import { Offers, offersIn } from "./map-offers.tsx";
import type { Span } from "./routes.ts";
import type { Point, Room } from "./spots.ts";
import { besideLit, middleOf, roomOfWords, spotsOf } from "./spots.ts";
import type { As, Bough } from "./tree.tsx";
import { GROUND, ORDER } from "./tree.tsx";
import { Painting } from "../book/Painting.tsx";
import type { Rect } from "./lands.tsx";
import { Ground, LANDS } from "./lands.tsx";
import { Walker } from "./walker.tsx";
import { GROWS_MS } from "./times.ts";
import { fetchRoad } from "./coming.ts";
import { countsFrom, farFrom, reach, through, waysOf } from "./routes.ts";

const inBook = (foe: string): boolean => `foe/${foe.replaceAll("_", "-")}/rest` in LEAVES;
/** The roads she may still take, as they are drawn at rest and while some of them are lit. */
const OPEN: readonly As[] = ["next", "ahead", "lit", "on"];
/** The kinds, in the order the counts stand. */
const KINDS = ["fight", "hard", "event", "shop", "rest", "chest"] as const;

/** Where the map is: beside the list, or on a phone up to the boss. */
const rectOf = ({ w, h, u, phone }: Room): Rect => (phone ? { x: 6, y: 5, w: w - 152, h: h - 10 } : { x: middleOf({ w, u }) - 610 * u, y: 10 * u, w: 1220 * u, h: h - 24 * u });

/** Steps on from here at which what lies ahead is as quiet as it gets. */
const QUIETEST = 9;

/** The marks a player has put on a map, for as long as the page is open: by the map they are on. */
const marked = new Map<string, readonly string[]>();

export type ChartProps = {
  readonly map: MapView;
  readonly act: number;
  readonly difficulty: Difficulty;
  readonly relics: Parameters<typeof promised>[1]["relics"];
  /** The legal key that goes to each stop; none on a map that is only looked at. */
  readonly open: Readonly<Record<string, ActionKey>>;
  readonly room: Room;
  /** The stop she is on her way to, while the replay holds the map (beats.tsx). */
  readonly to?: string | null;
  /** The run stands on it: it is not only looked at. "under" a page that is still open. */
  readonly live?: boolean | "under";
};

const seen = new Set<string>();
/**
 * Whether the map grows now: on the first sight of an act, once, and a press or a key ends it. It lies there before it is
 * seen, `under` the last of a story's pictures: the press that turns that one is not one on the map.
 */
function useGrowing(sign: string, first: boolean, under: boolean): boolean {
  const still = useStill(), [grown, setGrown] = useState(() => !first || still || seen.has(sign)), growing = !grown && !under;
  useEffect(() => {
    if (!growing) return;
    seen.add(sign);
    const end = (): void => setGrown(true), t = setTimeout(end, GROWS_MS);
    addEventListener("pointerdown", end, true);
    addEventListener("keydown", end, true);
    return () => {
      clearTimeout(t);
      removeEventListener("pointerdown", end, true);
      removeEventListener("keydown", end, true);
    };
  }, [sign, growing]);
  return growing;
}

export function Chart({ map, act, difficulty, relics, open, room, to = null, live = false }: ChartProps) {
  const store = useStore();
  const sign = `${act} ${map.stops.map((s) => s.id + s.kind).join()}`;
  const growing = useGrowing(sign, live !== false && map.at === null, live === "under");
  const spots = useMemo(() => spotsOf(map, room), [sign, room.w, room.h]);
  const ways = useMemo(() => waysOf(map), [map]);
  const [over, setOver] = useState<string | null>(null);
  const [marks, setMarks] = useState<readonly string[]>(marked.get(sign) ?? []);
  const from = map.next.length > 0 ? map.next : map.at === null ? map.stops.filter((s) => s.row === 0).map((s) => s.id) : (ways.on.get(map.at) ?? []);
  const ahead = reach(ways.on, from);
  const far = useMemo(() => farFrom(ways.on, from), [ways, from.join()]);
  const wordOf = (id: string): string => stopWord(map, id);
  const kept = marks.filter((x) => ahead.has(x));
  const planned = kept.length === 0 ? ahead : through(ways, kept, ahead);
  const last = map.stops.at(-1)!, name = game.content.acts.find((a) => a.act === act)?.name ?? "";
  const pointed = over !== null && over !== last.id && planned.has(over) ? over : null;
  const lit = pointed === null ? planned : through(ways, [pointed], planned);
  const counts = countsFrom(map, ways, pointed === null ? from : [pointed], lit);
  const plain = lit.size === ahead.size;
  const quiet = (id: string): number => (plain ? Math.min(1, (far.get(id) ?? 0) / QUIETEST) : 0);
  const mark = (id: string): void => {
    const next = kept.includes(id) ? kept.filter((x) => x !== id) : [...kept.filter((x) => through(ways, [x], ahead).has(id)), id];
    marked.set(sign, next);
    setMarks(next);
    if (by.current !== "mouse" && !next.includes(id)) setOver(null);
  };
  const point = (e: PointerEvent): void => setOver((e.target as Element).closest<HTMLElement>("[data-stop]")?.dataset["stop"] ?? null);
  /** What the last press was made with: a finger points at what it pressed until it presses something else. */
  const by = useRef("mouse"), mouse = (then: (e: PointerEvent) => void) => (e: PointerEvent): void => { if (e.pointerType === "mouse") then(e); };
  const taken = map.stops.filter((s) => s.been === "taken").map((s) => s.id);
  const go = (id: string): void => {
    const key = open[id];
    if (key !== undefined) store.send({ kind: "act", key });
    else if (ahead.has(id) && id !== last.id) mark(id);
  };
  const met = map.stops.filter((s) => s.kind === "hard" && s.been === "taken" && s.name !== undefined).map((s) => s.name!);
  const now = map.stops.filter((s) => open[s.id] !== undefined).map((s) => s.id);
  const { u, phone } = room, told = map.stops.find((s) => s.id === (pointed ?? kept.at(-1)));
  const boughs = map.paths.map(([a, b]): Bough => {
    const been = taken.includes(a) && taken[taken.indexOf(a) + 1] === b, here = a === map.at || ahead.has(a);
    const on = ahead.has(b) && here && lit.has(b) && (lit.has(a) || a === map.at);
    return { id: `${a}>${b}`, from: spots.get(a)!, to: spots.get(b)!, as: been ? "been" : !ahead.has(b) || !here ? "gone" : !on ? "off" : plain ? (a === map.at ? "next" : "ahead") : a === pointed ? "on" : "lit", quiet: quiet(b), up: map.stops.find((s) => s.id === b)!.row / map.rows };
  });
  const mid = middleOf(room), root = { x: mid, y: room.h - 84 * u };
  const land = LANDS[act]!, streets = act === 2 && !phone, under = spots.get(last.id)!.y + 15 * u;
  // On a phone the first roads come in at the left; else they part at the foot of it all.
  const first = map.stops.filter((s) => s.row === 0).map((s): Bough => ({ id: `root>${s.id}`, from: phone ? { x: 17, y: spots.get(s.id)!.y } : root, to: spots.get(s.id)!, as: taken[0] === s.id ? "been" : !ahead.has(s.id) ? "gone" : !lit.has(s.id) ? "off" : plain ? "next" : "lit", quiet: 0, up: 0, by: 0.94 }));
  // In Hasp the last streets come together in one under the boss, and one flight goes up from it.
  const top = boughs.filter((b) => streets && b.id.endsWith(`>${last.id}`)), way = [...ORDER].reverse().find((as) => top.some((b) => b.as === as));
  // A stop she cannot come to has no road on to the boss: over so far, and out of the picture on a phone, it would be a hair.
  const roads = [...first, ...boughs.filter((b) => b.as !== "gone" || !b.id.endsWith(`>${last.id}`)).map((b) => (top.includes(b) ? { ...b, to: { x: b.to.x, y: under }, by: 0.06 } : b)), ...(way === undefined ? [] : [{ id: "top", from: { x: mid, y: under }, to: { x: mid, y: under - 17 * u }, as: way, quiet: quiet(last.id), up: 1 }])];
  // The words of the stop under the pointer hide nothing of the way that is lit: they stand beside all of it, or else where they hide fewest stops.
  // (2026-12-23: never over the lit way, nor over the stop itself.)
  const aside = useRef<HTMLSpanElement>(null), asked = over === null || over === last.id || phone ? undefined : map.stops.find((s) => s.id === over);
  const words = roomOfWords(asked?.kind ?? "", asked === undefined ? 0 : whoIn(asked, act, met).length), stop = asked === undefined ? undefined : spots.get(asked.id)!;
  // Those of a first stop stand over the road that comes to it along the ground, so that the other first stops stay in sight.
  const level = stop === undefined ? 0 : stop.y - (asked!.row === 0 ? words.h / 2 + 34 * u : 0);
  const column = stop === undefined ? null : besideLit({ x: stop.x, y: level }, roads.filter((b) => OPEN.includes(b.as)), words, rectOf(room), 27 * u);
  return (
    <div className="m-map" data-region="map" data-on={fieldIn(act)} data-form={phone ? "phone" : "desk"} data-grows={growing ? "" : undefined} style={{ width: room.w, height: room.h, ["--u" as string]: `${u}px`, ["--ground" as string]: GROUND[act]!.colour, ["--haze" as string]: GROUND[act]!.haze }} onPointerDown={(e) => { by.current = e.pointerType; if (e.pointerType !== "mouse") point(e); }} onPointerMove={mouse(point)} onPointerLeave={mouse(() => setOver(null))}>
      <Ground act={act} {...rectOf(room)} u={u} lying={phone} />
      <land.Roads roads={roads} u={phone ? 0.62 : u} w={room.w} h={room.h} lying={phone} />
      <Boss stop={last} at={spots.get(last.id)!} act={act} difficulty={difficulty} open={open[last.id] !== undefined} onGo={() => go(last.id)} actionKey={open[last.id]} />
      {map.stops.filter((s) => s !== last).map((s) => (
        <Stop key={s.id} stop={s} relics={relics} word={map.kinds[s.kind] ?? s.kind} at={spots.get(s.id)!} actionKey={open[s.id]} next={map.next.includes(s.id)} climb={map.next.includes(s.id) ? climbTo(game, { relics }, map, s.id) : 0} up={s.row / map.rows} quiet={lit.has(s.id) ? quiet(s.id) : 0} here={s.id === map.at} marked={kept.includes(s.id)} off={s.been !== "taken" && !lit.has(s.id)} plan={ahead.has(s.id)} says={standing(s, map, far.get(s.id), now, (ways.on.get(s.id) ?? []).map(wordOf))} beside={aside} spared={over !== null && column === null && lit.has(s.id)} act={act} met={met} on={(ways.on.get(s.id) ?? []).map(wordOf)} onGo={go} onMark={mark} />
      ))}
      {column !== null && <div className="m-aside" aria-hidden="true"><span ref={aside} style={{ left: column.x, width: column.w, top: level - 2000, height: 4000 }} /></div>}
      <Walker at={map.at === null ? null : spots.get(map.at)!} root={phone ? { x: 35, y: room.h / 2 + 20 } : { x: mid, y: room.h - 44 * u }} to={to === null ? null : { road: `${map.at ?? "root"}>${to}`, at: spots.get(to)! }} clear={map.stops.filter((s) => s.id !== map.at).map((s) => spots.get(s.id)!)} u={phone ? 0.62 : u} />
      {/* A stop's words leave the counts in sight; those of a relic in the margin stand beside it, over the list. */}
      <aside className="m-ahead" data-tip-clear={pointed === null ? undefined : ""}>
        <h1>{name}</h1>
        {phone ? told !== undefined && (
          <p><b>{map.kinds[told.kind]}</b>{gives(game, { relics }, told.kind)}</p>
        ) : (
          <>
            <p>{pointed !== null ? "On the roads through there:" : kept.length > 0 ? "On the roads you marked:" : ""}</p>
            <ul>
              {KINDS.filter((k) => map.kinds[k] !== undefined).map((k) => (
                <Kind key={k} kind={k} word={map.kinds[k]!} stop={map.stops.find((s) => s.kind === k && s.name === undefined) ?? map.stops.find((s) => s.kind === k)} relics={relics} span={counts.get(k) ?? { least: 0, most: 0 }} counted={pointed !== null || kept.length > 0} />
              ))}
            </ul>
          </>
        )}
      </aside>
    </div>
  );
}

const theOf = (name: string | undefined): string => (name === undefined ? "the boss" : name.replace(/^The /, "the "));

/** One sign of the list and its name, and how many of it some roads hold. What one gets there it says where it is pointed at (the owner, 2026-12-23). */
function Kind(props: { readonly kind: string; readonly word: string; /** One of them, not yet met if there is one: what is said of it is said of the kind. */ readonly stop: MapStopView | undefined; readonly relics: ChartProps["relics"]; readonly span: Span; readonly counted: boolean }) {
  const { least, most } = props.span;
  const tip = useTip({ title: props.word, line: props.stop === undefined ? "" : paysOf(props.stop, props.word, props.relics).line });
  return (
    <li {...tip} data-kind={props.kind} data-none={most === 0 ? "" : undefined}>
      <i><Glyph name={props.kind} size={26} /></i>
      <span>{props.word}</span>
      {props.counted && <b>{least === most ? least : `${least} to ${most}`}</b>}
    </li>
  );
}

const stopWord = (map: MapView, id: string): string => {
  const s = map.stops.find((x) => x.id === id);
  return s === undefined ? "" : s.kind === LAST_STOP ? (s.name ?? "the boss") : (map.kinds[s.kind] ?? s.kind);
};

/** Where a stop stands for somebody who cannot see the map: what it is, how far off, and what it leads to. */
function standing(s: MapStopView, map: MapView, far: number | undefined, open: readonly string[], on: readonly string[]): string {
  const word = stopWord(map, s.id);
  if (s.id === map.at) return `${word}, where you are`;
  if (s.been === "taken") return `${word}, behind you`;
  if (far === undefined) return `${word}, off your road`;
  const to = [...new Set(on)].join(" or ");
  const road = open.indexOf(s.id);
  return `${word}, ${road >= 0 ? `${open.length > 1 ? `road ${road + 1} of ${open.length}, ` : ""}open to you` : far === 0 ? "next" : far === 1 ? "one stop on" : `${NUMBER[far] ?? far} stops on`}${to === "" ? "" : `, leads to ${to}`}`;
}
const NUMBER = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen"];

const said = (s: string): string => (s === "" ? "" : `${s[0]!.toUpperCase()}${s.slice(1)}.`);

/** Who may be in a hard fight she has not come to: those of its act she has not met, or any of them once she has met them all. */
function whoIn(s: MapStopView, act: number, met: readonly string[]): readonly Case[] {
  const all = s.kind !== "hard" || s.name !== undefined ? [] : Object.values(game.content.cases).filter((c) => c.act === act && c.tier === "elite");
  const fresh = all.filter((c) => !met.includes(c.name));
  return fresh.length > 0 ? fresh : all;
}
/** Everything about one stop that helps to choose a road: what it is and pays, who may be there, and what comes after it. */
function wordsOf(s: MapStopView, word: string, relics: ChartProps["relics"], act: number, met: readonly string[], on: readonly string[]): TipWords {
  const { title, line } = paysOf(s, word, relics), after = [...new Set(on)];
  const who = whoIn(s, act, met);
  if (who.length === 0 && after.length === 0) return { title, line };
  return { title, line, extra: { key: `${s.id}:${who.length}:${after.join()}`, wide: 380, node: (
    <div className="m-tells">
      {who.length > 0 && <dl>{who.map((c) => { const t = foeOf(c)?.traits?.[0]; return <div key={c.id}><dt>{c.name}</dt>{t !== undefined && <dd>{firstOf(t.says)}</dd>}</div>; })}</dl>}
      {after.length > 0 && s.been === undefined && <p>Then {after.map(aOf).join(" or ")}.</p>}
    </div>
  ) } };
}
const aOf = (word: string): string => (/^The |^[A-Z].* [A-Z]/.test(word) ? theOf(word) : `${/^[aeiou]/i.test(word) ? "an" : "a"} ${word.toLowerCase()}`);
type Case = (typeof game.content.cases)[keyof typeof game.content.cases];
const foeOf = (c: Case | undefined) => (c?.enemies[0] === undefined ? undefined : game.content.enemies[c.enemies[0].enemy]);
/** The first of its sentences: what kind of thing it does. */
const firstOf = (says: string): string => says.match(/^.*?\.(?= |$)/)?.[0] ?? says;

/** What a stop is, and what it pays. */
function paysOf(s: MapStopView, word: string, relics: ChartProps["relics"]): { readonly title: string; readonly line: string } {
  const hers = promised(game, { relics }, s.kind, s.says);
  if (s.kind === "hard") return { title: s.name ?? word, line: `Worse than a fight. ${hers ?? `Pays ${s.says}.`}` };
  if (s.kind === "fight") return { title: s.name ?? word, line: hers ?? `Pays ${s.says}.` };
  if (s.kind === "event") return { title: s.name ?? word, line: s.name === undefined ? "Somebody there, and a choice." : said(s.says) };
  if (s.kind === "shop") return { title: word, line: "Cards, relics and jars for pearls, or have a card taken out of your deck." };
  if (s.kind === "rest") return { title: word, line: hers ?? `${said(s.says)} One or the other.` };
  if (s.kind === "chest") return { title: word, line: "Three relics. It shuts on the first you take." };
  return { title: word, line: said(s.says) };
}

type StopProps = { readonly stop: MapStopView; readonly relics: ChartProps["relics"]; readonly word: string; readonly at: Point; readonly actionKey: ActionKey | undefined; /** Hers to go to now, also while she is on her way. */ readonly next: boolean; /** What going there now costs her in health (Climbing Irons). */ readonly climb: number; readonly up: number; /** How far off it is, 0 to 1 (tree.tsx `Bough`). */ readonly quiet: number; readonly here: boolean; readonly marked: boolean; readonly off: boolean; readonly plan: boolean; /** What its words stand beside, where there is such a thing and it is not the stop itself; and whether they would rather not lie over this one. */ readonly beside: RefObject<HTMLElement | null>; readonly spared: boolean; readonly says: string; /** The act's number, the hard fights behind her, and what the stops after this one are. */ readonly act: number; readonly met: readonly string[]; readonly on: readonly string[]; readonly onGo: (id: string) => void; readonly onMark: (id: string) => void };

function Stop({ stop: s, relics, word, at, actionKey, next, climb, up, quiet, here, marked: mark, off, plan, says, beside, spared, act, met, on, onGo, onMark }: StopProps) {
  const store = useStore();
  const open = actionKey !== undefined;
  const marks = marking(mark, open ? () => onMark(s.id) : null), words = { ...wordsOf(s, word, relics, act, met, on), ...marks.words };
  const tip = marks.on(useTip({ ...words, line: [climb === 0 ? "" : `The climb there costs you ${climb} health.`, words.line, marks.line].filter((x) => x !== "").join(" ") }, { anchor: () => beside.current }));
  const attrs = {
    "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (next ? "next" : "ahead"), "data-off": off ? "" : undefined, "data-gone": off && !plan && !here ? "" : undefined, "data-mark": mark ? "" : undefined, [TIP_SPARE]: spared ? "stop" : undefined,
    ...(here ? { "aria-current": "location" as const } : {}),
  };
  const place: CSSProperties = { left: at.x, top: at.y, ["--up" as string]: up, ["--quiet" as string]: quiet.toFixed(2) };
  const body = <i><Glyph name={s.kind} size={26} /></i>;
  if (!open && !plan)
    return <span {...tip} {...attrs} className="m-stop" role="img" aria-label={says} style={place}>{body}</span>;
  return (
    <button type="button" {...tip} {...attrs} className="m-stop" style={place} aria-label={climb === 0 ? says : `${says}, ${climb} health to climb there`} {...(open ? { "data-action-key": actionKey, "data-action-name": store.nameOf(actionKey), "data-control": `stop-${s.id}` } : { "aria-pressed": mark, tabIndex: -1 })} onClick={() => onGo(s.id)}>
      {body}
      {climb > 0 && <b className="m-climb" aria-hidden="true">-{climb}<Glyph name="health" size={18} /></b>}
      <Said>{says}</Said>
    </button>
  );
}

/** The boss in the crown of the tree, on gold; and his name. One the book has no picture of yet stands there in ink. */
function Boss(props: { readonly stop: MapStopView; readonly at: Point; readonly act: number; readonly difficulty: Difficulty; readonly open: boolean; readonly actionKey: ActionKey | undefined; readonly onGo: () => void }) {
  const store = useStore();
  const { stop: s, open, act } = props;
  const name = s.name ?? "Boss";
  const foe = foeOf(Object.values(game.content.cases).find((c) => c.name === s.name && c.act === act)), first = foe?.traits?.[0];
  const pays = act === 3 ? "The last fight of the run." : `The last of this act. Win, and you take one of three relics, and before the next act ${game.content.economy.bossHealMissing[props.difficulty] === 10000 ? "all the health you have lost" : "three quarters of the health you have lost"} comes back.`;
  const tip = useTip({ title: name, line: pays, ...(first === undefined ? {} : { extra: { key: first.id, wide: 380, node: <div className="m-tells"><dl><div><dt>{first.name}</dt><dd>{first.says}</dd></div></dl></div> } }) });
  const id = foe?.id as string | undefined;
  // As a squire Loy is met in an apron, and has just been seen at the King's door in the shell: here in both, as that fight dresses the one in the other.
  const as = id === SQUIRE ? DRESSED : id, pic = useMemo(() => (as === undefined ? undefined : figureOf(as)), [as]);
  useEffect(() => { if (id !== undefined) fetchRoad(act, id); }, [act, id]);
  const attrs = { "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": open ? "next" : (s.been ?? "ahead"), style: { left: props.at.x, top: props.at.y } };
  const body = <>
    <span className="m-crown b-miniature"><Field of={fieldIn(act)} small /><Border k={0.62} of={fieldIn(act)} /></span>
    {pic === undefined ? <Glyph name="last" size={96} /> : as !== undefined && inBook(as) ? <><Painting url={pic} lies={{ fit: "fill" }} style={{ aspectRatio: `auto ${beast(as).wide}` }} />{beast(as).over?.map((url) => <img key={url} src={url} alt="" draggable={false} />)}</> : <span className="m-shape" data-on={act === 1 ? "gold" : "deep"} style={{ maskImage: `url("${pic}")` }} />}
    <b>{name}</b>
  </>;
  if (props.actionKey === undefined) return <span {...tip} {...attrs} className="m-boss" role="img" aria-label={name}>{body}</span>;
  return (
    <button type="button" {...tip} {...attrs} className="m-boss" aria-label={`Fight ${name}`} data-action-key={props.actionKey} data-action-name={store.nameOf(props.actionKey)} data-control={`stop-${s.id}`} onClick={props.onGo}>
      {body}
    </button>
  );
}

const roomFor = (box: Props["box"]): Room => {
  const { w, h } = roomOf(box);
  return { w, h, u: unitOf(box), phone: onPhone(box) };
};

/**
 * Whether the map is there: under the opening not before the picture stands, and then put in a little at a time. Its two
 * thousand pieces held the press on Start for a tenth of a second, though nobody saw them (2026-12-23).
 */
function useIn(covered: boolean): boolean {
  const [isIn, setIn] = useState(!covered);
  useEffect(() => (covered ? whenRead(() => startTransition(() => setIn(true))) : undefined), [covered]);
  return isIn || !covered;
}

/** The run between fights: the act's map, each stop she may go to a press. */
export function RunMapPage(props: Props & { readonly open: Readonly<Record<string, ActionKey>>; /** Another page still lies over it. */ readonly under: boolean }) {
  const { intro } = useSnap().shell, under = intro || props.under, isIn = useIn(intro);
  const o = pageObs(props.model), map = o?.run.map;
  // The run is there already; the page is not, for as long as she walks.
  const there = props.model.obs?.run, to = there?.act === o?.run.act && there?.map?.at !== map?.at ? (there?.map?.at ?? null) : null;
  return (
    <Page {...props} region="run">
      {map !== undefined && isIn && (
        <div style={{ display: intro ? "none" : "contents" }}>
          <Chart key={o!.run.act} map={map} act={o!.run.act} difficulty={o!.run.difficulty} relics={o!.run.relics.map((r) => r.relic)} open={props.open} room={roomFor(props.box)} to={to} live={under ? "under" : true} />
        </div>
      )}
    </Page>
  );
}

/** The map over any other page, to look at, and beside it the cards that page offers. */
export function MapSheet(props: Props) {
  const o = props.model.obs, offered = useOffered();
  if (o?.run.map === undefined) return null;
  const room = roomFor(props.box), whole = wholeOf(props.box).size.h;
  // What the sheet's own head leaves it.
  const h = whole - (onPhone(props.box) ? 54 : 76), left = offersIn({ ...room, h }, offered.length)?.takes ?? 0;
  return <div style={{ position: "relative", height: h }}><div style={{ position: "absolute", left, top: 0 }}><Chart map={o.run.map} act={o.run.act} difficulty={o.run.difficulty} relics={o.run.relics.map((r) => r.relic)} open={{}} room={{ ...room, w: room.w - left, h }} /></div><Offers faces={offered} room={{ ...room, h }} /></div>;
}
