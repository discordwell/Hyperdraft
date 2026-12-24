// The page of an event that is dug (2026-12-22; mechanics/course/digsite.ts), on the desk and on a phone: the rock cut
// open, each block she reaches a button that breaks it, and beside it the act's noise and the way out.
//
// A press on a block is one swing, so the page has no sentence that says how it works: before the first swing one block by
// her stands out, the pick on it. One that costs her health is lifted out by a press, and its price is the button that breaks
// it; so is the way up where what woke bites. What a swing gives, and whether a sleeper hears it, stands on the block; the rest is its
// tooltip.

import type { CSSProperties, MouseEvent, ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTaken } from "../../../packages/shell/src/ui/CardList.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { look } from "./art.tsx";
import type { Find } from "../content/digs.ts";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { DigBlock, DigSleeper, DigView, EventPage, Gave } from "./event.ts";
import { type Swung, swungNow } from "./dig-times.ts";
import { gaveWords } from "./gave.tsx";
import { placeOfAct } from "./grid.tsx";
import { Drawing } from "./course.tsx";
import { LIP, STONE, WALL, overBelt } from "./frame/room.ts";
import { hersIn } from "./frame/herself.tsx";
import { usePace } from "./lively.ts";
import { TAP } from "./phone/rect.tsx";
import { heldBy, namedIn } from "./named.tsx";
import { useSaid } from "./phone/words.tsx";
import type { DelveObs, Place, Shape } from "./shape.tsx";
import { keepsakeArt } from "./shape.tsx";
import { INK } from "./skin.tsx";
import { SIDE } from "./skin/digface.ts";
import type { Lie } from "./skin/digstage.ts";
import { DigStage, pickArt } from "./skin/digstage.ts";
import { bufferSize } from "./skin/theatre.tsx";
import { faceOf, pageObs } from "./table.tsx";
import { foePage, keepsakePage } from "./things.tsx";
import { CARD_BUTTON, Gain, Leftover, ON_SLAB, leftOver, pageLegal } from "./views.tsx";
import { WaitFigure, nextWords } from "./waits.tsx";
import { enamel } from "./enamel.ts";
import { BlockSigns, type Keyed, ROAD, WaySigns, keyAt } from "./choice-signs.tsx";
import { edgeOf } from "./answers.ts";

// ---- where it stands -----------------------------------------------------------------------------------------------------

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** The page over her belt, the slab at its left with her plate's place free on it, and the face at its right: a block's side, and the picture round it. */
export type DigLayout = { readonly room: Size; readonly slab: { readonly x: number; readonly w: number }; readonly face: Rect; readonly block: number; readonly lie: Lie };

const DESK = { slab: 380, edge: 36, most: 5, step: 1, sky: 110 } as const;
const PHONE_AT = { slab: 214, edge: 8, most: 4, step: 0.5, sky: 0 } as const;

/** `under`: the site lies under the ground, with rock over it to the top of the picture; else the grass is a little above it, or it is a shaft that opens there. */
export function digLayout(size: Size, phone: boolean, site: { readonly w: number; readonly h: number }, under: boolean): DigLayout {
  const k = phone ? PHONE_AT : DESK;
  const form = phone ? "phone" : "desk", room = overBelt(size, form), low = LIP[form];
  const free = { x: k.edge + k.slab + k.edge, w: size.w - 3 * k.edge - k.slab - (phone ? STONE.phone.w - k.edge : WALL.desk) };
  const cell = Math.max(k.step, Math.min(k.most, Math.floor(Math.min(free.w / (site.w * SIDE), (room.h - low - 2 * k.edge - k.sky) / (site.h * SIDE)) / k.step) * k.step));
  const wide = Math.ceil(room.w / cell), high = Math.ceil(room.h / cell);
  const across = site.w * SIDE, tall = site.h * SIDE;
  // A little nearer the slab than the middle of what is free: the rock goes on past the far side, and who wakes with it.
  const left = Math.round((free.x + (free.w - across * cell) * 0.42) / cell);
  const foot = Math.ceil(low / cell) + Math.max(1, Math.floor(((room.h - low - tall * cell) / cell) * (phone ? 0.5 : 0.3)));
  const over = site.h > site.w ? 0 : under ? Math.max(0, high - foot - tall) : Math.min(14, Math.max(0, high - foot - tall));
  const block = SIDE * cell;
  return { room, slab: { x: k.edge, w: k.slab }, face: { x: left * cell, y: room.h - (foot + tall) * cell, w: across * cell, h: tall * cell }, block, lie: { wide, high, left, foot, over, cell } };
}

/** A block's place on the page. */
export const blockRect = (l: DigLayout, w: number, at: number): Rect => ({ x: l.face.x + (at % w) * l.block, y: l.face.y + Math.floor(at / w) * l.block, w: l.block, h: l.block });

/** Its button: the block, and on a phone a finger's size where the block is smaller (a shaft has one block in reach). */
export function pressRect(l: DigLayout, w: number, at: number, phone: boolean): Rect {
  const r = blockRect(l, w, at);
  const more = phone ? Math.max(0, TAP - r.w) : 0;
  return { x: r.x - more / 2, y: r.y - more / 2, w: r.w + more, h: r.h + more };
}

const placed = (r: Rect): CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h });
/** How far what stands on a phone's slab keeps from its edge and from each other, its top, and how large its name, the noise at the most and a thing found are. */
const PHONE_SLAB = { top: 6, pad: 8, gap: 6, name: 18, noise: 58, found: 34 } as const;
/**
 * The places on a phone's slab, on the page: the name and the noise over her plate, who waits and what was found in a row
 * under it, and the way out at its foot. Regression (2026-12-24): a thing found or one gone on to the next fight stood over
 * her plate, where there is no room for it, lay under the plate, and pushed the way out off the page.
 */
export function phoneSlab(l: DigLayout, her: Rect): { readonly foot: number; /** How large the noise is. */ readonly noise: number; readonly over: Rect; readonly row: Rect; readonly out: Rect } {
  const { top, pad, gap, name, found } = PHONE_SLAB, foot = l.room.h - LIP.phone - 6, x = l.slab.x + pad, w = l.slab.w - 2 * pad;
  const under = top + pad + Math.ceil(name * 1.15) + gap, noise = Math.min(PHONE_SLAB.noise, her.y - 2 - under);
  return { foot, noise, over: { x, y: top + pad, w, h: under - top - pad + noise }, row: { x, y: her.y + her.h + gap, w, h: found }, out: { x, y: foot - pad - TAP, w, h: TAP } };
}

/** The middle of a block's button, and how far its signs may go to either side, from the button's left: past the slab and short of her stones, and not over a block beside it that has signs too. */
export function signsRoom(l: DigLayout, v: Pick<DigView, "w" | "blocks">, at: number, phone: boolean): { readonly mid: number; readonly from: number; readonly to: number } {
  const r = pressRect(l, v.w, at, phone), signed = (to: number): boolean => Math.floor(to / v.w) === Math.floor(at / v.w) && (v.blocks[to]?.signs ?? null) !== null;
  return { mid: r.w / 2, from: signed(at - 1) ? 0 : l.slab.x + l.slab.w + 2 - r.x, to: signed(at + 1) ? r.w : l.room.w - (phone ? STONE.phone.w : WALL.desk) - 2 - r.x };
}

// ---- its words -------------------------------------------------------------------------------------------------------------

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** What each of the sites' own finds is called; one that is what it gives (a Lampstone, a keepsake) is called by that. */
const FIND_NAMES: Readonly<Partial<Record<Find["is"], string>>> = { star: "A star", bread: "Bread", goblet: "A goblet", silver: "The silver", dish: "A covered dish", knife: "A knife" };
const many = (n: number, one: string, more: string): string => (n === 1 ? one : `${n} ${more}`);

/** What lies in a block, as a person calls it, and what it is: said alike from beside it and from afar. */
function findWords(b: DigBlock): { readonly title: string; readonly is: readonly string[] } | null {
  if (b.words === null) return null;
  const called = b.is === null ? undefined : FIND_NAMES[b.is];
  return called !== undefined ? { title: called, is: [`${cap(b.words)}.`] } : { title: cap(b.words), is: b.is === "lamp" ? ["It goes into your deck."] : [] };
}

/** A find past her reach (2026-12-22, a first player: from afar the Lampstone's words were only that she must dig to it). */
export function farWords(b: DigBlock): { readonly title: string; readonly line: string } | null {
  const find = findWords(b);
  return find === null ? null : { title: find.title, line: [...find.is, "Dig to the block beside it first."].join(" ") };
}

/** What a swing at a block does, in words. */
export function swingWords(v: DigView, b: DigBlock): { readonly title: string; readonly line: string } {
  const s = b.swing!;
  const name = v.woken.k === "waits" ? v.woken.who.name : null;
  // Who goes on to the next fight, and how heavy he is there.
  const goes = v.woken.k !== "waits" ? "" : v.next === null ? `stands in your next fight from its first turn, with ${v.woken.who.hp} health` : `makes the ${v.next.name} in your next fight heavier: ${v.woken.who.hp} health, not ${v.next.hp}`;
  const heard = `The swing makes ${s.noise} noise.`;
  if (b.either !== null) return { title: "The arrow", line: `As likely as not it is true, and ${b.either.words} lies under it. If not, it is a den: it bites for ${b.either.hp}, and what lives there ${goes}. ${heard}` };
  if (s.den) return { title: "A den", line: `It bites for ${s.hp}, and the ${name} in it ${goes}. ${heard}` };
  const find = findWords(b);
  const title = find?.title ?? (b.kind === "loose" ? "A loose stone" : "Stone");
  const where = v.hears === "touching" ? "beside it" : "in the wall";
  const lines = [
    ...(find !== null ? find.is : b.kind === "mark" && v.arrow?.drew === null ? ["It may hide a mark that says who drew the arrow."] : ["Nothing is in it."]),
    ...(s.falls.length === 0 ? [] : [`${many(s.falls.length, "A loose stone falls", "loose stones fall")} on you: ${s.hp} health.`]),
    heard,
    ...(s.stirs === 0 || v.hears === "turns" ? [] : [v.hears === "all" ? `The ${name} opens an eye.` : name === null ? "One in the wall opens an eye." : `The ${name} beside it opens an eye.`]),
    ...(s.wakes === 0 ? [] : v.woken.k === "bites" ? [`One in the wall wakes, and bites for ${v.woken.hp} as you climb past.`] : [`${v.hears === "all" || v.hears === "turns" ? `The ${v.hears === "turns" ? "next " : ""}${name}` : `The one ${where}`} wakes, and ${goes}.`]),
  ];
  return { title, line: lines.join(" ") };
}

export function sleeperWords(v: DigView, s: DigSleeper): { readonly title: string; readonly line: string } {
  const left = s.of - s.heard;
  const more = left === 1 ? "one more swing" : `${left} more swings`;
  if (v.woken.k === "waits") return { title: v.woken.who.name, line: `It sleeps. It wakes after ${more}${v.hears === "touching" ? " beside it" : ""}, and goes on to your next fight.` };
  return s.awake ? { title: "Awake", line: `It bites for ${v.woken.hp} as you climb past.` } : { title: "Asleep", line: `It wakes after ${more} below it, and bites for ${v.woken.hp} as you climb past.` };
}

/** What stands past the arrow, or in a stone she looked in: words for what she can only look at. */
function markWords(v: DigView, at: number): { readonly title: string; readonly line: string } | null {
  const drew = v.arrow?.drew ?? null;
  if (drew === null) return null;
  if (v.blocks[at]!.kind === "mark" && drew.at === at) return drew.is === "true" ? { title: "A miner's mark", line: "A miner drew the arrow." } : { title: "Claw marks", line: "No miner drew the arrow." };
  if (v.blocks[at]!.kind === "past" && drew.is === "den" && v.blocks[at]!.swing === null && !v.blocks[at]!.open) return { title: "A den", line: `${cap(v.blocks[at]!.words ?? "nothing")} lies at the back of it.` };
  return null;
}

export function noiseLine({ heard, of, now, then }: DigView["noise"]): string {
  return `This act has heard ${heard} of ${of} noise. At ${of}, the first thing each later fight wakes has ${then.hp} health, not ${now.hp}.`;
}

// ---- its parts -------------------------------------------------------------------------------------------------------------

const CSS = `
  .dig-block{background:transparent;border:0;border-radius:0;padding:0;margin:0;min-width:0;min-height:0;box-shadow:none;letter-spacing:normal}
  .dig-block>.dig-pick{opacity:0}
  .dig-block[data-first]{outline:3px solid var(--game-ink-gold);outline-offset:-3px}
  .dig-block[data-first]>.dig-pick{opacity:.75}
  .dig-block:focus-visible,.dig-block:hover{outline:3px solid var(--paper);outline-offset:-3px}
  .dig-block:hover>.dig-pick,.dig-block:focus-visible>.dig-pick{opacity:1}
  @keyframes dig-heard{0%{transform:scale(1)}35%{transform:scale(1.18)}100%{transform:scale(1)}}
  [data-dig-heard]{animation:dig-heard .32s ease-out}
  @media (prefers-reduced-motion:reduce){[data-dig-heard]{animation:none}}
`;

const EYE: CSSProperties = { position: "absolute", left: 3, top: 3, display: "inline-flex", padding: "1px 4px", lineHeight: 1, ...enamel("iron") };

/** The card a find is, drawn under its words; nothing for a find that is none. */
const cardIn = (b: DigBlock, held: readonly string[]): Pick<TipWords, "extra"> => (b.is === "lamp" && b.words !== null ? namedIn(b.words, held) : {});

/** Where the signs of a block hang: an arrow's two ways under it, over none of it, since only rock is there; the rest on its foot. */
const hung = (signs: { readonly bet: boolean }): CSSProperties => (signs.bet ? { top: "100%" } : { bottom: 3 });

/** What stands on a block she reaches: what it takes and gives, on its foot, and an eye where one hears it. `room`: where its signs may stand. */
function OnBlock(props: { readonly b: DigBlock; readonly room: ReturnType<typeof signsRoom>; readonly phone: boolean; readonly held: readonly string[] }) {
  const { b: { signs, swing: s }, phone } = props;
  return (
    <>
      {signs !== null && <BlockSigns c={signs} at={props.room} form={phone ? "phone" : "desk"} held={props.held} style={hung(signs)} />}
      {s !== null && (s.stirs > 0 || s.wakes > 0 || s.den) && (
        <span aria-hidden="true" style={{ ...EYE, ...(s.wakes > 0 || s.den ? enamel("hot") : {}) }}>
          <Glyph name="reveal" size={phone ? 17 : 24} />
        </span>
      )}
    </>
  );
}

/** How far a block that costs her health is lifted out of the rock, in the rock's own pixels. */
const LIFTED = 2;
/** The rock of a block she has taken up: out of its bed, with its shadow in it. `at`: where it lies on the page; `cell`: a pixel of the rock's. */
function LiftedOut(props: { readonly rock: RefObject<HTMLCanvasElement | null>; readonly at: Rect; readonly room: Size; readonly cell: number }) {
  const { rock, at, room, cell } = props, copy = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const from = rock.current, to = copy.current!;
    if (from === null || from.width === 0) return;
    const kx = from.width / room.w, ky = from.height / room.h;
    Object.assign(to, { width: Math.round(at.w * kx), height: Math.round(at.h * ky) });
    to.getContext("2d")?.drawImage(from, Math.round(at.x * kx), Math.round(at.y * ky), to.width, to.height, 0, 0, to.width, to.height);
  }, []);
  return (
    <span aria-hidden="true" data-lifted="" style={{ position: "absolute", left: "50%", top: "50%", width: at.w, height: at.h, translate: "-50% -50%", background: INK.coal }}>
      <canvas ref={copy} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", translate: `0 ${-LIFTED * cell}px`, imageRendering: "pixelated", outline: `${Math.max(2, Math.round(cell))}px solid var(--edge)`, boxShadow: `0 ${LIFTED * cell}px 0 ${INK.coal}` }} />
    </span>
  );
}

/** A block she reaches: the button that breaks it, with what stands on it. `costs`: a press takes it up; `lifted`: its rock, once a press has taken it up. */
function Block(props: { readonly v: DigView; readonly b: DigBlock; readonly at: number; readonly k: ActionKey | null; readonly costs: boolean; readonly r: Size; readonly held: readonly string[]; readonly lifted: ReactNode; readonly children: ReactNode }) {
  const { v, b, r } = props;
  const s = b.swing!;
  const tip = useTip({ ...swingWords(v, b), ...cardIn(b, props.held) });
  return (
    <ActionButton
      goods={props.costs}
      actionKey={props.k}
      tip={tip}
      className="dig-block"
      attrs={{ "data-dig-block": String(props.at), ...(v.first === props.at ? { "data-first": "" } : {}), ...(s.stirs > 0 ? { "data-stirs": "" } : {}), ...(s.wakes > 0 ? { "data-wakes": "" } : {}) }}
      style={{ position: "absolute", inset: 0, width: r.w, height: r.h }}
    >
      {props.lifted}
      <span className="dig-pick" style={{ position: "absolute", left: "50%", top: "44%", transform: "translate(-50%,-50%)", width: Math.round(r.w * 0.62), height: Math.round(r.w * 0.62), filter: "drop-shadow(0 0 2px var(--game-ink-coal)) drop-shadow(0 3px 0 var(--game-ink-coal))" }}>
        <Drawing drawn={pickArt} r={{ x: 0, y: 0, w: Math.round(r.w * 0.62), h: Math.round(r.w * 0.62) }} />
      </span>
      {props.children}
    </ActionButton>
  );
}

/** What she cannot reach yet, or who sleeps: its words alone. */
function Shut(props: { readonly words: TipWords; readonly r: Rect; readonly attrs?: Readonly<Record<string, string>> }) {
  const tip = useTip(props.words, { focusable: false });
  return <span {...tip} {...props.attrs} role="img" aria-label={`${props.words.title}. ${props.words.line}`} style={{ position: "absolute", left: props.r.x, top: props.r.y, width: props.r.w, height: props.r.h }} />;
}

/** The act's noise: rings on a block, four of three noises each, and whom the next level makes heavier. */
function Noise(props: { readonly noise: DigView["noise"]; readonly place: Place; readonly size: number }) {
  const { noise, size } = props;
  const tip = useTip({ title: "Noise", line: noiseLine(noise) });
  const inner = Math.round(size * 0.72), edge = (size - inner) / 2;
  return (
    <span {...tip} role="img" aria-label={noiseLine(noise)} data-dig-noise={noise.heard} style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.14) }}>
      <span key={noise.heard} data-dig-heard="" style={{ position: "relative", width: size, height: size, flex: "none" }}>
        <Drawing drawn={look.block({ index: 1, place: props.place, face: null, frozen: false })} r={{ x: edge, y: edge, w: inner, h: inner }} />
        <Drawing drawn={look.rings(noise.heard / 3, noise.of / 3, props.place)} r={{ x: 0, y: 0, w: size, h: size }} />
      </span>
      <span className="display num" style={{ fontSize: Math.round(size * 0.28), lineHeight: 1, whiteSpace: "nowrap" }}>{`${noise.heard}/${noise.of}`}</span>
      {/* His chip is wider than he is, toward the count. */}
      <span aria-hidden="true" style={{ display: "inline-flex", marginLeft: 22 }}>
        <WaitFigure who={noise.now} to={noise.then.hp} h={Math.round(size * 0.72)} />
      </span>
    </span>
  );
}

/** Who has gone on to the next fight. */
function InNext(props: { readonly who: NonNullable<DigView["next"]>; readonly h: number }) {
  const { who } = props;
  const words = nextWords(who);
  const tip = useTip(words, { focusable: false, page: foePage(who.kind) });
  return (
    <span {...tip} role="img" aria-label={`${words.title}. ${words.line}`} data-next-wait="" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <Glyph name="fight" size={Math.round(props.h * 0.5)} />
      <WaitFigure who={who} h={props.h} />
    </span>
  );
}

/** How large a thing found stands on the slab, and `bare`, as on a phone, without its name beside it. */
type FoundLook = { readonly size: number; readonly bare: boolean };
/** What was dug out to keep: its picture and its name, and its words when pointed at. */
function Found(props: FoundLook & { readonly id: string; readonly name: string; readonly tip: ReturnType<typeof useTip>; readonly picture: string }) {
  const { id, name, tip, picture, size, bare } = props;
  return (
    <span {...tip} {...(bare ? { role: "img", "aria-label": name } : {})} data-dig-got={id} style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <span style={{ flex: "none", width: size, height: size }}>
        <Art artKey={picture} w={size} h={size} fit="contain" />
      </span>
      {!bare && <span className="display" style={{ fontSize: Math.round(size * 0.36), lineHeight: 1.15 }}>{name}</span>}
    </span>
  );
}

/** The keepsake a chest held. */
function FoundKeepsake(props: FoundLook & { readonly got: { readonly relic: string; readonly name: string; readonly text: string } }) {
  const { got, size, bare } = props;
  const tip = useTip({ title: got.name, line: got.text, ...namedIn(got.text) }, { page: keepsakePage(got.relic) });
  return <Found id={got.relic} name={got.name} tip={tip} picture={keepsakeArt(got.relic)} size={size} bare={bare} />;
}

/** A card dug out: it is in the deck now. */
function FoundCard(props: FoundLook & { readonly card: CardView; readonly o: DelveObs }) {
  const { card, o, size, bare } = props;
  const f = faceOf(card, card.uid, o.inner);
  const tip = useSaid(f.said);
  return <Found id={card.card} name={card.name} tip={tip} picture={f.face.art ?? ""} size={size} bare={bare} />;
}

/** Its place is kept, and it is not seen yet. */
const UNSEEN: CSSProperties = { visibility: "hidden" };
/** All that was dug out to keep, in the order it came; `comes`, what is still on its way into her hands, has its place and is not seen. */
function FoundHere(props: FoundLook & { readonly gave: readonly Gave[]; readonly comes: Gave | undefined; readonly o: DelveObs }): ReactNode {
  const { gave, comes, ...look } = props;
  return gave.map((g, i) => <span key={i} style={{ display: "inline-flex", ...(g === comes ? UNSEEN : {}) }}><FoundOne g={g} {...look} /></span>);
}
function FoundOne(props: FoundLook & { readonly g: Gave; readonly o: DelveObs }): ReactNode {
  const { g, o, size, bare } = props;
  if (g.k === "keepsake") {
    const got = o.inner.run.relics.find((r) => (r.relic as string) === g.relic);
    return got === undefined ? null : <FoundKeepsake got={got} size={size} bare={bare} />;
  }
  if (g.k === "card") {
    const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === g.uid);
    return card === undefined ? null : <FoundCard card={card} o={o} size={size} bare={bare} />;
  }
  return <Gain glyph="forge" n={g.n} says={gaveWords(g)} attrs={{ "data-gave-much": g.k }} size={Math.round(size * 0.55)} font={`${Math.round(size * 0.42)}px`} />;
}

/** How far the page's last swing has come: 0 until the blow, 1 until what came out is in her hands, then 2; 2 at once for a page just opened and where nothing moves. */
function useSwung(s: Swung | null): 0 | 1 | 2 {
  const pace = usePace(), [come, setCome] = useState<{ readonly of: Swung | null; readonly by: 0 | 1 | 2 }>({ of: s, by: 2 });
  useEffect(() => {
    if (s === null || pace === 0 || (come.of === s && come.by === 2)) return;
    const ids = [setTimeout(() => setCome({ of: s, by: 1 }), s.hit * pace), setTimeout(() => setCome({ of: s, by: 2 }), s.has * pace)];
    return () => ids.forEach(clearTimeout);
  }, [s]);
  return s === null || pace === 0 ? 2 : come.of === s ? come.by : 0;
}

/** The rock and what moves in it. */
function Rock(props: { readonly canvas: RefObject<HTMLCanvasElement | null>; readonly v: DigView; readonly stage: DigStage; readonly place: Place; readonly l: DigLayout; readonly pace: number; readonly phone: boolean }) {
  const { canvas, v, stage, place, l, pace, phone } = props;
  useLayoutEffect(() => {
    const el = canvas.current!;
    const { w, h } = l.room;
    const { width, height } = bufferSize(w, h, 1, phone ? "phone" : "desk", devicePixelRatio);
    if (el.width !== width || el.height !== height) Object.assign(el, { width, height });
    const ctx = el.getContext("2d")!;
    stage.show(v, place, l.lie, pace, performance.now());
    let frame = 0;
    const draw = () => {
      ctx.setTransform(width / w, 0, 0, height / h, 0, 0);
      if (stage.draw(ctx, w, h, performance.now())) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  });
  return <canvas ref={canvas} data-cinema="dig" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", imageRendering: "pixelated", fontFamily: "var(--font-display)" }} />;
}

/** The page. Its picture shows what is there, so it says nothing of it (content/events.ts `EventDef.opening`). */
export function DigPage(props: ViewProps<Shape> & { readonly ev: EventPage; readonly v: DigView; readonly act: number }): ReactNode {
  const { ev, v } = props;
  const phone = props.box.form === "phone";
  const place = placeOfAct(props.act);
  const l = digLayout(props.box.size, phone, v, place !== "fell");
  const pace = usePace(), swung = swungNow(props.model), come = useSwung(swung);
  // Until the pick is in it, the rock and all that is told of it stand as they did; a press on the next block is taken at once.
  const sees = swung !== null && come === 0 ? swung.was : v;
  const legal = pageLegal(props.model);
  const mech = new Map(legal.flatMap((x) => (x.action.t === "inner" && x.action.action.t === "mech" ? [[x.action.action.payload, x.key] as const] : [])));
  const out = mech.get(v.out.payload) ?? null;
  const swings = v.blocks.flatMap((b, at) => (b.swing === null ? [] : [{ b, at, k: mech.get(b.swing.payload) ?? null }]));
  const outWords = v.out.climb ? { title: "Climb out", line: `The way up makes ${v.out.noise} noise${v.out.hp > 0 ? `, and what woke bites for ${v.out.hp}` : ""}.` } : { title: "Walk on", line: "Leave it and go on." };
  const outTip = useTip(outWords);
  const slept = new Map(v.sleepers.map((s) => [s.at, s] as const));
  const o = pageObs(props.model);
  const comes = come === 2 ? undefined : ev.gave.findLast((g) => g.k === swung?.gets?.k);
  const held = o === null ? [] : heldBy(o);
  const store = useStore();
  const [stage] = useState(() => new DigStage());
  const rock = useRef<HTMLCanvasElement>(null), taken = useTaken(props.model.obs);
  // The way up a shaft is seen before the page turns: the press starts it, and its act goes when she is out. A second press goes at once.
  const [climbing, climb] = useState(false);
  const going = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => going.current.forEach(clearTimeout), []);
  // Each block of it is heard as she passes it.
  const [rung, hear] = useState(0);
  const sum = sees.noise.heard + rung;
  const noise = sum < sees.noise.of ? { ...sees.noise, heard: sum } : { ...sees.out.after, heard: sum - sees.noise.of };
  const climbs = (e: MouseEvent) => {
    if (!v.out.climb || pace === 0 || out === null || climbing) return;
    e.stopPropagation();
    climb(true);
    const ms = stage.climb(performance.now());
    for (let n = 1; n <= v.out.noise; n++) going.current.push(setTimeout(() => hear(n), (ms * n) / (v.out.noise + 1)));
    going.current.push(setTimeout(() => store.send({ kind: "act", key: out }), ms));
  };
  const her = hersIn(props.box).plate, pad = phone ? PHONE_SLAB.pad : 22, gap = phone ? PHONE_SLAB.gap : 18, small = phoneSlab(l, her), mark = phone ? small.noise : 92;
  const foot = phone ? small.foot : Math.max(l.face.y + l.face.h, her.y + her.h + pad + gap + (ev.gave.length + 1) * (56 + gap));
  // Who woke is seen going before it stands among those who wait. Its place is there from the blow on; on a phone from the press, since what is found stands beside it and flies from there (gave.tsx).
  const early = come === 2 ? null : swung, waits = early === null ? v.next : early.was.next ?? (phone ? v : sees).next;
  const next = waits === null ? null : <span style={{ display: "inline-flex", ...(early?.was.next === null ? UNSEEN : {}) }}><InNext who={waits} h={phone ? PHONE_SLAB.found : 60} /></span>, found = o === null ? null : <FoundHere gave={ev.gave} comes={comes} o={o} size={phone ? PHONE_SLAB.found : 56} bare={phone} />;
  // As asked, 2026-12-24: "a way up that bites: the first press lifts it out and its price becomes the key". One that makes a noise alone stays one press.
  const bites = out !== null && keyAt({ ...ROAD, pays: sees.out.pays }) !== null;
  const signs = (keyed?: Keyed) => <WaySigns pays={sees.out.pays} w={l.slab.w - 2 * pad} form={phone ? "phone" : "desk"} {...(keyed === undefined ? {} : { keyed })} />;
  const way = (
    <span {...(bites ? taken.on(out) : {})} style={{ ...edgeOf(place), display: "inline-flex" }}>
      <span onClickCapture={climbs} style={{ position: "relative", display: "inline-flex" }}>
        <ActionButton goods={bites} actionKey={out} tip={outTip} moveOn="leave" label={`${outWords.title}. ${outWords.line}`} attrs={{ "data-place-spot": "" }} style={{ ...CARD_BUTTON, display: "flex", alignItems: "center", minHeight: phone ? TAP : 0, opacity: 1 }}>
          {signs()}
        </ActionButton>
        {bites && taken.up === out && signs({ action: out, word: v.out.climb ? "Climb" : "Go" })}
      </span>
    </span>
  ), left = <Leftover legal={leftOver(legal, [out, ...swings.map((s) => s.k)])} />;
  const onSlab = (r: Rect): CSSProperties => ({ ...placed({ ...r, x: r.x - l.slab.x, y: r.y - PHONE_SLAB.top }), position: "absolute", display: "flex", alignItems: "center", gap: PHONE_SLAB.pad });
  return (
    <div data-region="dig" data-dig={v.key} style={{ position: "absolute", left: 0, top: 0, width: l.room.w, height: l.room.h, overflow: "hidden" }}>
      <style>{CSS}</style>
      <Rock canvas={rock} v={v} stage={stage} place={place} l={l} pace={pace} phone={phone} />
      {v.blocks.map((b, at) => {
        const s = slept.get(at);
        if (s !== undefined && !b.open) return <Shut key={at} words={sleeperWords(v, s)} r={blockRect(l, v.w, at)} attrs={{ "data-sleeper": String(s.heard) }} />;
        const marks = markWords(v, at);
        if (marks !== null) return <Shut key={at} words={marks} r={blockRect(l, v.w, at)} />;
        const far = b.open || b.swing !== null ? null : farWords(b);
        return far === null ? null : <Shut key={at} words={{ ...far, ...cardIn(b, held) }} r={blockRect(l, v.w, at)} />;
      })}
      {!climbing && swings.map(({ b, at, k }) => {
        // As asked, 2026-12-24: "a dig's block that takes health: the first press lifts it out and its price becomes the key at that very block, so the hand has no way to go; a block that costs only noise stays one press".
        const costs = k !== null && b.signs !== null && keyAt(b.signs) !== null, up = costs && taken.up === k, r = pressRect(l, v.w, at, phone), room = signsRoom(l, sees, at, phone);
        return (
          <div key={at} {...(costs ? taken.on(k) : {})} style={{ ...edgeOf(place), position: "absolute", ...placed(r), ...(up ? { zIndex: 3 } : {}) }}>
            <Block v={v} b={b} at={at} k={k} costs={costs} r={r} held={held} lifted={up && <LiftedOut rock={rock} at={blockRect(l, v.w, at)} room={l.room} cell={l.lie.cell} />}>
              <OnBlock b={sees.blocks[at]!} room={room} phone={phone} held={held} />
            </Block>
            {up && <BlockSigns c={b.signs!} at={room} form={phone ? "phone" : "desk"} held={held} style={hung(b.signs!)} keyed={{ action: k, ...(b.signs!.bet ? {} : { word: "Dig" }) }} />}
          </div>
        );
      })}
      {swung !== null && (
        <span aria-hidden="true" style={{ position: "absolute", ...placed(pressRect(l, v.w, swung.at, phone)), pointerEvents: "none" }}>
          {come === 0 && <OnBlock b={sees.blocks[swung.at]!} room={signsRoom(l, sees, swung.at, phone)} phone={phone} held={held} />}
          <span data-dig-out="" style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: phone ? 18 : 30, translate: "0 -50%" }} />
        </span>
      )}
      {/* Her plate has its own place on the slab: what is there stands over it, and what she takes and the way out under it. */}
      <div className="col" style={{ ...ON_SLAB, position: "absolute", left: l.slab.x, width: l.slab.w, bottom: l.room.h - foot, boxSizing: "border-box", alignItems: "stretch", justifyContent: "space-between", gap: 0, padding: `${pad}px ${pad}px 0`, ...(phone ? { top: PHONE_SLAB.top } : {}) }}>
        <div className="col" style={{ alignItems: "flex-start", gap }}>
          <h2 className="display" style={{ margin: 0, fontSize: phone ? PHONE_SLAB.name : "var(--fs-xl)", lineHeight: 1.15 }}>
            {ev.name}
          </h2>
          <Noise noise={noise} place={place} size={mark} />
          {!phone && next}
        </div>
        {phone ? (
          <>
            <div data-dig-row="" style={onSlab(small.row)}>{next}{found}</div>
            <div style={onSlab(small.out)}>{way}{left}</div>
          </>
        ) : (
          <div className="col" style={{ flex: "none", height: foot - her.y + gap, boxSizing: "border-box", alignItems: "flex-start", gap, padding: `${her.h + 2 * gap}px 0 ${pad}px` }}>
            {found}
            <span style={{ flex: "1 1 0" }} />
            {way}
            {left}
          </div>
        )}
      </div>
    </div>
  );
}
