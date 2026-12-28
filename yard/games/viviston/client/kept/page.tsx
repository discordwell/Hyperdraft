// The page of a run a player kept, under the head the shell gives it (packages/shell/src/kept/Kept.tsx; asked for so, 2026-12-24): the
// chart of an act with the way she took, and beside it every stop she made: what lay there and what she took of it, and each
// fight turn by turn. Under the chart is what became of her. It draws the run as it was written down (story.ts): what the game
// no longer has is still named here, by the name it had.

import type { CSSProperties, ReactNode } from "react";
import { Fragment, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeptOwnProps } from "../../../../packages/shell/src/game.ts";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { ScrollMore } from "../../../../packages/shell/src/ui/ScrollMore.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { ARMS } from "../../content/arms.ts";
import { PARTS } from "../../content/cards.ts";
import { KINDS } from "../../content/foes.ts";
import { PEOPLE } from "../../content/people.ts";
import { SALVAGE } from "../../content/salvage.ts";
import type { StopKind, Way } from "../../rules/types.ts";
import type { Icon as IconId } from "../../look/icons.ts";
import { Icon } from "../../look/icon.tsx";
import { deedOf, handAt } from "../../look/great.ts";
import { EMPTY } from "../../look/holds.ts";
import { shownOf } from "../../look/parts.ts";
import { Organ } from "../card.tsx";
import { faceOf } from "../face.ts";
import type { Painted } from "../hold-hand.ts";
import { reach } from "../berths.ts";
import { Craft } from "../craft.tsx";
import { Face } from "../marks.tsx";
import { Node } from "../node.tsx";
import type { At } from "../orbit.ts";
import { ROOM, daysOn } from "../orbit.ts";
import { Thing } from "../salvaged.tsx";
import { Signed } from "../signed.tsx";
import { stopName } from "../stop.ts";
import { grow, vessel } from "../vessels.ts";
import { CHART, STOPS } from "../words.ts";
import { KEPT_CSS } from "./css.ts";
import { daysBeside } from "./days.ts";
import type { ActTold, CardKey, FightTold, GoodsTold, Got, PartTold, StopTold, Story, TurnTold } from "./story.ts";
import { storyOf } from "./story.ts";
import { KEPT } from "./words.ts";
import { cloth } from "../ink/cloth.ts";

type Size = { readonly w: number; readonly h: number };
const signed = (n: number): string => (n < 0 ? `\u2212${-n}` : n === 0 ? "0" : `+${n}`);
const nameIn = (story: Story, id: string): string => story.names[id]?.name ?? id;
/** Whether this build still has a picture for it. */
const has = (all: object, id: string): boolean => Object.hasOwn(all, id);

// ---------------------------------------------------------------------------
// What stands in a row of a stop.

/** An icon and its number; pointed at, what it is. */
function Num({ icon, n, says, plain = false }: { readonly icon: IconId; readonly n: number; readonly says: string; /** It is how many there are, and not how many came or went. */ readonly plain?: boolean }) {
  return <span {...useTip({ title: says, line: "" })} className="kp-num" role="img" aria-label={says} data-less={!plain && n < 0 || undefined}><Icon id={icon} size={17} />{plain ? n : signed(n)}</span>;
}
/** The picture of a part: in the hand that is painted with it, down to its wrist, as the chart shows what a ship carries; or by itself. */
function Pic({ id, way, high }: { readonly id: string; readonly way: Way | null; readonly high: number }) {
  if (!has(PARTS, id)) return null;
  const held = shownOf(id, faceOf({ id, way }).family);
  return held === null ? <Organ card={{ id, way }} /> : <InHand {...held} high={high} />;
}
/** In ink all of its picture is hand and what is in it, and hangs from above as it does from her in a fight: of two thirds of it, as of the others that have an arm under them, the lance had no points and the suture no hook (a player, 2026-12-28). */
const InHand = ({ hand, src, high }: { readonly hand: Pick<Painted, "w" | "h" | "ink">; readonly src: string; readonly high: number }) => (hand.ink === true ? <img src={src} alt="" draggable={false} data-whole="" style={{ width: (high / hand.h) * hand.w, height: high, rotate: "180deg" }} /> : <img src={src} alt="" draggable={false} style={{ width: (high / HANDFUL / hand.h) * hand.w }} />);
/** An arm of a kind of its own: its hand at what it does. */
function Arm({ story, id, took }: { readonly story: Story; readonly id: string; readonly took?: boolean | undefined }) {
  const phone = useForm() === "phone", name = nameIn(story, id), tip = useTip({ title: name, line: story.names[id]?.line ?? "" });
  return <span {...tip} className="kp-thing" data-took={took} role="img" aria-label={KEPT.of(name, took)}><span className="kp-pic">{has(ARMS, id) && <InHand {...(handAt(deedOf(id)) ?? EMPTY)} high={HIGH[phone ? "phone" : "desk"]} />}</span><b>{name}</b></span>;
}
/** How much of a painted hand is hand and what it holds: the rest is its arm (chart.tsx `Carried`). */
const HANDFUL = 0.66;
/** How high a part's picture is; as in css.ts. */
const HIGH = { desk: 74, phone: 56 } as const;
/** A part, small: its picture and its name under it. `took`: whether she took it, where it was hers to take or leave. */
function Part({ story, of, took, n = 1, price, was }: { readonly story: Story; readonly of: CardKey; readonly took?: boolean | undefined; readonly n?: number; readonly price?: number; readonly was?: CardKey }) {
  const phone = useForm() === "phone", c = story.cards[of], old = was === undefined ? undefined : story.cards[was];
  const tip = useTip({ title: c?.name ?? of, line: c === undefined ? "" : `${c.text}${old === undefined ? "" : ` ${KEPT.was(old.text)}`}` });
  if (c === undefined) return null;
  return (
    <span {...tip} className="kp-thing" data-took={took} role="img" aria-label={KEPT.of(c.name, took)}>
      <span className="kp-pic"><Pic id={c.id} way={c.way} high={HIGH[phone ? "phone" : "desk"]} /></span>
      <b><Signed>{c.name}</Signed>{n > 1 && <i> &times;{n}</i>}</b>
      {price !== undefined && <Price n={price} />}
    </span>
  );
}
const Price = ({ n }: { readonly n: number }) => <small className="kp-price"><Icon id="box" size={14} />{n}</small>;
function Salvaged({ story, id, took }: { readonly story: Story; readonly id: string; readonly took: boolean }) {
  const name = nameIn(story, id), tip = useTip({ title: name, line: story.names[id]?.line ?? "" });
  return <span {...tip} className="kp-thing" data-took={took} role="img" aria-label={KEPT.of(name, took)}><span className="kp-pic">{has(SALVAGE, id) && <Thing id={id} />}</span><b>{name}</b></span>;
}
function Somebody({ story, id, took, price, bare = false }: { readonly story: Story; readonly id: string; readonly took?: boolean | undefined; readonly price?: number; /** The face alone, as on the ending: pointed at, who it is. */ readonly bare?: boolean }) {
  const name = nameIn(story, id), tip = useTip({ title: name, line: story.names[id]?.line ?? "" });
  return <span {...tip} className={bare && has(PEOPLE, id) ? "kp-bare" : "kp-thing"} data-took={took} role="img" aria-label={KEPT.of(name, took)}><span className="kp-pic kp-face">{has(PEOPLE, id) && <Face id={id} size={44} />}</span>{!(bare && has(PEOPLE, id)) && <b>{name}</b>}{price !== undefined && <Price n={price} />}</span>;
}
/** What has no picture of its own here: its name, and what it does where one points. */
function Word({ name, line, took, children }: { readonly name: string; readonly line: string; readonly took?: boolean | undefined; readonly children?: ReactNode }) {
  return <span {...useTip({ title: name, line })} className="kp-word" data-took={took} role="img" aria-label={KEPT.of(name, took)}><b>{name}</b>{children}</span>;
}

const GAINS = [["blood", "gives", "bleeds"], ["containers", "box", "box"], ["lights", "light", "dims"], ["days", "day", "day"]] as const;
/** What came and went with it. */
function Gains({ got, story }: { readonly got: Got; readonly story: Story }): ReactNode {
  const { bloodMax = 0, racks = 0 } = got;
  return (
    <>
      {GAINS.map(([k, more, less]) => { const n = got[k] ?? 0; return n === 0 ? null : <Num key={k} icon={n > 0 ? more : less} n={n} says={KEPT.gains[k](n)} />; })}
      {bloodMax !== 0 && <Word name={KEPT.gains.bloodMax(bloodMax)} line="" />}
      {racks !== 0 && <Word name={KEPT.gains.racks(racks)} line="" />}
      {got.joined?.map((c, i) => <Part key={`j${i}`} story={story} of={c} took />)}
      {got.aboard?.map((id) => <Somebody key={id} story={story} id={id} took />)}
      {got.arms?.map((id) => <Arm key={id} story={story} id={id} took />)}
      {got.better?.map(([was, is], i) => <span key={`b${i}`} className="kp-with"><small>{KEPT.better}</small><Part story={story} of={is} was={was} took /></span>)}
      {got.gone !== undefined && <span className="kp-with"><small>{KEPT.gone}</small>{got.gone.map((c, i) => <Part key={i} story={story} of={c} took={false} />)}</span>}
      {got.off !== undefined && <span className="kp-with"><small>{KEPT.off}</small>{got.off.map((id) => <Somebody key={id} story={story} id={id} took={false} />)}</span>}
    </>
  );
}

function Ship({ story, id, n, cost, w }: { readonly story: Story; readonly id: string; readonly n: number; readonly cost: number; readonly w: number }) {
  const name = nameIn(story, id), tip = useTip({ title: `${name}${n > 1 ? ` \u00d7${n}` : ""}`, line: KEPT.took(cost) });
  return <span {...tip} className="kp-ship" role="img" aria-label={`${name}. ${KEPT.took(cost)}`}>{has(KINDS, id) ? <Craft id={id} w={w} own /> : <b>{name}</b>}{(n > 1 || cost > 0) && <span className="kp-of">{n > 1 && <i>&times;{n}</i>}{cost > 0 && <em><Icon id="bleeds" size={14} />{cost}</em>}</span>}</span>;
}
function Turn({ story, turn, lost }: { readonly story: Story; readonly turn: TurnTold; /** She was lost in it. */ readonly lost: boolean }) {
  const by = turn.by.filter(([, n]) => n > 0).map(([id, n]) => KEPT.by(nameIn(story, id), n));
  const tip = useTip({ title: KEPT.turn(turn.n), line: [KEPT.did(turn.did), KEPT.cost(turn.cost, by, turn.by.reduce((sum, [, n]) => sum + Math.max(0, n), 0), lost)].filter((x) => x !== "").join(" ") });
  return <span {...tip} className="kp-turn" data-kept-turn={turn.n} data-cost={turn.cost > 0 || undefined}><small>{turn.n}</small><b>{turn.cost === 0 ? "\u00b7" : signed(-turn.cost)}</b></span>;
}
function Fight({ story, fight, phone }: { readonly story: Story; readonly fight: FightTold; readonly phone: boolean }) {
  const cost = fight.turns.reduce((n, turn) => n + turn.cost, 0);
  return (
    <div className="kp-fight" data-kept-fight={fight.end ?? ""}>
      <div className="kp-row">
        {fight.ships.map((s) => <Ship key={s.id} story={story} {...s} w={phone ? 58 : 88} />)}
        <span className="kp-took"><Num icon={cost < 0 ? "gives" : "bleeds"} n={-cost} says={KEPT.fight(fight.from, fight.to, fight.turns.length)} />{fight.containers > 0 && <Num icon="box" n={-fight.containers} says={KEPT.thrown(fight.containers)} />}{fight.lights > 0 && <Num icon="dims" n={-fight.lights} says={KEPT.gains.lights(-fight.lights)} />}</span>
      </div>
      <div className="kp-turns" role="group" aria-label={KEPT.turns(fight.turns.length)}>{fight.turns.map((t, i) => <Turn key={t.n} story={story} turn={t} lost={fight.end === "lost" && i === fight.turns.length - 1} />)}</div>
    </div>
  );
}

function Goods({ story, goods, price, took }: { readonly story: Story; readonly goods: GoodsTold; readonly price: number; readonly took: boolean }) {
  if (goods.is === "part") return <Part story={story} of={goods.card} took={took} price={price} />;
  if (goods.is === "person") return <Somebody story={story} id={goods.id} took={took} price={price} />;
  return <Word name={goods.is === "blood" ? KEPT.gains.blood(goods.n) : KEPT.surgery} line="" took={took}><Price n={price} /></Word>;
}
/** A wreck somebody aboard kept for themselves: it lay there and offered nothing. */
function Kept({ story, foe, by, w }: { readonly story: Story; readonly foe: string; readonly by: string; readonly w: number }) {
  const line = KEPT.keeps(nameIn(story, by));
  return <span {...useTip({ title: nameIn(story, foe), line })} className="kp-from" role="img" aria-label={`${nameIn(story, foe)}. ${line}`}>{has(KINDS, foe) ? <Craft id={foe} w={w} own /> : <b>{nameIn(story, foe)}</b>}<small>{KEPT.kept}</small></span>;
}
/** What lay there. */
function Laid({ story, part, phone }: { readonly story: Story; readonly part: PartTold; readonly phone: boolean }): ReactNode {
  switch (part.t) {
    case "fight": return null;
    case "wrecks": return <>{part.wrecks.map(({ foe, parts, did, took }, i) => <span key={i} className="kp-wreck"><span className="kp-from"><Ship story={story} id={foe} n={1} cost={0} w={phone ? 40 : 54} /><small>{did === null || did === "graft" ? "" : KEPT.fate[did]}</small></span>{parts.map((c, j) => <Part key={j} story={story} of={c} took={c === took} />)}</span>)}{part.kept.map(({ foe, by }, i) => <Kept key={`k${i}`} story={story} foe={foe} by={by} w={phone ? 40 : 54} />)}</>;
    case "parts": return part.cards.map((c, i) => <Part key={i} story={story} of={c} took={c === part.took} />);
    case "people": return part.who.map((id) => <Somebody key={id} story={story} id={id} took={id === part.took} />);
    case "arm": return part.arms.map((id) => <Arm key={id} story={story} id={id} took={id === part.took} />);
    case "dock": return part.deals.map((d, i) => <Goods key={i} story={story} {...d} />);
    case "field": return part.things.map((x, i) => (x.card !== null ? <Part key={i} story={story} of={x.card} took={x.took} /> : x.salvage !== null && <Salvaged key={i} story={story} id={x.salvage} took={x.took} />));
    case "signal": return part.choices.map((c, i) => <Word key={i} name={c.name} line={KEPT.choice(c.pays, c.gives)} took={c.took} />);
    case "did": return part.what === "other" ? null : <Word name={KEPT.done[part.what]} line="" took />;
  }
}

/** The fight she was lost in says so at its name: before the city two ships may lie one behind the other. */
const Lost = ({ part }: { readonly part: PartTold | undefined }) => (part?.t === "fight" && part.end === "lost" ? <em className="kp-lost">{KEPT.lost}</em> : null);
const nameOfStop = (story: Story, stop: StopTold): string => {
  const fight = stop.parts.find((p) => p.t === "fight"), signal = stop.parts.find((p) => p.t === "signal");
  return fight?.t === "fight" ? nameIn(story, fight.group) : stop.kind === "signal" && signal?.t === "signal" ? nameIn(story, signal.id) : stopName(stop.kind, stop.act);
};
function Stop({ story, stop, lead, phone, near, onNear }: { readonly story: Story; readonly stop: StopTold; readonly lead: string | null; readonly phone: boolean; readonly near: boolean; readonly onNear: (at: string | null) => void }) {
  const name = nameOfStop(story, stop), first = stop.parts.find((p) => p.t === "fight"), { days: _, ...way } = stop.got, sail = useTip({ title: KEPT.day(stop.day), line: KEPT.sailed(stop.days, stop.lights) });
  return (
    <section className="kp-stop" data-kept-stop={stop.at} data-near={near || undefined} onPointerEnter={() => onNear(stop.at)} onPointerLeave={() => onNear(null)}>
      <span className="kp-mark" style={{ /* clear of what is painted higher than its place: a dock stood in its day */ gap: 6 + Math.max(0, (reach(stop.kind, phone ? 28 : 40)[1] - (phone ? 28 : 40)) / 2) }}><Sign kind={stop.kind} lead={lead} size={phone ? 28 : 40} act={stop.act} /><span {...sail} className="kp-day"><Icon id="day" size={13} />{stop.day}</span></span>
      <div>
        <h3>{name}<Lost part={first} />{(way.blood ?? 0) !== 0 && <Num icon={way.blood! > 0 ? "gives" : "bleeds"} n={way.blood!} says={KEPT.onTheWay(way.blood!)} />}</h3>
        {stop.parts.map((p, i) => <Fragment key={i}>{p.t === "signal" && nameIn(story, p.id) !== name && <h4>{nameIn(story, p.id)}</h4>}{p.t === "fight" && p !== first && <h4>{nameIn(story, p.group)}<Lost part={p} /></h4>}{p.t === "fight" ? <Fight story={story} fight={p} phone={phone} /> : <div className="kp-row" data-part={p.t}><Laid story={story} part={p} phone={phone} /><Gains got={p.got} story={story} /></div>}</Fragment>)}
      </div>
    </section>
  );
}
/** The sign of a stop, as it lies on the chart. */
function Sign({ kind, lead, size, act }: { readonly kind: StopKind; readonly lead: string | null; readonly size: number; readonly act: number }) {
  const tip = useTip({ title: stopName(kind, act), line: "" });
  return <span {...tip} className="kp-sign" role="img" aria-label={STOPS[kind].name}>{kind === "boss" && lead !== null && has(KINDS, lead) ? <Craft own id={lead} w={size * 1.6} /> : <Node kind={kind} size={size} />}</span>;
}

// ---------------------------------------------------------------------------
// The chart.

const nameOfWay = (a: string, b: string): string => (a < b ? `${a} ${b}` : `${b} ${a}`);
/** The chart of an act with the way she took on it: each stop she made by the day she came there. A press on one goes to it in the list. */
function Chart({ act, stops, w, h, phone, lost, near, onNear, onGo }: Size & { readonly act: ActTold; readonly stops: readonly StopTold[]; readonly phone: boolean; /** She was lost at the last of them. */ readonly lost: boolean; readonly near: string | null; readonly onNear: (at: string | null) => void; readonly onGo: (at: string) => void }) {
  const [x0, y0, x1, y1] = phone ? [24, 20, 44, 26] : [38, 34, 66, 44];
  const { spots, ways } = useMemo(() => {
    // It fills its room, whatever part of a chart's height the act takes up.
    const fill = (k: "x" | "y", from: number, to: number): ((s: At) => number) => { const all = act.stops.map((s) => s[k]), least = Math.min(...all), span = Math.max(...all) - least || 1; return (s) => from + ((s[k] - least) / span) * (to - from); };
    const x = fill("x", x0, w - x1), y = fill("y", y0, h - y1), spots = new Map<string, At>(act.stops.map((s) => [s.id, { x: x(s), y: y(s) }]));
    return { spots, ways: grow(spots, act.lanes.map(([a, b, days]) => ({ a, b, days })), ROOM.phone) };
  }, [act, w, h]);
  const sailed = new Set(act.ways.flatMap((way) => way.slice(1).map((b, i) => nameOfWay(way[i]!, b)))), day = new Map(stops.map((s) => [s.at, s.day])), end = stops.at(-1)?.at, thick = phone ? 0.5 : 0.72;
  const gone = (a: string, b: string): boolean => sailed.has(nameOfWay(a, b));
  const sizeOf = (s: ActTold["stops"][number]): number => (s.kind === "boss" ? 46 : 38) * (phone ? 0.62 : 1);
  const days = useMemo(() => daysBeside(act.stops.map((s) => { const size = sizeOf(s), [wide, high] = s.kind === "gate" ? [10, 10] : s.kind === "boss" && s.lead !== null && has(KINDS, s.lead) ? [size * 1.6, size * 0.9] : reach(s.kind, size), came = day.get(s.id); return { id: s.id, ...spots.get(s.id)!, w: wide, h: high, ...(came === undefined ? {} : { day: came }) }; }), ways.flatMap((x) => x.fall.points), { w, h }, phone ? 14 : 16), [act, stops, spots, ways, w, h, phone]);
  return (
    <div className="kp-chart" style={{ width: w, height: h }}>
      <svg width={w} height={h} aria-hidden="true">
        {[...ways].sort((p, q) => Number(gone(p.a, p.b)) - Number(gone(q.a, q.b))).map((x) => {
          const went = gone(x.a, x.b), v = vessel(x.fall.points, went ? "been" : "open", thick), long = Math.max(v.half + 2.6 * thick, 5 * thick);
          return <g key={`${x.a}-${x.b}`} data-went={went}><path d={x.fall.d} className="case" strokeWidth={v.half * 2 + 5 * thick} /><path d={v.body} className="body" />{daysOn(x).map(({ p, across: q }, i) => <path key={i} className="days" d={`M${p.x - q.x * long} ${p.y - q.y * long}L${p.x + q.x * long} ${p.y + q.y * long}`} strokeWidth={2.4 * thick} />)}</g>;
        })}
      </svg>
      {act.stops.map((s) => {
        const at = spots.get(s.id)!, size = sizeOf(s), beside = days.get(s.id), came = day.get(s.id), made = came !== undefined || s.kind === "gate";
        const style: CSSProperties = { left: at.x, top: at.y };
        return came === undefined
          ? <span key={s.id} className="kp-at" data-made={made} style={style}>{s.kind === "gate" ? <i className="kp-gate" /> : <Sign kind={s.kind} lead={s.lead} size={size} act={act.act} />}</span>
          : <button key={s.id} type="button" className="kp-at" data-made data-kept-at={s.id} data-near={near === s.id || undefined} data-lost={lost && s.id === end || undefined} style={style} onPointerEnter={() => onNear(s.id)} onPointerLeave={() => onNear(null)} onClick={() => onGo(s.id)}><Sign kind={s.kind} lead={s.lead} size={size} act={act.act} /><b style={{ left: `calc(50% + ${beside?.dx ?? 0}px)`, top: `calc(50% + ${beside?.dy ?? 0}px)` }}>{came}</b></button>;
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// What became of her.

/** The ships that took the most blood in the whole run, the worst first. */
function worst(story: Story): readonly { readonly id: string; readonly cost: number }[] {
  const all = new Map<string, number>();
  for (const p of story.stops.flatMap((s) => s.parts)) if (p.t === "fight") for (const { id, cost } of p.ships) all.set(id, (all.get(id) ?? 0) + cost);
  return [...all].map(([id, cost]) => ({ id, cost })).filter((x) => x.cost > 0).sort((a, b) => b.cost - a.cost);
}
/** Why she was lost, in the words of the ending. */
function Why({ story: { end } }: { readonly story: Story }) {
  return end.lost.length === 0 ? null : <p className="kp-why" data-region="kept-why">{end.lost.join(" ")}</p>;
}
function Her({ story, phone }: { readonly story: Story; readonly phone: boolean }) {
  const { end } = story, most = worst(story).slice(0, phone ? 4 : 5), arms = [...new Set(end.arms)].filter((id) => id !== "plain" || !has(ARMS, id));
  return (
    <div className="kp-her">
      <Why story={story} />
      {most.length > 0 && <div className="kp-row"><small>{KEPT.worst}</small>{most.map(({ id, cost }) => <Ship key={id} story={story} id={id} n={1} cost={cost} w={phone ? 52 : 70} />)}</div>}
      <div className="kp-row kp-sums"><Num icon="day" n={end.day} says={KEPT.day(end.day)} plain /><Num icon="bleeds" n={end.blood} says={KEPT.blood(end.blood, end.bloodMax)} plain /><Num icon="box" n={end.containers} says={KEPT.boxes(end.containers)} plain /><Num icon="light" n={end.lights} says={KEPT.lights(end.lights)} plain />{arms.length > 0 && <span className="kp-with"><small>{KEPT.arms}</small>{arms.map((id) => <Word key={id} name={nameIn(story, id)} line={story.names[id]?.line ?? ""} />)}</span>}</div>
      {end.people.length > 0 && <div className="kp-row" data-region="kept-people">{end.people.map((id) => <Somebody key={id} story={story} id={id} bare={!phone} />)}</div>}
      <div className="kp-row" data-region="kept-deck">{end.deck.map(({ card, n }) => <Part key={card} story={story} of={card} n={n} />)}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------

export function KeptPage({ story: raw, won, room, phone, note }: KeptOwnProps) {
  const story = useMemo(() => storyOf(raw), [raw]);
  return <div className="kp" data-form={phone ? "phone" : "desk"}><style>{cloth(KEPT_CSS)}</style>{story === null ? <p className="kp-note">{KEPT.other}</p> : <Run story={story} won={won} room={room} phone={phone} note={note} />}</div>;
}
function Run({ story, won, room, phone, note }: Omit<KeptOwnProps, "story"> & { readonly story: Story }) {
  const acts = story.acts.map((a) => a.act), last = acts.at(-1) ?? 1;
  // One that was lost is read from its end, and any other from its beginning.
  const [at, turn] = useState<number | "her">(won ? (acts[0] ?? 1) : last), [near, setNear] = useState<string | null>(null), list = useRef<HTMLDivElement>(null), below = useRef<HTMLDivElement>(null);
  const act = story.acts.find((a) => a.act === at) ?? null, stops = story.stops.filter((s) => s.act === at), lost = !won && at === last && story.end.to !== null;
  useLayoutEffect(() => {
    const el = list.current; if (el === null) return;
    el.scrollTop = lost ? el.scrollHeight : 0;
    if (!lost) return;
    // Its pictures come a little later, and the end is the end once they are there.
    const stays = new ResizeObserver(() => { el.scrollTop = el.scrollHeight; }), over = (): void => stays.disconnect();
    for (const child of el.children) stays.observe(child);
    for (const by of ["wheel", "pointerdown", "keydown"]) addEventListener(by, over, { once: true, passive: true, capture: true });
    return over;
  }, [at, lost]);
  const go = (id: string): void => list.current?.querySelectorAll(`[data-kept-stop="${CSS.escape(id)}"]`)[0]?.scrollIntoView({ block: "start", behavior: "smooth" });
  const tab = (to: number | "her", word: string): ReactNode => <button key={to} type="button" role="tab" aria-selected={at === to} data-control={`kept-${to === "her" ? to : `act-${to}`}`} onClick={() => turn(to)}>{word}</button>;
  const w = Math.round(room.w * (phone ? 0.46 : 0.45)), tabs = <div className="kp-tabs" role="tablist">{acts.map((a) => tab(a, CHART.act[a - 1] ?? String(a)))}{phone && tab("her", KEPT.her)}</div>, high = phone ? room.h - 46 : Math.min(Math.round(w / 2.2), Math.round(room.h * 0.37));
  const her = <div className="kp-below"><div ref={below} className="kp-only" tabIndex={0}><Her story={story} phone={phone} /></div><ScrollMore list={below} name={KEPT.deck} bare /></div>;
  if (at === "her" || act === null) return <div className="kp-all">{tabs}{her}</div>;
  return (
    <>
      <div className="kp-left" style={{ width: w }}>
        {tabs}
        <Chart act={act} stops={stops.filter((s) => s.kind !== "gate")} w={w} h={high} phone={phone} lost={lost} near={near} onNear={setNear} onGo={go} />
        {!phone && her}
      </div>
      <div className="kp-right">
        <div ref={list} className="kp-list" data-region="kept-stops" tabIndex={0}>
          {stops.map((s, i) => <Stop key={i} story={story} stop={s} lead={act.stops.find((x) => x.id === s.at)?.lead ?? null} phone={phone} near={near === s.at} onNear={setNear} />)}
          {phone && lost && <Why story={story} />}
          {note !== null && <p className="kp-note">{note}</p>}
        </div>
        <ScrollMore list={list} name={KEPT.list} bare />
      </div>
    </>
  );
}
