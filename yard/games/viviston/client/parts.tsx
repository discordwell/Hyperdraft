// What every page is made of: her and the water behind it, the bar over it, the line where the player goes on or takes a
// step back, and the things that can be chosen.

import type { CSSProperties, MouseEvent, PointerEvent, ReactNode } from "react";
import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { book, tongue } from "../content/game.ts";
import { PEOPLE } from "../content/people.ts";
import type { Can, Observation, Room } from "../rules/observe.ts";
import { harderAt } from "../rules/siege.ts";
import type { CardOffer, Held } from "../rules/types.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox, Send, ViewProps } from "../../../packages/shell/src/game.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { TipProps } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useOwnUndo, useWayBack } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { crewRow, harderCard, lightsCard, quayOf } from "./bar.ts";
import { Does, Grip, Hide, InWreck, PartCard } from "./card.tsx";
import { Signs } from "./corner.tsx";
import type { Purse, Shape } from "./engine.ts";
import { cardName, nameOf } from "./engine.ts";
import { faceOf, lineOf, linesOf, newIn, waysOf } from "./face.ts";
import type { PartFace } from "./face.ts";
import { gape } from "./fight/gape.ts";
import type { Told } from "./ship.ts";
import { LEAST, lettersOf } from "./fit.ts";
import type { Body, Maybe } from "./her.ts";
import { cardPart, nextRack, personPart, racksOf } from "./her.ts";
import type { Stand } from "./her-layer.tsx";
import { Her, Tendon, placeOf, useSea, useTouch, within } from "./her-layer.tsx";
import type { MarkName } from "./marks.tsx";
import { Box, Face, Figure, Lying, Mark } from "./marks.tsx";
import { useNumbers } from "./move/arrive.tsx";
import type { Rest } from "./mouse.ts";
import { mouseAt, pointsAt } from "./mouse.ts";
import { leaving } from "./move/leave.ts";
import { Picked } from "./picked.tsx";
import type { Will } from "./point.ts";
import { point, putsDown, usePoint, waits } from "./point.ts";
import { boxPaint } from "./racks.ts";
import { Collars, Station } from "./station.tsx";
import { CityPicture } from "../look/city/picture.tsx";
import { Icon } from "../look/icon.tsx";
import { wanted } from "../look/wanted.ts";
import { inked, newBody } from "../look/dress.ts";
import { Forty, slipIn, useSaid } from "./ink/forty.tsx";
import { Water } from "./water.tsx";
import { BAR, FURTHER, PARTS, ROOM, SAID, SHUT, UNDO, WHY, days } from "./words.ts";
import { mayOpen } from "../rules/cubicles.ts";
import { Said } from "./steps/said.tsx";
import { goes as hasSetOut } from "./went.ts";

export type Props = ViewProps<Shape>;
export type PageOf<K extends string> = Extract<Observation["page"], { readonly at: K }>;
export type AskOf<K extends string> = Extract<Observation["page"], { readonly ask: K }>;
export const isPhone = (box: DesignBox): boolean => box.form === "phone";
/** The narrowest desk page: a window narrower than this gets the whole page smaller. */
export const NARROWEST = 1440;
/** The box a page is laid out in. */
export const laidIn = (box: DesignBox): DesignBox => { const k = box.size.w / NARROWEST; return isPhone(box) || k >= 1 ? box : { ...box, size: { w: NARROWEST, h: box.size.h / k }, scale: box.scale * k }; };
/** The bar's height, in the page's own pixels. */
export const barOf = (box: DesignBox): number => (isPhone(box) ? 40 : 54);
/** The stops a pilot makes in an act, the middle of many runs. */
const STOPS = 9;
const farOf = (obs: Observation): number => ("at" in obs.page && obs.page.at === "end" && obs.page.won ? 1 : (obs.act - 1 + Math.min(1, obs.chart.stops.filter((s) => s.been).length / STOPS)) / obs.acts);
export const bodyOf = (obs: Observation): Body => ({ deck: obs.deck, people: obs.people, arms: obs.arms, containers: obs.containers, racks: obs.racks.all, far: farOf(obs), wounds: "at" in obs.page && obs.page.at === "end" ? obs.page.wounds.map(gape) : [] });

/** Where what is chosen from begins, unless a page says otherwise. */
export const restOf = (box: DesignBox): number => (isPhone(box) ? 146 : box.size.h * 0.455);
/** Where she stands as she fights, and on the page that is the fight gone quiet. */
export const fighting = (box: DesignBox): Stand => ({ x: box.size.w * 0.5, y: box.size.h * (isPhone(box) ? 0.54 : 0.57), w: box.size.w * 0.8 });
/** Nothing is written over her: what the page is stands above her, and under her what is chosen from (at `rest`). `room`: all of her fits there, or her body and not her hands (`reaching`). */
export function overhead(box: DesignBox, rest: number, bare: boolean, room: (box: DesignBox, top: number, bottom: number) => Stand = within): Stand {
  const top = barOf(box) + (bare ? 0 : isPhone(box) ? 24 : 64);
  const bottom = rest - (isPhone(box) ? 4 : 12);
  return room(box, top, bottom);
}

// ---------------------------------------------------------------------------
// The page.

const DOCKED: ReadonlySet<string> = new Set(["port", "room", "further", "home"]);
export function Page(props: Props & { readonly at: string; readonly children: ReactNode; readonly stand?: Stand; readonly foot?: ReactNode; /** She has died. */ readonly dead?: boolean; /** The doors over her back, where the page has a say in it: else they are shut in a fight and open everywhere else. */ readonly doors?: Pick<Told, "open" | "swings">; /** Whose light it lies in, where that is not the page's own. */ readonly place?: string; /** Nothing can be taken back here. */ readonly last?: boolean; /** Where the page's own things begin, under her. */ readonly rest?: number; /** No words stand beside her. */ readonly bare?: boolean; readonly preview?: boolean; /** Parts of her out of sight for now. */ readonly hidden?: readonly string[]; /** She is not drawn, or not touched. */ readonly without?: "her" | "touch"; readonly body?: Body; /** What the bar says will change, while nothing is pointed at. */ readonly goes?: Will; /** The page in the new look that this is, for its rules: a rule of the browser's that asks what a page has in it (`:has`) can be reckoned too late. */ readonly made?: string }) {
  const { box, model, send, at, stand, without, rest = restOf(props.box), bare = false } = props;
  const { obs } = model, { over } = useSea();
  // What was pointed at on the page before is not on this one.
  useEffect(() => (over ? undefined : () => point.leave()), [at, model.shell.revision]);
  useTouch(!model.shell.busy && (without === undefined || (at === "fight" && "pieces")));
  if (obs === null) return null;
  const view = stand ?? overhead(box, rest, bare);
  // What is asked at a dock is asked in the dock.
  const docked = DOCKED.has(at) && obs.chart.stops.find((s) => s.id === obs.chart.at)?.kind === "port";
  return (
    <div ref={over ? undefined : leaving} className="hf" data-form={box.form ?? "desk"} data-page={at} data-act={obs.act} data-made={props.made} style={{ width: box.size.w, height: box.size.h, "--bar": `${barOf(box)}px`, "--rest": `${rest}px` } as CSSProperties}>
      <Water place={docked ? "port" : (props.place ?? at)} act={obs.act} />
      {docked && !wanted && <><Station box={box} stand={view} /><Collars stand={view} /></>}
      <Her {...(props.body ?? bodyOf(obs))} size={box} view={view} {...(props.doors ?? { open: at !== (newBody ? /* shut she is on her way */ "chart" : "fight") })} away={without === "her"} {...(props.dead === undefined ? {} : { dead: props.dead })} {...(props.hidden === undefined ? {} : { hidden: props.hidden })} {...(props.preview === undefined ? {} : { preview: props.preview })} />
      <Tendon box={box} />
      <Bar {...props} obs={obs} />
      <InWreck.Provider value={at === "wrecks" || at === "graveyard" || at === "signal"}><main className="hf-main">{props.children}</main><Peeked box={box} /></InWreck.Provider>
      {model.local.behind > 0 && at !== "end" && at !== "chart" && <p className="hf-says">{SAID.behind(model.local.behind)}</p>}
      {offersBetter(obs.page) && <p className="hf-says hf-ages">{PARTS.ages}</p>}
      {props.last !== true && !over && <Undo />}
      <footer className="hf-foot">{props.foot}</footer>
      <OnHer box={box} obs={obs} send={send} />
      {!isPhone(box) && !["chart", "signal", "home", "room"].includes(at) && <Ways box={box} foot={props.foot !== undefined} low={wanted && at === "wrecks"} />}
    </div>
  );
}

/** Whether a part is offered here that is better already. */
function offersBetter(page: Observation["page"]): boolean {
  const cards = "ask" in page ? (page.ask === "parts" ? page.cards : page.ask === "wrecks" ? page.wrecks.flatMap((w) => (w.fate === null ? w.parts : [])) : [])
    : page.at === "port" ? page.deals.flatMap((d) => (d.goods.kind === "part" && !d.done ? [d.goods.card] : [])) : page.at === "graveyard" ? page.things.flatMap((t) => (t.card === null ? [] : [t.card])) : [];
  return cards.some((c) => c.level === 1);
}
/** The whole card of a part that is drawn small, or of a part or a person that is only named, beside it. */
export function Peeked({ box }: { readonly box: DesignBox }) {
  const { peek } = usePoint();
  if (peek === null || !peek.el.isConnected) return null;
  const phone = isPhone(box);
  const w = phone ? 150 : 250;
  const h = w * 1.42;
  const r = peek.el.getBoundingClientRect();
  const [x0, x1, y0] = [(r.left - box.offset.x) / box.scale, (r.right - box.offset.x) / box.scale, (r.top - box.offset.y) / box.scale];
  const left = x1 + 10 + w < box.size.w ? x1 + 10 : x0 - w - 10;
  const at = { left, top: Math.max(barOf(box) + 4, Math.min(box.size.h - h - (phone ? 8 : 84), y0 - h * 0.35)) };
  if (peek.card !== null) return <div className="hf-onher" style={at}><PartCard card={peek.card} w={w} phone={phone} /></div>;
  return peek.who === undefined ? null : <Note id={peek.who} w={w} at={at} />;
}
/** Somebody, or an arm, in a few lines beside the pointer. */
const Note = ({ id, w, at }: { readonly id: string; readonly w: number; readonly at: CSSProperties }) => <div className="hf-onher hf-note hf-paper" style={at}>{id in PEOPLE && <Figure id={id} w={w - 14} h={w * 0.9} />}<b>{nameOf(id)}</b><Lines id={id} /></div>;
/** A part drawn small that is only to be read. */
export function Tile({ card, send, children }: { readonly card: CardOffer; readonly send: Send<Shape>; readonly children: ReactNode }) {
  const el = useRef<HTMLSpanElement>(null);
  const show = (): void => { if (el.current !== null) point.at({ will: point.get().will, card, peek: { card, el: el.current } }); };
  return <span ref={el} className="hf-tile-at" data-solid="" onPointerEnter={show} onPointerLeave={(e) => { if (e.pointerType !== "touch") point.leave(); }} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); send({ kind: "local", msg: { m: "pair", pair: card } }); }}>{children}</span>;
}

/** The card of the part of her that is pointed at. */
export function OnHer({ box, obs, send }: { readonly box: DesignBox; readonly obs: Observation; readonly send: Send<Shape> }) {
  const { on } = usePoint();
  const card = on === null ? undefined : obs.deck.find((c) => cardPart(c.uid) === on.part);
  // A right click on her opens both ways of that part.
  useEffect(() => {
    if (card === undefined) return;
    const turn = (e: globalThis.MouseEvent): void => { e.preventDefault(); send({ kind: "local", msg: { m: "pair", pair: card } }); };
    addEventListener("contextmenu", turn);
    return () => removeEventListener("contextmenu", turn);
  }, [card]);
  if (on === null) return null;
  const w = isPhone(box) ? 150 : 200;
  const x = (on.x - box.offset.x) / box.scale;
  const y = (on.y - box.offset.y) / box.scale;
  const left = x + 26 + w > box.size.w ? x - w - 26 : x + 26;
  const person = obs.people.find((p) => personPart(p.id) === on.part);
  const arm = on.part.startsWith("arm:") ? obs.arms[Number(on.part.slice(4))] : undefined;
  const at = { left, top: Math.max(barOf(box) + 6, Math.min(box.size.h - w * 1.45, y - w * 0.5)) };
  if (card !== undefined) return <div className="hf-onher" style={at}><PartCard card={card} w={w} /></div>;
  if (on.part.startsWith("shut:")) return <div className="hf-onher hf-note hf-paper" style={at}>{SHUT[mayOpen(Number(on.part.slice(5))) ? "opens" : "stays"]}</div>;
  const who = person?.id ?? arm;
  return who === undefined ? null : <Note id={who} w={w} at={at} />;
}

export const Head = ({ children, under: line }: { readonly children: ReactNode; readonly under?: ReactNode }) => <div className="hf-head"><h1>{children}</h1>{line !== undefined && line !== null && <p>{line}</p>}</div>;

export function Undo() {
  const store = useStore();
  const { undoDepth: depth, aheadDepth = 0, way } = useSnap().shell;
  // Gone back to where the way begins there is still the way forward again.
  const on = depth > 0 || aheadDepth > 0;
  // That there is nothing to undo, and why, is said when one points at it; the button itself is dull then (asked for so, 2026-12-23).
  // What one press takes back (asked for so, 2026-12-24), for it can go back over a page or a fight.
  const last = store.undoName();
  const tip = useTip({ ...UNDO.can, line: depth === 0 ? `${UNDO[store.nothingToUndo()]}.` : last === null || last === "" ? UNDO.can.line : UNDO.names(last), key: "Ctrl+Z", ...(on ? { opens: UNDO.hold } : {}) });
  useOwnUndo();
  // Held, right-clicked or pressed on its small arrow it opens the way back, a short press takes back one step (asked for so, 2026-12-24).
  const { opened, open, ...hold } = useWayBack(on);
  const both = on ? { ...hold, onPointerLeave: (e: PointerEvent<HTMLButtonElement>) => { hold.onPointerLeave?.(e); tip.onPointerLeave(e); }, onPointerMove: (e: PointerEvent<HTMLButtonElement>) => { hold.onPointerMove?.(e); if (e.pointerType === "mouse") tip.onPointerMove(e); } } : {};
  const press = (e: MouseEvent<HTMLButtonElement>): void => {
    if (opened()) return;
    // Eat a container was tapped once, which only shows what it costs; Undo then went back into the signal before it, and the part left there was lost (found by a player on a phone, 2026-12-26).
    if (putsDown()) return;
    point.leave();
    if (depth === 0 || (e.target as Element).closest("[data-way-arrow]") !== null) open(e.currentTarget); else store.send({ kind: "undo" });
  };
  return (
    <button type="button" className="hf-undo" {...tip} {...both} data-control="undo" disabled={!on} aria-haspopup={on ? "menu" : undefined} aria-expanded={on ? way === true : undefined} onClick={press}>
      <Mark name="undo" size={18} /><b>{UNDO.word}</b>
      {on && <i data-way-arrow=""><svg width={11} height={8} viewBox="0 0 11 8" aria-hidden="true"><path d="M0 0H11L5.5 8Z" fill="currentColor" /></svg></i>}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Things to choose.

type Over = { readonly maybe?: Maybe | undefined; readonly will?: Will | undefined; readonly lit?: string | undefined };

/** Of these cards of hers, the one whose place on her is nearest to this thing on the page. */
function nearest(uids: readonly string[], el: HTMLElement): string | null {
  const { left, width } = el.getBoundingClientRect();
  const far = (uid: string): number => { const at = placeOf(cardPart(uid)); return at === null ? Infinity : Math.abs(at.x - left - width / 2); };
  return uids.reduce<string | null>((best, uid) => (best === null || far(uid) < far(best) ? uid : best), null);
}

/** Whether this is what is pointed at. */
const usePointed = (el: RefObject<HTMLElement | null>): boolean => { const here = (): boolean => { const at = point.get().el; return at !== null && at === el.current; }; return useSyncExternalStore(point.subscribe, here, here); };

/**
 * One thing to choose, which says all of itself on its face and so has no tooltip: pointing at it shows it on her and
 * shows what it leaves on the bar, a press takes it, a right click on a part shows both ways it can grow. A finger points
 * with its first tap and takes with its second; so does a mouse under which the page has changed: no press takes what is not shown yet.
 */
export function Choice(props: Over & { readonly k: string; readonly className?: string; readonly control?: string; readonly children: ReactNode; readonly can?: Can; readonly card?: CardOffer; readonly send?: Send<Shape>; readonly moveOn?: string; readonly style?: CSSProperties; /** It is drawn small: its whole card shows beside it. */ readonly peek?: boolean; /** Somebody it names, who is told of beside it. */ readonly who?: string | undefined; /** The reason is said by the page already. */ readonly quiet?: boolean; /** It is pointed at too when it cannot be had, by a finger with a tap: it says what it is only then, or comes forward to be read (asked for so, 2026-12-24). */ readonly says?: boolean; /** What she has too few of to do it, where the reason alone does not say. */ readonly short?: string | undefined; /** Pointing at it picks it, and its name is the button then (`picked.tsx`): not before the first press where Undo cannot bring back what it does. */ readonly picks?: boolean; /** What is told of it beside the pointer. */ readonly tip?: TipProps; /** It stands for all of these cards of hers: the one nearest to it is shown. */ readonly alike?: readonly string[] }) {
  const { can, card, who, send } = props;
  const el = useRef<HTMLSpanElement>(null);
  const peek = (props.peek === true && card !== undefined) || who !== undefined;
  // What cannot be had promises nothing: it only shows what it is.
  const over: Over = can?.open === false ? {} : props, picked = usePointed(el) && can?.open !== false && props.picks !== false;
  const { will } = over;
  const rest = useRef<{ at: Rest; readonly k: string } | null>(null); if (rest.current?.k !== props.k) rest.current = { at: mouseAt(), k: props.k };
  /** Of what came under a mouse that lay still nothing is picked before that points at it: the first press does that, and the next one takes it. */
  const meant = (e: PointerEvent): boolean => { const is = pointsAt(rest.current!.at, e); if (is) rest.current!.at = null; return is; };
  const shows = peek || over.maybe !== undefined || will !== undefined || props.lit !== undefined || props.says === true;
  const enter = (): void => {
    const near = props.alike === undefined || el.current === null ? null : nearest(props.alike, el.current);
    const lit = near !== null && props.lit !== undefined ? cardPart(near) : props.lit;
    const maybe = near !== null && over.maybe?.is === "home" ? { ...over.maybe, uid: near } : over.maybe;
    if (shows) point.at({ maybe: maybe ?? null, will: will ?? null, lit: lit ?? null, el: el.current, card: card ?? null, peek: peek && el.current !== null ? { card: card ?? null, ...(who === undefined ? {} : { who }), el: el.current } : null });
  };
  const why = can !== undefined && !can.open && can.why !== null ? WHY[can.why] : undefined;
  return (
    <span
      ref={el} className="hf-choice" data-solid="" data-can={can?.open !== false} data-why={can?.open === false ? (can.why ?? undefined) : undefined} data-short={props.short} style={props.style}
      onPointerEnter={(e: PointerEvent) => { if (e.pointerType !== "touch" && meant(e)) enter(); }}
      /* The browser does not say that a page came under a mouse that stood still. */
      onPointerMove={(e: PointerEvent) => { if (e.pointerType !== "touch" && e.buttons === 0 && shows && point.get().el !== el.current && meant(e)) enter(); }}
      onPointerLeave={(e: PointerEvent) => { if (e.pointerType !== "touch") point.leave(el.current); }}
      /* A button that is off hears no click. */
      onPointerUp={(e: PointerEvent) => { if (e.pointerType === "touch" && can?.open === false && shows) enter(); }}
      onFocus={(e) => { if ((e.target as Element).matches(":focus-visible")) enter(); }}
      onClickCapture={(e: MouseEvent) => { if (e.detail > 0 && shows && point.get().el !== el.current) { e.stopPropagation(); e.preventDefault(); enter(); const on = el.current; waits(() => point.leave(on), () => on !== null && on.isConnected && point.get().el === on); } }}
      onContextMenu={(e: MouseEvent) => { if (card !== undefined && send !== undefined) { e.preventDefault(); e.stopPropagation(); send({ kind: "local", msg: { m: "pair", pair: card } }); } }}
    >
      <ActionButton actionKey={props.k} className={props.className ?? "hf-plain"} control={props.control} moveOn={props.moveOn} reason={why} tip={props.tip ?? null}><Picked.Provider value={picked}>{props.children}</Picked.Provider></ActionButton>
      {why !== undefined && props.quiet !== true && <small className="hf-why">{why}</small>}
    </span>
  );
}

/** The one press that moves the game on. */
export const Go = (props: { readonly k: string; readonly children: ReactNode; readonly quiet?: boolean; readonly will?: Will | undefined }) => (
  <Choice k={props.k} className={props.quiet === true ? "hf-plain" : "hf-go"} control="go-on" moveOn="on" will={props.will}>{props.children}<Mark name="go" size={18} /></Choice>
);

/** What somebody gives her, and under it what they ask for it. */
export function Lines({ id }: { readonly id: string }) {
  const { gives, asks } = linesOf(id);
  return <span className="hf-lines"><span><Said text={gives} /></span>{asks !== null && <span data-asks="true"><Said text={asks} /></span>}</span>;
}

/**
 * What a part that joins does to her racks, said before the press: it takes a free one, or the player will be asked what
 * goes overboard for it.
 */
export function Exchange({ obs, room }: { readonly obs: Observation; readonly room: Room }): ReactNode {
  if (room.why !== null) return WHY[room.why];
  return room.overboard ? <span className="hf-swap" data-overboard="true"><Box i={0} size={17} />{ROOM.overboard}</span> : <span className="hf-swap">{ROOM.takes(obs.racks.free)}</span>;
}

/** A strip is as wide as its words need, so that both still lie under their part (asked for so by the lead, 2026-12-23). */
export const WAY = { w: [430, 470, 500, 540, 580], h: 112, gap: 14 } as const;
/** Where the words begin on a strip, and in what letters they stand there. */
const beginsAt = (places: number): number => (places > 1 ? 62 + 17 * places : 62);
const wayLetters = (face: PartFace, w: number): number => lettersOf(face, w - beginsAt(face.places) - 24, WAY.h - 42);
/**
 * Both ways the part pointed at can go further, side by side below that very part: at the two ends of the foot they lay
 * under the parts next to it and read as theirs (2026-12-23). What the page's foot holds stands to the right of them.
 */
function Ways({ box, foot, low }: { readonly box: DesignBox; readonly foot: boolean; /** All of it is under her belly, where there is little room: broad and in few lines (asked for so, 2026-12-23). */ readonly low: boolean }) {
  const { card, el } = usePoint();
  if (card === null || card.level > 0) return null;
  const ways = waysOf(card.id), from = low ? 176 : 226, room = Math.floor((box.size.w - from - (foot ? 254 : 34) - WAY.gap) / 2);
  const w = low ? Math.min(room, 640) : Math.min(room, WAY.w.find((w) => ways.every((c) => wayLetters(newIn(faceOf(c)), w) >= LEAST)) ?? 580), both = 2 * w + WAY.gap;
  const most = box.size.w - both - (foot ? 254 : 34);
  const r = el?.getBoundingClientRect();
  const at = r === undefined ? most : Math.max(from, Math.min(most, ((r.left + r.right) / 2 - box.offset.x) / box.scale - both / 2));
  return <>{ways.map((c, i) => <Further key={c.way} card={c} w={w} left={at + i * (w + WAY.gap)} says={FURTHER.can[i === 0 ? 0 : 1]} low={low} />)}</>;
}
function Further({ card, w, left: at, says, low }: { readonly card: CardOffer; readonly w: number; readonly left: number; readonly says: string; readonly low: boolean }) {
  /* what it does now stands over it already: three long texts at once were read by nobody (2026-12-26) */ const face = newIn(faceOf(card));
  const { h } = WAY, left = beginsAt(face.places);
  const size = wayLetters(face, w) || 13, family = card.way === "metal" ? "taken" : "grown";
  return (
    <span className="hf-card hf-further" {...(low ? { "data-low": "" } : {})} data-family={family} style={{ left: at, width: w, ...(low ? { fontSize: /* no more than three lines have room there */ says.length + (face.way ?? "").length + face.text.length > 180 ? 15 : 16 } : { height: h, fontSize: size }) }}>
      <Hide family={family} id={`${card.id}${says}`} w={w} h={h} />
      <Grip face={face} size={34} />
      <span className="hf-words" style={low ? { marginLeft: left } : { left }}><b><small>{says}</small> {face.way}</b><span><Does face={face} /></span></span>
    </span>
  );
}

export function Person({ id, size, children, words = true }: { readonly id: string; readonly size: number; readonly children?: ReactNode; readonly words?: boolean }) {
  return <span className="hf-person"><Face id={id} size={size} /><span><b>{nameOf(id)}</b>{words && <Lines id={id} />}{children}</span></span>;
}

// ---------------------------------------------------------------------------
// The bar.

/** A number, and what it becomes. */
function Turns({ now, then, up = "good" }: { readonly now: number; readonly then: number | undefined; readonly up?: "good" | "bad" }) {
  const turns = then !== undefined && then !== now;
  return <b className="hf-turns" data-turns={turns ? (then > now === (up === "good") ? "good" : "bad") : undefined}>{now}{turns && <><i>→</i><u>{then}</u></>}</b>;
}

function Blood({ purse, will }: { readonly purse: Purse; readonly will: Will | null }) {
  const tip = useTip(BAR.blood);
  const then = will?.blood;
  const share = (n: number): string => `${(100 * Math.max(0, Math.min(1, n / purse.bloodMax))).toFixed(1)}%`;
  return (
    <span className="hf-blood" {...tip} data-value-of="blood" data-both={(then ?? purse.blood) !== purse.blood && (will?.bloodMax ?? purse.bloodMax) !== purse.bloodMax} data-low={purse.blood < purse.bloodMax * 0.3}>
      <Mark name="blood" size={20} /><Turns now={purse.blood} then={then} /><small>/{will?.bloodMax === undefined || will.bloodMax === purse.bloodMax ? purse.bloodMax : <Turns now={purse.bloodMax} then={will.bloodMax} />}</small>
      <i className="hf-vessel"><i style={{ width: share(Math.min(purse.blood, then ?? purse.blood)) }} />{then !== undefined && then !== purse.blood && <i data-to={then > purse.blood ? "good" : "bad"} style={{ left: share(Math.min(purse.blood, then)), width: `calc(${share(Math.abs(then - purse.blood))})` }} />}</i>
    </span>
  );
}

/** `has`: her containers, those in her hands too, which take no rack. */
/** How wide each of the signs in the corner is. */
const SIGN = 44;
function Racks({ obs, has, paints, will, small, quay }: { readonly obs: Observation; readonly has: number; /** In a fight: the colours of those she still has. */ readonly paints: readonly (string | null)[] | undefined; readonly will: Will | null; readonly small: boolean; readonly quay: ReturnType<typeof quayOf> }) {
  const tip = useTip(BAR.racks(book.numbers.relights));
  const body = { ...bodyOf(obs), containers: has };
  const racks = racksOf(body), hers = racks.flatMap((r, i) => (r.holds === "container" ? [i] : [])), paintOf = (i: number): string | undefined => (paints?.length === has ? (paints[hers.indexOf(i)] ?? undefined) : undefined);
  const { maybe } = usePoint();
  const next = maybe?.is === "card" || will?.rack === "take" ? nextRack(body) : null;
  const freed = maybe?.is === "home" ? racks.findIndex((r) => r.holds === "part" && r.card.uid === maybe.uid) : -1;
  // Containers that would come or go, at the end of their row.
  const to = will?.containers ?? has;
  // Racks that would come, after the last; those that would go are free ones, as far as there are any.
  const all = will?.racks ?? racks.length;
  const lost = new Set(racks.flatMap((r, i) => (r.holds === "nothing" ? [i] : [])).slice(0, Math.max(0, racks.length - all)));
  const cells: readonly { readonly r: (typeof racks)[number] | null; readonly i: number; readonly change: string | undefined }[] = [
    ...racks.flatMap((r, i) => (r.holds === "part" && i !== freed && i !== will?.goes ? [] : [{ r, i, change: lost.has(i) ? "lost" : next === i ? "take" : i === will?.goes ? "overboard" : i === freed ? "free" : r.holds === "container" && will?.goes === undefined && i >= to ? "goes" : r.holds === "nothing" && i >= has && i < to ? "comes" : undefined }])),
    ...Array.from({ length: Math.max(0, all - racks.length) }, (_, i) => ({ r: null, i: racks.length + i, change: "more" })),
  ];
  // The lower one of two is there first.
  const place = (n: number): CSSProperties => ({ width: quay.wide, height: quay.high, gridColumn: (n >> 1) + 1, gridRow: n % 2 === 0 ? 2 : 1 }), spare = Math.max(0, quay.columns - Math.ceil(cells.length / 2));
  return (
    <span className="hf-racks" {...tip} data-value-of="racks">
      <span className="hf-quay">
        {/* A cubicle that a part has is on her, with the part in it, and no box in this row: "it fills with dark and pink boxes", and nobody read them (asked for so, 2026-12-24). What stands here is what she carries and what still has room. */}
        {cells.map(({ r, i, change }, n) => (
          <i key={i} className="hf-rack" data-holds={r?.holds ?? "nothing"} data-change={change} style={place(n)} onPointerEnter={r?.holds === "part" ? () => point.at({ lit: cardPart(r.card.uid) }) : undefined} onPointerLeave={r?.holds === "part" ? () => point.leave() : undefined}>
            {r?.holds === "container" || change === "comes" ? <Lying paint={paintOf(i) ?? boxPaint(i, racks.length)} w={quay.wide} h={quay.high} /> : r?.holds === "part" || change === "take" ? <i className="hf-bud" data-family={r?.holds === "part" ? tongue.card(r.card.id, null).family : "grown"} /> : null}
          </i>
        ))}
      </span>
      <Turns now={has} then={will?.containers} />
      {/* The room of those that parts have, behind the number: the day and the city beside it stay where they are, however many she has. */}
      {spare > 0 && <i className="hf-rack" data-holds="part" style={{ visibility: "hidden", width: Math.max(0, spare * (quay.wide + (small ? 1 : 3)) - /* of all that is in the bar nobody misses this: the sound's sign has it, and the faces keep theirs (2026-12-27) */ SIGN) }} />}
    </span>
  );
}

/** How many lights of the city are left, and beside it the city with just those lit. */
function Lights({ purse, obs, will, small, shown }: { readonly purse: Purse; readonly obs: Observation; readonly will: Will | null; readonly small: boolean; readonly shown: number }) {
  const to = will?.lights ?? purse.lights;
  const [now, then] = [harderAt(purse.lights), harderAt(to)];
  const said = useSaid(), battle = "at" in obs.page && obs.page.at === "fight" && (obs.page.fight as { readonly battle?: unknown }).battle !== undefined, card = lightsCard(purse.lights);
  const tip = useTip(battle && said !== null ? { ...card, line: said.line, math: "" } : card), why = useTip(harderCard(now > 0 ? purse.lights : to));
  return (
    <span className="hf-lights" {...tip} data-value-of="lights">
      {/* Asked for so by the owner, 2026-12-24: here stands the picture of the city itself, small, with its number, and no row of lights: each light has a place of its own in it. */}
      {battle ? <Forty now={purse.lights} then={said?.left ?? to} /> : <><CityPicture w={small ? (obs.out.length > 0 ? 42 : 58) : 84} shown={shown} of={obs.lightsMax} drawn={obs.city} lit={purse.lights} to={to} />
      <Turns now={purse.lights} then={will?.lights} />{/* what she carries is lights as well: it grows and shrinks with her containers, and stands by the city from the first map on (2026-12-27) */ purse.containers > 0 && <span className="hf-brings">+{purse.containers * book.numbers.relights}</span>}</>}
      {(now > 0 || then > 0) && <span className="hf-harder" {...why} data-turns={then > now}>{/* a ship's first blow of a turn, of either kind */}<Icon id="edge" size={small ? 15 : 20} /><Icon id="block" size={small ? 15 : 20} /><b>+{then}</b></span>}
      {battle && <span id="hf-slip" ref={slipIn} onPointerOver={(e) => e.stopPropagation()} />}
    </span>
  );
}

/** The day it is: how many went by since the way in, and what one more would make it. */
function Day({ now, then, dark, small }: { readonly now: number; readonly then: number | undefined; /** No light of the city is left. */ readonly dark: boolean; readonly small: boolean }) {
  return <span className="hf-day" {...useTip(BAR.day(now, dark))} data-value-of="day"><Icon id="day" size={small ? 14 : 19} /><Turns now={now} then={then} up="bad" /></span>;
}

/** Her hands that are away: for how many days still, and how many it would be after what is pointed at, but on a phone, where the bar ran into itself (found by a player, 2026-12-28). In a fight the day stands, and so do they. */
function Away({ out, day, then, small }: { readonly out: Observation["out"]; readonly day: number; readonly then: number | undefined; readonly small: boolean }) {
  const all = [...out].sort((a, b) => a.back - b.back), left = (at: number): number => Math.max(0, (all[0]?.back ?? at) - at);
  const tip = useTip({ title: all.map(({ card, back, brings }) => BAR.away(cardName(card), back, brings)).map((w) => w.title).join(". "), line: all.map(({ card, back, brings }) => BAR.away(cardName(card), back, brings).line).join(" ") });
  return all.length === 0 ? null : <span className="hf-day hf-away" {...tip} data-value-of="away"><Icon id="away" size={small ? 15 : 21} />{all.length > 1 && <small>{all.length}×</small>}<Turns now={left(day)} then={then === undefined || small ? undefined : left(then)} up="bad" /></span>;
}

const PersonMark = ({ held, size, step }: { readonly held: Held; readonly size: number; /** From one face to the next: they lie over each other before they cover anything. */ readonly step: number }) => {
  const tip = useTip({ title: nameOf(held.id), line: lineOf(held.id) });
  const count = Object.values(held.counts)[0];
  return <span className="hf-aboard" data-who={held.id} {...tip} style={{ marginLeft: step - size }} onPointerEnter={(e) => { point.at({ lit: personPart(held.id) }); tip.onPointerEnter?.(e); }} onPointerLeave={(e) => { point.leave(); tip.onPointerLeave?.(e); }}><Face id={held.id} size={size} />{count !== undefined && count > 0 && <b>{count}</b>}</span>;
};

export function Opener(props: { readonly words: { readonly title: string; readonly line: string }; readonly mark: MarkName; readonly control: string; readonly onClick: () => void; readonly hint?: string; readonly on?: boolean }) {
  const tip = useTip({ ...props.words, key: props.hint });
  return <UiButton tip={tip} label={props.words.title} control={props.control} selected={props.on === true} attrs={{ className: "hf-open" }} onClick={props.onClick}><Mark name={props.mark} size={20} /></UiButton>;
}

/** Everybody aboard, as far as there is room; who has none is told by the "+3". */
function Crew({ people, phone, spare, steady }: { readonly people: readonly Held[]; readonly phone: boolean; /** So much wider the numbers beside them get while something is pointed at. */ readonly spare: number; /** Nothing beside them is wider than it will stay. */ readonly steady: boolean }) {
  const at = useRef<HTMLSpanElement>(null);
  const [room, setRoom] = useState(-1);
  const now = useRef(steady);
  now.current = steady;
  useLayoutEffect(() => {
    const el = at.current;
    if (el === null) return;
    // What a press would do makes the numbers wider for a moment: the faces stay where they are, and leave room for it.
    const measure = (): void => setRoom((was) => (!phone && now.current ? Math.max(0, el.clientWidth - spare) : phone || was < 0 ? el.clientWidth : was));
    measure();
    const eye = new ResizeObserver(measure);
    eye.observe(el);
    return () => eye.disconnect();
  }, [phone, spare, people.length]);
  const { shown, size, step, more } = crewRow(people.length, room, phone ? 26 : 36);
  // What a few of them do has room under their names; of many, the names have.
  const rest = people.slice(shown), few = rest.length <= (phone ? 2 : 4);
  const tip = useTip({ title: BAR.more(more), line: "", extra: { key: rest.map((p) => p.id).join(" "), node: <span className="hf-rest" data-few={few}>{rest.map((p) => <span key={p.id}><Face id={p.id} size={34} /><b>{nameOf(p.id)}</b>{few && <i>{lineOf(p.id)}</i>}</span>)}</span>, wide: 460 } });
  return (
    <span ref={at} className="hf-crew">
      {people.slice(0, shown).map((p, i) => <PersonMark key={p.id} held={p} size={size} step={i === 0 ? size : step} />)}
      {more > 0 && <span className="hf-aboard hf-more" {...tip} style={{ width: size, height: size, marginLeft: shown === 0 ? 0 : step - size }}>+{more}</span>}
    </span>
  );
}
function Bar({ box, model, send, obs, goes, last = false }: Props & { readonly obs: Observation; readonly goes?: Will; /** The run is over: nothing of a fight or a day is counted here any more. */ readonly last?: boolean }) {
  const pointed = usePoint().will;
  const will = pointed ?? goes ?? null;
  const phone = isPhone(box);
  const purse = useNumbers(obs, model.purse);
  // She has set out: what the first map says of itself is said no more.
  useEffect(() => { if (obs.day > 1) hasSetOut(); }, [obs.day > 1]);
  // Where there is room, a number has the place of what it becomes beside it, and nothing after it moves. The lights stand last: they alone grow by a mark.
  const tight = !phone && box.size.w < 1600;
  return (
    <header className="hf-bar" data-region="run-bar" data-last={last} data-tight={tight} data-wide={!phone && !tight} data-costs={(phone && will !== null && Object.keys(will).length > 0) || undefined} style={{ height: barOf(box) }}>
      {!last && <><Blood purse={purse} will={will} />
      <Racks obs={obs} has={purse.containers} paints={/* After the fight her bays have the colours of their cubicles, and the bar still had the fight's: the orange one was gone here and stood there (a player, 2026-12-28). */ "at" in obs.page && obs.page.at === "fight" ? purse.paints : undefined} will={will} small={phone} quay={quayOf(obs.racks.all, phone, box.size.w, "at" in obs.page && obs.page.at === "fight" && (obs.page.fight as { readonly battle?: unknown }).battle !== undefined)} />
      <Day now={purse.day} then={will?.day} dark={purse.lights <= 0} small={phone} />
      <Away out={obs.out} day={purse.day} then={will?.day} small={phone} />
      <Lights purse={purse} obs={obs} will={will} small={phone} shown={box.scale} />
      <Crew people={obs.people} phone={phone} spare={(tight ? 96 : 50) + (harderAt(purse.lights) > 0 ? 0 : 74)} steady={will === null || Object.keys(will).length === 0} /></>}
      {/* The place of the signs in the corner, which lie over every page of the run but the last (`corner.tsx`). */}
      {last ? <Signs phone={phone} model={model} send={send} /> : <i className="hf-signs" data-form={phone ? "phone" : "desk"} aria-hidden="true" />}
    </header>
  );
}
export const daysWill = (obs: Observation, n: number, after: { readonly lights: number; readonly blood: number }): Will => ({ day: obs.day + n, lights: after.lights, ...(after.blood !== obs.blood ? { blood: after.blood } : {}) });
export { days };
