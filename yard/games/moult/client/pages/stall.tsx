// The dealer's stall: his board, a cord over it, and he with his scales behind it. The cards hang from the cord, each an
// entry cut out of the leaf and as long as its words; relics and jars lie on the board, and what is written of them stands
// under the picture, each under its thing. What she cannot pay for is there in ink, not painted. On a phone the board is a
// swipe down, and a finger shows a thing large and buys nothing (wares.tsx).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { Border } from "../book/Border.tsx";
import { Field } from "../book/Field.tsx";
import { MANNER } from "../book/manner.ts";
import { HAND_CSS, Inked, Letter, Mini, useCard } from "../hand/Entry.tsx";
import { INK } from "../inks.ts";
import { withArt } from "../pack.tsx";
import { Penwork, Slip, nameOf } from "./entry.tsx";
import { upgradeHint } from "./face.tsx";
import { usePace } from "./goes.tsx";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { fieldIn, onPhone, unitOf } from "./page.tsx";

export type Ware = { /** What it is to the run, for its way to where it is kept (goes.tsx). */ readonly id: string; readonly art: string; /** A card's own face. */ readonly face?: CardFace; readonly name: string; readonly says: string; readonly gone: boolean; /** The press that buys it, or nothing where it cannot be had. */ readonly k: ActionKey | null; readonly price: ReactNode; /** The pearls she lacks for it. */ readonly short: number; /** Why it cannot be had, where that is not the price. */ readonly why?: string | undefined };

const PASK = new URL("./pictures/stall/pask.webp", import.meta.url).href, BOARD = new URL("./pictures/stall/board.webp", import.meta.url).href;
const { initial } = MANNER.book;

/** Where all of it stands on the leaf: px of a window of 1728 by 934, and of a phone. `sag`: how far the cord hangs through; `lies`: how high the things on the board are; `most`: the longest a card hangs; `last`: where the last of the cord is, over his head. */
const DESK = { x: 20, y: 8, w: 1506, h: 630, k: 0.8, cord: 48, sag: 13, hangs: 9, first: 62, wide: 222, gap: 9, board: 578, thick: 39, lies: 98, most: 396, peg: 1, pask: { x: 1166, h: 262 }, last: { x: 1262, w: 196 } };
const PHONE = { ...DESK, x: 5, y: 3, w: 720, h: 417, k: 0.5, cord: 21, sag: 6, hangs: 6, first: 18, wide: 135, gap: 5, board: 384, thick: 24, lies: 79, most: 280, peg: 0.62, pask: null, last: null };
/** The leaf these are drawn for, and how much higher the picture gets on a higher one: the cards may hang longer there. */
const LEAF = { w: 1554, h: 902, spare: 150 } as const, PHONE_H = 646;

/** What the cord does when it is lighter by one: how deep it hangs, for how deep it hung, and how far the others swing on it. */
const LIGHTER = { ms: 640, hangs: [1, 0.35, 1.3, 0.8, 1.1, 1], swings: [0, 1.5, -1, 0.5, -0.2, 0] } as const;

export function Stall(props: { readonly box: Props["box"]; readonly act: number; readonly wares: readonly Ware[]; /** How many cards the run has bought here: as one more is, the cord goes up. */ readonly sold: number; /** On a phone: shows one of them large. */ readonly onSee?: (id: string) => void; /** What hangs last on the cord, and whether it still does. */ readonly last?: ReactNode; readonly children?: ReactNode }): ReactNode {
  const { box, wares } = props, phone = onPhone(box), u = phone ? 1 : unitOf(box), at = phone ? PHONE : DESK, of = fieldIn(props.act);
  const px = (n: number): number => Math.round(n * u * 10) / 10, step = at.wide + at.gap, mid = at.x + at.w / 2;
  const more = phone ? 0 : Math.min(LEAF.spare, Math.max(0, box.size.h / u - LEAF.h)), board = at.board + more, edge = 24 * at.k - 1;
  /** How far under its ends the cord hangs at a place. */
  const sags = (x: number): number => at.sag * (1 - ((x - mid) / (at.w / 2)) ** 2);
  const place = (i: number): { readonly left: number; readonly width: number } => ({ left: px(at.first + i * step), width: px(at.wide) });
  const cards = wares.filter((w) => w.face !== undefined), things = wares.filter((w) => w.face === undefined);
  const pegs = [...cards.map((_, i) => at.first + i * step + at.wide / 2), ...(at.last === null || props.last === undefined ? [] : [at.last.x + at.last.w / 2])];
  const all = useRef<HTMLDivElement>(null), pace = usePace(), was = useRef(props.sold);
  useEffect(() => {
    const lighter = props.sold > was.current;
    was.current = props.sold;
    if (!lighter || pace === 0) return;
    for (const el of all.current?.querySelectorAll<HTMLElement>("[data-sags]") ?? []) {
      const sag = Number(el.dataset["sags"]), time = { duration: LIGHTER.ms * pace, easing: "ease-in-out" };
      if (el.classList.contains("m-cord")) el.animate({ transform: LIGHTER.hangs.map((k) => `scaleY(${k})`) }, time);
      else el.animate({ translate: LIGHTER.hangs.map((k) => `0 ${(sag * (k - 1)).toFixed(2)}px`), ...(el.tagName === "DIV" ? { rotate: LIGHTER.swings.map((k) => `${k}deg`) } : {}) }, time);
    }
  }, [props.sold]);
  return (
    <div ref={all} className="m-stall" style={{ height: px(phone ? PHONE_H : LEAF.h + more), ...(phone ? {} : { width: px(LEAF.w), marginLeft: Math.max(0, (box.size.w - px(LEAF.w)) / 2) }), ["--most" as string]: `${px(at.most + more)}px` }}>
      <style>{HAND_CSS}</style>
      <Inked />
      <Bare />
      <div className="b-miniature" aria-hidden="true" style={{ left: px(at.x), top: px(at.y), width: px(at.w), height: px(at.h + more), ["--in" as string]: `${edge * u}px` }}>
        <Field of={of} quiet />
        <Border k={at.k * u} of={of} />
      </div>
      {at.pask !== null && <img className="m-pask" src={PASK} alt="" aria-hidden="true" draggable={false} style={{ left: px(at.pask.x), top: px(board - at.pask.h), height: px(at.pask.h + 4) }} />}
      <div className="m-board" aria-hidden="true" style={{ left: px(at.x + edge), width: px(at.w - 2 * edge), top: px(board), height: px(at.thick), backgroundImage: `url("${BOARD}")` }} />
      <svg className="m-cord" data-sags="" aria-hidden="true" viewBox={`0 0 ${LEAF.w} 100`} style={{ width: px(LEAF.w), height: px(100), transformOrigin: `0 ${px(at.cord)}px` }}>
        {[[phone ? 4 : 6.4, INK.iron] as const, [phone ? 2 : 3.4, CORD] as const].map(([w, c]) => <path key={c} d={`M${at.x + edge} ${at.cord}Q${mid} ${at.cord + 2 * at.sag} ${at.x + at.w - edge} ${at.cord}`} fill="none" stroke={c} strokeWidth={w} />)}
      </svg>
      {cards.map((w, i) => {
        const sag = sags(pegs[i]!);
        return (
          <div key={w.id} className="m-on-cord" data-sags={px(sag)} style={{ ...place(i), top: px(at.cord + sag + at.hangs) }}>
            <Has ware={w} onSee={props.onSee} className="m-hangs">{w.gone ? <span className="m-hung-gone"><Slip /><b>Sold</b></span> : <Hung ware={w} face={withArt(w.face!)} u={phone ? null : u} />}</Has>
          </div>
        );
      })}
      {at.last !== null && props.last !== undefined && <div className="m-on-cord m-hangs-last" data-sags={px(sags(pegs.at(-1)!))} style={{ left: px(at.last.x), width: px(at.last.w), top: px(at.cord + sags(pegs.at(-1)!) + at.hangs) }}>{props.last}</div>}
      {pegs.map((x, i) => (
        <svg key={i} className="m-peg" data-sags={px(sags(x))} aria-hidden="true" viewBox="-8 -16 16 40" style={{ width: px(16 * at.peg), height: px(40 * at.peg), left: px(x - 8 * at.peg), top: px(at.cord + sags(x) - 16 * at.peg) }}><path transform={`rotate(${[-3, 2, 4, -2, 3, -4][i % 6]!})`} d="M-5 -13H5V17L1.5 21V4H-1.5V21L-5 17Z" /></svg>
      ))}
      {things.map((w, i) => (
        <Has key={w.id} ware={w} onSee={props.onSee} className="m-lies" style={{ ...place(i), top: px(board - at.lies) }}>
          {!w.gone && <Lies ware={w} />}
          <span className="m-lies-says">
            {w.gone ? <b className="m-lies-gone">Sold</b> : <><b>{w.name}</b><span data-words="rules"><Words text={w.says} way="mark" /></span>{w.price}</>}
          </span>
        </Has>
      ))}
      {props.children}
    </div>
  );
}
const CORD = "#c9a878";

const paintOf = (w: Ware): "on" | "off" => (w.k === null ? "off" : "on");

/** One of the wares, all of it the press that buys it, or on a phone the press that shows it. */
function Has(props: { readonly ware: Ware; readonly onSee: ((id: string) => void) | undefined; readonly className: string; readonly style?: CSSProperties; readonly children: ReactNode }): ReactNode {
  const { ware: w, onSee } = props, store = useStore(), better = w.face?.upgraded === false;
  const tip = useTipOn({ title: (w.k === null ? undefined : store.nameOf(w.k)) ?? w.name, line: better ? upgradeHint(useForm()) : "", held: "" }, w.says);
  if (onSee !== undefined) return <button type="button" className={`${props.className} m-ware`} style={props.style} data-see={w.k ?? undefined} data-gone={w.gone ? "" : undefined} aria-label={w.gone ? "Sold" : w.name} aria-description={w.says} disabled={w.gone} onClick={() => onSee(w.id)}>{props.children}</button>;
  return <ActionButton actionKey={w.k} tip={w.gone ? null : tip} className={props.className} style={props.style} {...(w.why === undefined ? {} : { reason: w.why })} attrs={w.gone ? { "data-gone": "" } : {}}>{props.children}</ActionButton>;
}

/** A thing as it lies on the board: in ink, and the paint over it if she can have it. */
export const Lies = (props: { readonly ware: Ware }): ReactNode => {
  const art = <Art artKey={props.ware.art} w={200} h={200} fit="contain" />;
  return <span className="m-lies-on" data-goes={props.ware.id} data-paint={paintOf(props.ware)}><span className="h-ink" aria-hidden="true">{art}</span><span className="h-paint">{art}</span></span>;
};

/** A card on the cord. `u`: how large its penwork is drawn, or nothing on a phone, where it has none; `initial`: how large its initial is, px. */
export function Hung(props: { readonly ware: Ware; readonly face: CardFace; readonly u: number | null; readonly initial?: number }): ReactNode {
  const { ware: w, face, u } = props, { flying: _, ...card } = useCard(face), says = useRef<HTMLSpanElement>(null), [ends, setEnds] = useState(250), paint = paintOf(w);
  // The penwork ends where the words do.
  useLayoutEffect(() => {
    const el = says.current;
    if (el === null || u === null) return;
    const read = (): void => setEnds(el.offsetTop + el.offsetHeight);
    read();
    const seen = new ResizeObserver(read);
    seen.observe(el);
    return () => seen.disconnect();
  }, [u]);
  const bar = u === null ? null : <Penwork h={Math.max(90 * u, ends - 60 * u)} k={0.76 * u} colour={initial[face.kind as keyof typeof initial] ?? INK.iron} />;
  return (
    <span {...card} className="h-entry m-hung" data-card-zone="shop" data-goes={w.id} data-paint={paint}>
      <Slip />
      {bar !== null && <span className="m-hung-bar"><span className="h-bar h-ink">{bar}</span><span className="h-bar h-paint">{bar}</span></span>}
      <span className="m-hung-head"><Letter face={face} size={props.initial ?? (u === null ? 30 : 46 * u)} paint={paint === "on"} /><b data-card-name="true">{nameOf(face)}</b></span>
      <Mini face={face} style={{}} />
      <span ref={says} className="m-hung-says" data-words="rules"><Words text={face.text} way="mark" /></span>
      {w.price}
    </span>
  );
}

/** An entry of hers cut in two, as it goes. */
export const Halved = (): ReactNode => (
  <svg className="m-halved" aria-hidden="true" viewBox="0 0 92 96" strokeLinejoin="round" strokeLinecap="round" stroke={INK.iron}>
    <g strokeWidth={2.4} fill={INK.flake}><path d="M8 3L84 2L85 40L70 35L58 43L45 36L30 42L19 36L7 41Z" /><path d="M10 54L21 49L32 55L47 49L60 56L72 48L88 53L87 93L11 94Z" /></g>
    <rect className="m-halved-letter" x={15} y={9} width={20} height={20} strokeWidth={2} />
    <path d="M43 13H75M43 22H67M21 66H77M21 75H73M21 84H60" strokeWidth={2.6} fill="none" />
  </svg>
);

/** A thing not painted yet: its place in the field is bare skin, and on that is its contour in ink. */
const Bare = (): ReactNode => (
  <svg aria-hidden="true" width={0} height={0} style={{ position: "absolute" }}>
    <filter id="m-bare" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feFlood floodColor={INK.flake} /><feComposite in2="SourceAlpha" operator="in" result="skin" />
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .2 .3 .5 0 0" result="light" />
      <feGaussianBlur in="light" stdDeviation="1.6" /><feComposite in2="light" operator="arithmetic" k2={1} k3={-1} />
      <feColorMatrix values={`${IRON} 0 0 0 12 -.42`} /><feComposite in2="SourceAlpha" operator="in" result="line" />
      <feColorMatrix in="light" values={`${IRON} 0 0 0 -3 .8`} /><feComposite in2="SourceAlpha" operator="in" result="wash" />
      <feMerge><feMergeNode in="skin" /><feMergeNode in="wash" /><feMergeNode in="line" /></feMerge>
    </filter>
  </svg>
);
const IRON = "0 0 0 0 .165  0 0 0 0 .11  0 0 0 0 .075 ";
