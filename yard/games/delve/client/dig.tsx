// The page of an event that is dug (2026-12-22; mechanics/course/digsite.ts), on the desk and on a phone: the rock cut
// open, each block she reaches a button that breaks it, and beside it the act's noise and the way out.
//
// A press on a block is one swing, so the page has no sentence that says how it works: before the first swing one block by
// her stands out, the pick on it. What a swing gives, and whether a sleeper hears it, stands on the block; the rest is its
// tooltip.

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey, MotionLevel } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { look } from "./art.tsx";
import { OreCount } from "./bar.tsx";
import type { Find } from "../content/digs.ts";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { Amount } from "../content/events.ts";
import type { DigBlock, DigSleeper, DigView, EventPage, Gave } from "./event.ts";
import { gaveWords } from "./gave.tsx";
import { placeOfAct } from "./grid.tsx";
import { Drawing } from "./course.tsx";
import { LIP, STONE, WALL, overBelt } from "./frame/room.ts";
import { hersIn } from "./frame/herself.tsx";
import { TAP } from "./phone/rect.tsx";
import { heldBy, namedIn } from "./named.tsx";
import { useSaid } from "./phone/words.tsx";
import type { DelveObs, Place, Shape } from "./shape.tsx";
import { keepsakeArt } from "./shape.tsx";
import { SIDE } from "./skin/digface.ts";
import type { Lie } from "./skin/digstage.ts";
import { DigStage, pickArt } from "./skin/digstage.ts";
import { bufferSize } from "./skin/theatre.tsx";
import { faceOf, pageObs } from "./table.tsx";
import { keepsakePage } from "./things.tsx";
import { Gain, Leftover, ON_SLAB, leftOver, pageLegal } from "./views.tsx";
import { WaitFigure, nextWords } from "./waits.tsx";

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
function pressRect(l: DigLayout, w: number, at: number, phone: boolean): Rect {
  const r = blockRect(l, w, at);
  const more = phone ? Math.max(0, TAP - r.w) : 0;
  return { x: r.x - more / 2, y: r.y - more / 2, w: r.w + more, h: r.h + more };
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
  [data-dig-heard]{animation:dig-heard .32s ease-out .13s}
  @media (prefers-reduced-motion:reduce){[data-dig-heard]{animation:none}}
`;

const CHIP: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 2, padding: "1px 4px", borderRadius: 4, background: "var(--game-ink-coal)", color: "var(--paper)", lineHeight: 1 };

/** So much of a thing: its glyph, ore in its metal's ink, and the number. */
function Much(props: { readonly of: Amount; readonly metal: number; readonly size: number }) {
  const { of, size } = props;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
      {of.k === "ore" ? <OreCount metal={props.metal} n={of.n} size={size} /> : <Glyph name={of.k === "hp" ? "health" : of.k === "raise" ? "forge" : of.k} size={size} />}
      {of.k === "ore" ? null : of.k === "hp" && of.n > 0 ? `+${of.n}` : of.n}
    </span>
  );
}

/** The card a find is, drawn under its words; nothing for a find that is none. */
const cardIn = (b: DigBlock, held: readonly string[]): Pick<TipWords, "extra"> => (b.is === "lamp" && b.words !== null ? namedIn(b.words, held) : {});

/** A block she reaches: the button that breaks it, what it gives on its foot, and an eye where one hears it. */
function Block(props: { readonly v: DigView; readonly b: DigBlock; readonly at: number; readonly k: ActionKey | null; readonly r: Rect; readonly phone: boolean; readonly held: readonly string[] }) {
  const { v, b, r, phone } = props;
  const s = b.swing!;
  const tip = useTip({ ...swingWords(v, b), ...cardIn(b, props.held) });
  const size = phone ? 15 : 22;
  const holds = b.holds;
  return (
    <ActionButton
      actionKey={props.k}
      tip={tip}
      className="dig-block"
      attrs={{ "data-dig-block": String(props.at), ...(v.first === props.at ? { "data-first": "" } : {}), ...(s.stirs > 0 ? { "data-stirs": "" } : {}), ...(s.wakes > 0 ? { "data-wakes": "" } : {}) }}
      style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}
    >
      <span className="dig-pick" style={{ position: "absolute", left: "50%", top: "44%", transform: "translate(-50%,-50%)", width: Math.round(r.w * 0.62), height: Math.round(r.w * 0.62), filter: "drop-shadow(0 0 2px var(--game-ink-coal)) drop-shadow(0 3px 0 var(--game-ink-coal))" }}>
        <Drawing drawn={pickArt} r={{ x: 0, y: 0, w: Math.round(r.w * 0.62), h: Math.round(r.w * 0.62) }} />
      </span>
      {b.either !== null ? (
        <span aria-hidden="true" className="display num" style={{ ...CHIP, position: "absolute", left: "50%", bottom: 3, transform: "translateX(-50%)", gap: 5, fontSize: size, whiteSpace: "nowrap" }}>
          <Much of={b.either.gives} metal={v.metal} size={size} />
          or
          <Much of={{ k: "hp", n: -b.either.hp }} metal={v.metal} size={size} />
        </span>
      ) : (
        holds !== null && "n" in holds && (
          <span aria-hidden="true" className="display num" style={{ ...CHIP, position: "absolute", right: 3, bottom: 3, fontSize: size }}>
            <Much of={holds} metal={v.metal} size={size} />
          </span>
        )
      )}
      {s.hp > 0 && (
        <span aria-hidden="true" className="display num" style={{ ...CHIP, position: "absolute", left: 3, bottom: phone ? size + 8 : 3, fontSize: size, background: "var(--hot)" }}>
          <Much of={{ k: "hp", n: -s.hp }} metal={v.metal} size={size} />
        </span>
      )}
      {(s.stirs > 0 || s.wakes > 0 || s.den) && (
        <span aria-hidden="true" style={{ ...CHIP, position: "absolute", left: 3, top: 3, ...(s.wakes > 0 || s.den ? { background: "var(--hot)" } : {}) }}>
          <Glyph name="reveal" size={size + 2} />
        </span>
      )}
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
  const tip = useTip(words, { focusable: false });
  return (
    <span {...tip} role="img" aria-label={`${words.title}. ${words.line}`} data-next-wait="" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <Glyph name="fight" size={Math.round(props.h * 0.5)} />
      <WaitFigure who={who} h={props.h} />
    </span>
  );
}

/** What was dug out to keep: its picture and its name, and its words when pointed at. */
function Found(props: { readonly id: string; readonly name: string; readonly tip: ReturnType<typeof useTip>; readonly picture: string; readonly size: number }) {
  const { id, name, tip, picture, size } = props;
  return (
    <span {...tip} data-dig-got={id} style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <span style={{ flex: "none", width: size, height: size }}>
        <Art artKey={picture} w={size} h={size} fit="contain" />
      </span>
      <span className="display" style={{ fontSize: Math.round(size * 0.36), lineHeight: 1.15 }}>{name}</span>
    </span>
  );
}

/** The keepsake a chest held. */
function FoundKeepsake(props: { readonly got: { readonly relic: string; readonly name: string; readonly text: string }; readonly size: number }) {
  const { got, size } = props;
  const tip = useTip({ title: got.name, line: got.text, ...namedIn(got.text) }, { page: keepsakePage(got.relic) });
  return <Found id={got.relic} name={got.name} tip={tip} picture={keepsakeArt(got.relic)} size={size} />;
}

/** A card dug out: it is in the deck now. */
function FoundCard(props: { readonly card: CardView; readonly o: DelveObs; readonly size: number }) {
  const { card, o, size } = props;
  const f = faceOf(card, card.uid, o.inner);
  const tip = useSaid(f.said);
  return <Found id={card.card} name={card.name} tip={tip} picture={f.face.art ?? ""} size={size} />;
}

/** All that was dug out to keep, in the order it came. */
function FoundHere(props: { readonly gave: readonly Gave[]; readonly o: DelveObs; readonly size: number }): ReactNode {
  const { o, size } = props;
  return props.gave.map((g, i) => {
    if (g.k === "keepsake") {
      const got = o.inner.run.relics.find((r) => (r.relic as string) === g.relic);
      return got === undefined ? null : <FoundKeepsake key={i} got={got} size={size} />;
    }
    if (g.k === "card") {
      const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === g.uid);
      return card === undefined ? null : <FoundCard key={i} card={card} o={o} size={size} />;
    }
    return <Gain key={i} glyph="forge" n={g.n} says={gaveWords(g)} attrs={{ "data-gave-much": g.k }} size={Math.round(size * 0.55)} font={`${Math.round(size * 0.42)}px`} />;
  });
}

/** The rock and what moves in it. */
function Rock(props: { readonly v: DigView; readonly stage: DigStage; readonly place: Place; readonly l: DigLayout; readonly level: MotionLevel; readonly phone: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { v, stage, place, l, level, phone } = props;
  useLayoutEffect(() => {
    const el = canvas.current!;
    const { w, h } = l.room;
    const { width, height } = bufferSize(w, h, 1, phone ? "phone" : "desk", devicePixelRatio);
    if (el.width !== width || el.height !== height) Object.assign(el, { width, height });
    const ctx = el.getContext("2d")!;
    stage.show(v, place, l.lie, level, performance.now());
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
  const level = levelOf(useSnap().shell.settings.motion);
  const legal = pageLegal(props.model);
  const mech = new Map(legal.flatMap((x) => (x.action.t === "inner" && x.action.action.t === "mech" ? [[x.action.action.payload, x.key] as const] : [])));
  const out = mech.get(v.out.payload) ?? null;
  const swings = v.blocks.flatMap((b, at) => (b.swing === null ? [] : [{ b, at, k: mech.get(b.swing.payload) ?? null }]));
  const outWords = v.out.climb ? { title: "Climb out", line: `The way up makes ${v.out.noise} noise${v.out.hp > 0 ? `, and what woke bites for ${v.out.hp}` : ""}.` } : { title: "Walk on", line: "Leave it and go on." };
  const outTip = useTip(outWords);
  const slept = new Map(v.sleepers.map((s) => [s.at, s] as const));
  const mark = phone ? 58 : 92;
  const o = pageObs(props.model);
  const held = o === null ? [] : heldBy(o);
  const store = useStore();
  const [stage] = useState(() => new DigStage());
  // The way up a shaft is seen before the page turns: the press starts it, and its act goes when she is out. A second press goes at once.
  const [climbing, climb] = useState(false);
  const going = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => going.current.forEach(clearTimeout), []);
  // Each block of it is heard as she passes it.
  const [rung, hear] = useState(0);
  const sum = v.noise.heard + rung;
  const noise = sum < v.noise.of ? { ...v.noise, heard: sum } : { ...v.out.after, heard: sum - v.noise.of };
  const climbs = (e: MouseEvent) => {
    if (!v.out.climb || level === "off" || out === null || climbing) return;
    e.stopPropagation();
    climb(true);
    const ms = stage.climb(performance.now());
    for (let n = 1; n <= v.out.noise; n++) going.current.push(setTimeout(() => hear(n), (ms * n) / (v.out.noise + 1)));
    going.current.push(setTimeout(() => store.send({ kind: "act", key: out }), ms));
  };
  const her = hersIn(props.box).plate, pad = phone ? 8 : 22, gap = phone ? 6 : 18;
  // A phone has room for one find, or for two with nobody gone on to the next fight, over her plate; a desk has them under it.
  const over = phone ? (v.next === null ? 2 : 1) : 0, foot = phone ? l.room.h - LIP.phone - 6 : Math.max(l.face.y + l.face.h, her.y + her.h + 2 * gap + (ev.gave.length + 1) * 60);
  return (
    <div data-region="dig" data-dig={v.key} style={{ position: "absolute", left: 0, top: 0, width: l.room.w, height: l.room.h, overflow: "hidden" }}>
      <style>{CSS}</style>
      <Rock v={v} stage={stage} place={place} l={l} level={level} phone={phone} />
      {v.blocks.map((b, at) => {
        const s = slept.get(at);
        if (s !== undefined && !b.open) return <Shut key={at} words={sleeperWords(v, s)} r={blockRect(l, v.w, at)} attrs={{ "data-sleeper": String(s.heard) }} />;
        const marks = markWords(v, at);
        if (marks !== null) return <Shut key={at} words={marks} r={blockRect(l, v.w, at)} />;
        const far = b.open || b.swing !== null ? null : farWords(b);
        return far === null ? null : <Shut key={at} words={{ ...far, ...cardIn(b, held) }} r={blockRect(l, v.w, at)} />;
      })}
      {!climbing && swings.map(({ b, at, k }) => (
        <Block key={at} v={v} b={b} at={at} k={k} r={pressRect(l, v.w, at, phone)} phone={phone} held={held} />
      ))}
      {/* Her plate has its own place on the slab: what is there stands over it, and what she takes and the way out under it. */}
      <div className="col" style={{ ...ON_SLAB, position: "absolute", left: l.slab.x, width: l.slab.w, bottom: l.room.h - foot, boxSizing: "border-box", alignItems: "stretch", justifyContent: "space-between", gap: 0, padding: `${pad}px ${pad}px 0`, ...(phone ? { top: 6 } : {}) }}>
        <div className="col" style={{ alignItems: "flex-start", gap }}>
          <h2 className="display" style={{ margin: 0, fontSize: phone ? 18 : "var(--fs-xl)", lineHeight: 1.15 }}>
            {ev.name}
          </h2>
          <Noise noise={noise} place={place} size={mark} />
          {v.next !== null && <InNext who={v.next} h={phone ? 34 : 60} />}
          {o !== null && <FoundHere gave={ev.gave.slice(0, over)} o={o} size={phone ? 34 : 56} />}
        </div>
        <div className="col" style={{ flex: "none", height: foot - her.y + gap, boxSizing: "border-box", alignItems: "flex-start", gap, padding: `${her.h + 2 * gap}px 0 ${pad}px` }}>
        {o !== null && <FoundHere gave={ev.gave.slice(over)} o={o} size={phone ? 34 : 56} />}
        <span style={{ flex: "1 1 0" }} />
        <span onClickCapture={climbs} style={{ display: "inline-flex" }}>
          <ActionButton actionKey={out} tip={outTip} moveOn="leave" style={phone ? { minHeight: TAP, padding: "0 12px" } : {}}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              {outWords.title}
              {v.out.noise > 0 && (
                <span className="num" style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                  <Glyph name="noise" size={phone ? 16 : 20} />
                  {v.out.noise}
                </span>
              )}
              {v.out.hp > 0 && (
                <span className="num" style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                  <Glyph name="health" size={phone ? 16 : 20} />
                  {`-${v.out.hp}`}
                </span>
              )}
            </span>
          </ActionButton>
        </span>
        <Leftover legal={leftOver(legal, [out, ...swings.map((s) => s.k)])} />
        </div>
      </div>
    </div>
  );
}
