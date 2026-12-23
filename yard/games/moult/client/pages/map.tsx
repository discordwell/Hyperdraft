// The act's map: a tree, every stop a roundel in its boughs, and the boss in its crown from the first step (tree.tsx).
// Beside it, how many of each kind of stop the roads ahead hold. Pointing at a stop shows the roads through it and counts
// those; a press on one further on marks it, and the counts keep to the roads through every mark. On a phone held
// sideways the tree lies on its side.

import type { CSSProperties, PointerEvent } from "react";
import { useMemo, useState } from "react";
import type { MapStopView, MapView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { hashId } from "../../../../packages/shell/src/art/seed.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../../content/index.ts";
import { PLACES } from "../../content/tracks.ts";
import { promised } from "../../mechanics/things.ts";
import type { Props } from "./page.tsx";
import { Border } from "../book/Border.tsx";
import { Field } from "../book/Field.tsx";
import { LEAVES } from "../stage/leaves.ts";
import { Page, Said, fieldIn, figureOf, onPhone, pageObs, roomOf, unitOf } from "./page.tsx";
import type { Span } from "./routes.ts";
import type { Bough, Point } from "./tree.tsx";
import { Boughs, ORDER } from "./tree.tsx";
import type { Rect } from "./lands.tsx";
import { Ground, LANDS } from "./lands.tsx";
import { countsFrom, farFrom, reach, through, waysOf } from "./routes.ts";

type Room = { readonly w: number; readonly h: number; readonly u: number; readonly phone: boolean };

const inBook = (foe: string): boolean => `foe/${foe.replaceAll("_", "-")}/rest` in LEAVES;
/** The kinds, in the order the counts stand. */
const KINDS = ["fight", "hard", "event", "shop", "rest", "chest"] as const;

/** How far down the page the crown's lower edge is, and how much of it the stem and its mound take; and the stem's place across it. */
const CROWN = 172, STEM = 152;
/** The same on a map that is painted whole, in a border (lands.tsx): the boss hangs inside it. */
const HANGS = 206, FOOT = 134;
const middleOf = (room: Room): number => room.w / 2 + 182 * room.u;
/** Where such a map is: beside the counts, or on a phone up to the boss. */
const rectOf = ({ w, h, u, phone }: Room): Rect => (phone ? { x: 6, y: 5, w: w - 152, h: h - 10 } : { x: middleOf({ w, h, u, phone }) - 610 * u, y: 10 * u, w: 1220 * u, h: h - 24 * u });

/** Where each stop stands: its row up the page and its place across it, a little out of line, as boughs are. */
export function spotsOf(map: Pick<MapView, "stops" | "rows">, room: Room, act = 1): ReadonlyMap<string, Point> {
  const { w, h, u, phone } = room, whole = LANDS[act] !== undefined, crown = whole ? HANGS : CROWN, stem = whole ? FOOT : STEM, margin = whole ? 84 : 56;
  const seed = hashId(map.stops.map((s) => s.id + s.kind).join());
  const spots = new Map(map.stops.map((s): readonly [string, Point] => {
    const n = hashId(`${seed}:${s.id}`);
    const off = ((n % 100) / 100 - 0.5) * 2;
    const slip = (((n >> 8) % 100) / 100 - 0.5) * 2;
    const sway = Math.sin(s.row * 0.8 + (seed % 7));
    const place = s.col - (PLACES - 1) / 2;
    if (phone) {
      const step = (w - 40 - (whole ? 182 : 160)) / (map.rows - 1);
      if (s.kind === LAST_STOP) return [s.id, { x: w - 70, y: h / 2 }];
      return [s.id, { x: 40 + s.row * step, y: h / 2 + place * ((h - margin) / (PLACES - 1)) + off * 4 }];
    }
    const foot = h - stem * u;
    const step = (foot - crown * u) / map.rows;
    const mid = middleOf(room);
    if (s.kind === LAST_STOP) return [s.id, { x: mid, y: crown * u }];
    return [s.id, { x: mid + place * (whole ? 146 : 126) * u + sway * 18 * u + off * 24 * u, y: foot - s.row * step + slip * 5 * u }];
  }));
  return phone ? spots : apart(map, spots, 60 * u, whole);
}

/** The same stops, no two of neighbouring rows nearer than `least`: the ones too near step aside, each its own way; `rows`: nor two of one row. */
function apart(map: Pick<MapView, "stops">, spots: ReadonlyMap<string, Point>, least: number, rows: boolean): ReadonlyMap<string, Point> {
  const at = new Map(spots);
  const near = map.stops.flatMap((a, i) => map.stops.filter((b, k) => b.kind !== LAST_STOP && (b.row === a.row + 1 || (rows && b.row === a.row && k > i))).map((b) => [a.id, b.id] as const));
  for (let pass = 0; pass < 6; pass++)
    for (const [a, b] of near) {
      const [p, q] = [at.get(a)!, at.get(b)!];
      const dx = q.x - p.x;
      const wants = Math.sqrt(Math.max(0, least ** 2 - (q.y - p.y) ** 2));
      if (Math.abs(dx) >= wants) continue;
      const by = ((wants - Math.abs(dx)) / 2) * (dx < 0 ? -1 : 1);
      at.set(a, { ...p, x: p.x - by });
      at.set(b, { ...q, x: q.x + by });
    }
  return at;
}

/** The marks a player has put on a map, for as long as the page is open: by the map they are on. */
const marked = new Map<string, readonly string[]>();

export type ChartProps = {
  readonly map: MapView;
  readonly act: number;
  readonly relics: Parameters<typeof promised>[1]["relics"];
  /** The legal key that goes to each stop; none on a map that is only looked at. */
  readonly open: Readonly<Record<string, ActionKey>>;
  readonly room: Room;
};

export function Chart({ map, act, relics, open, room }: ChartProps) {
  const store = useStore();
  const sign = `${act} ${map.stops.map((s) => s.id + s.kind).join()}`;
  const spots = useMemo(() => spotsOf(map, room, act), [sign, room.w, room.h]);
  const ways = useMemo(() => waysOf(map), [map]);
  const [over, setOver] = useState<string | null>(null);
  const [marks, setMarks] = useState<readonly string[]>(marked.get(sign) ?? []);
  const from = map.next.length > 0 ? map.next : map.at === null ? map.stops.filter((s) => s.row === 0).map((s) => s.id) : (ways.on.get(map.at) ?? []);
  const ahead = reach(ways.on, from);
  const far = useMemo(() => farFrom(ways.on, from), [ways, from.join()]);
  const wordOf = (id: string): string => stopWord(map, id);
  const kept = marks.filter((x) => ahead.has(x));
  const planned = kept.length === 0 ? ahead : through(ways, kept, ahead);
  const last = map.stops.at(-1)!;
  const pointed = over !== null && over !== last.id && planned.has(over) ? over : null;
  const lit = pointed === null ? planned : through(ways, [pointed], planned);
  const counts = countsFrom(map, ways, pointed === null ? from : [pointed], lit);
  const plain = lit.size === ahead.size;
  const mark = (id: string): void => {
    const next = kept.includes(id) ? kept.filter((x) => x !== id) : [...kept.filter((x) => through(ways, [x], ahead).has(id)), id];
    marked.set(sign, next);
    setMarks(next);
  };
  const point = (e: PointerEvent): void => {
    if (e.pointerType === "mouse") setOver((e.target as Element).closest<HTMLElement>("[data-stop]")?.dataset["stop"] ?? null);
  };
  const taken = map.stops.filter((s) => s.been === "taken").map((s) => s.id);
  const go = (id: string): void => {
    const key = open[id];
    if (key !== undefined) store.send({ kind: "act", key });
    else if (ahead.has(id) && id !== last.id) mark(id);
  };
  const met = map.stops.filter((s) => s.kind === "hard" && s.been === "taken" && s.name !== undefined).map((s) => s.name!);
  const roads = map.stops.filter((s) => open[s.id] !== undefined).map((s) => s.id);
  const { u, phone } = room;
  const boughs = map.paths.map(([a, b]): Bough => {
    const been = taken.includes(a) && taken[taken.indexOf(a) + 1] === b, here = a === map.at || ahead.has(a);
    const on = ahead.has(b) && here && lit.has(b) && (lit.has(a) || a === map.at);
    return { id: `${a}>${b}`, from: spots.get(a)!, to: spots.get(b)!, as: been ? "been" : on ? (plain ? "ahead" : "lit") : "off", up: map.stops.find((s) => s.id === b)!.row / map.rows };
  });
  const foot = { x: middleOf(room), y: room.h - 38 * u };
  const land = LANDS[act], streets = act === 2 && !phone, under = spots.get(last.id)!.y + 15 * u;
  const bears = map.stops.filter((s) => s.row === 0).map((s): Bough => ({ id: `root>${s.id}`, from: { x: foot.x, y: land === undefined ? foot.y - 44 * u : room.h - 84 * u }, to: spots.get(s.id)!, as: taken[0] === s.id ? "been" : !ahead.has(s.id) || !lit.has(s.id) ? "off" : plain ? "ahead" : "lit", up: 0, by: 0.94 }));
  // In Hasp the last streets come together in one under the boss, and one flight goes up from it.
  const top = boughs.filter((b) => streets && b.id.endsWith(`>${last.id}`)), way = [...ORDER].reverse().find((as) => top.some((b) => b.as === as));
  const made = [...(phone ? [] : bears), ...boughs.map((b) => (top.includes(b) ? { ...b, to: { x: b.to.x, y: under }, by: 0.06 } : b)), ...(way === undefined ? [] : [{ id: "top", from: { x: foot.x, y: under }, to: { x: foot.x, y: under - 17 * u }, as: way, up: 1 }])];
  return (
    <div className="m-map" data-region="map" data-whole={land === undefined ? undefined : ""} data-form={phone ? "phone" : "desk"} style={{ width: room.w, height: room.h, ["--u" as string]: `${u}px` }} onPointerMove={point} onPointerLeave={() => setOver(null)}>
      {land === undefined ? <Boughs boughs={boughs} u={u} w={room.w} h={room.h} clear={(phone ? 19 : 27) * u} lying={phone} {...(phone ? {} : { root: { foot, bears } })} /> : (
        <>
          <Ground act={act} {...rectOf(room)} u={u} lying={phone} />
          <land.Roads roads={made} u={phone ? 0.62 : u} w={room.w} h={room.h} lying={phone} />
        </>
      )}
      <Boss stop={last} at={spots.get(last.id)!} act={act} open={open[last.id] !== undefined} onGo={() => go(last.id)} actionKey={open[last.id]} />
      {map.stops.filter((s) => s !== last).map((s) => (
        <Stop key={s.id} stop={s} relics={relics} word={map.kinds[s.kind] ?? s.kind} at={spots.get(s.id)!} actionKey={open[s.id]} here={s.id === map.at} marked={kept.includes(s.id)} off={s.been !== "taken" && !lit.has(s.id)} plan={ahead.has(s.id)} says={standing(s, map, far.get(s.id), roads, (ways.on.get(s.id) ?? []).map(wordOf))} act={act} met={met} on={(ways.on.get(s.id) ?? []).map(wordOf)} onGo={go} />
      ))}
      <aside className="m-ahead">
        <h1>{game.content.acts.find((a) => a.act === act)?.name}</h1>
        {!phone && (
          <>
            <p>{pointed !== null ? "On the roads through there:" : kept.length > 0 ? "On the roads you marked:" : map.at === null ? `On the roads up to ${theOf(last.name)}:` : "On the roads ahead:"}</p>
            <ul>
              {KINDS.filter((k) => map.kinds[k] !== undefined).map((k) => (
                <Count key={k} kind={k} word={map.kinds[k]!} span={counts.get(k) ?? { least: 0, most: 0 }} />
              ))}
            </ul>
          </>
        )}
      </aside>
    </div>
  );
}

const theOf = (name: string | undefined): string => (name === undefined ? "the boss" : name.replace(/^The /, "the "));

function Count(props: { readonly kind: string; readonly word: string; readonly span: Span }) {
  const { least, most } = props.span;
  return (
    <li data-kind={props.kind} data-none={most === 0 ? "" : undefined}>
      <i><Glyph name={props.kind} size={26} /></i>
      <span>{props.word}</span>
      <b>{least === most ? least : `${least} to ${most}`}</b>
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

/** Everything about one stop that helps to choose a road: what it is and pays, who may be there, and what comes after it. */
function wordsOf(s: MapStopView, word: string, relics: ChartProps["relics"], act: number, met: readonly string[], on: readonly string[]): TipWords {
  const { title, line } = paysOf(s, word, relics), after = [...new Set(on)];
  const all = s.kind !== "hard" || s.name !== undefined ? [] : Object.values(game.content.cases).filter((c) => c.act === act && c.tier === "elite");
  const fresh = all.filter((c) => !met.includes(c.name)), who = fresh.length > 0 ? fresh : all;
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
  if (s.kind === "shop") return { title: word, line: "Cards, relics and jars for gold, or have a card taken out of your deck." };
  if (s.kind === "rest") return { title: word, line: hers ?? `${said(s.says)} One or the other.` };
  if (s.kind === "chest") return { title: word, line: "Three relics. It shuts on the first you take." };
  return { title: word, line: said(s.says) };
}

type StopProps = { readonly stop: MapStopView; readonly relics: ChartProps["relics"]; readonly word: string; readonly at: Point; readonly actionKey: ActionKey | undefined; readonly here: boolean; readonly marked: boolean; readonly off: boolean; readonly plan: boolean; readonly says: string; /** The act's number, the hard fights behind her, and what the stops after this one are. */ readonly act: number; readonly met: readonly string[]; readonly on: readonly string[]; readonly onGo: (id: string) => void };

function Stop({ stop: s, relics, word, at, actionKey, here, marked: mark, off, plan, says, act, met, on, onGo }: StopProps) {
  const store = useStore();
  const tip = useTip(wordsOf(s, word, relics, act, met, on));
  const open = actionKey !== undefined;
  const attrs = {
    "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (open ? "next" : "ahead"), "data-off": off ? "" : undefined, "data-mark": mark ? "" : undefined,
    ...(here ? { "aria-current": "location" as const } : {}),
  };
  const place: CSSProperties = { left: at.x, top: at.y };
  const body = <i><Glyph name={s.kind} size={26} /></i>;
  if (!open && !plan)
    return <span {...tip} {...attrs} className="m-stop" role="img" aria-label={says} style={place}>{body}</span>;
  return (
    <button type="button" {...tip} {...attrs} className="m-stop" style={place} aria-label={says} {...(open ? { "data-action-key": actionKey, "data-action-name": store.nameOf(actionKey), "data-control": `stop-${s.id}` } : { "aria-pressed": mark, tabIndex: -1 })} onClick={() => onGo(s.id)}>
      {body}
      <Said>{says}</Said>
    </button>
  );
}

/** The boss in the crown of the tree, on gold; and his name. One the book has no picture of yet stands there in ink. */
function Boss(props: { readonly stop: MapStopView; readonly at: Point; readonly act: number; readonly open: boolean; readonly actionKey: ActionKey | undefined; readonly onGo: () => void }) {
  const store = useStore();
  const { stop: s, open, act } = props;
  const name = s.name ?? "Boss";
  const foe = foeOf(Object.values(game.content.cases).find((c) => c.name === s.name && c.act === act)), first = foe?.traits?.[0];
  const pays = act === 3 ? "The last fight of the run." : "The last of this act. Win and you are healed, and take one of three relics.";
  const tip = useTip({ title: name, line: pays, ...(first === undefined ? {} : { extra: { key: first.id, wide: 380, node: <div className="m-tells"><dl><div><dt>{first.name}</dt><dd>{first.says}</dd></div></dl></div> } }) });
  const id = foe?.id as string | undefined, pic = useMemo(() => (id === undefined ? undefined : figureOf(id)), [id]);
  const attrs = { "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": open ? "next" : (s.been ?? "ahead"), style: { left: props.at.x, top: props.at.y } };
  const body = <>
    <span className="m-crown b-miniature"><Field of={fieldIn(act)} small /><Border k={0.62} of={fieldIn(act)} /></span>
    {pic === undefined ? <Glyph name="last" size={96} /> : id !== undefined && inBook(id) ? <img src={pic} alt="" draggable={false} /> : <span className="m-shape" data-on={act === 1 ? "gold" : "deep"} style={{ maskImage: `url("${pic}")` }} />}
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

/** The run between fights: the act's map, each stop she may go to a press. */
export function RunMapPage(props: Props & { readonly open: Readonly<Record<string, ActionKey>> }) {
  const o = pageObs(props.model);
  const map = o?.run.map;
  return (
    <Page {...props} region="run">
      {map !== undefined && <Chart map={map} act={o!.run.act} relics={o!.run.relics.map((r) => r.relic)} open={props.open} room={roomFor(props.box)} />}
    </Page>
  );
}

/** The map over any other page, to look at. */
export function MapSheet(props: Props) {
  const o = props.model.obs;
  if (o?.run.map === undefined) return null;
  const room = roomFor(props.box);
  // What the sheet's own head leaves it.
  const h = onPhone(props.box) ? props.box.size.h - 46 : room.h - 60;
  return <div style={{ position: "relative", height: h }}><Chart map={o.run.map} act={o.run.act} relics={o.run.relics.map((r) => r.relic)} open={{}} room={{ ...room, h }} /></div>;
}
