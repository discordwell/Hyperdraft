// The dealer's stall: his board, a cord over it, and he with his scales behind it. The cards hang from the cord, each an
// entry cut out of the leaf and as long as its words; relics and jars lie on the board, each with its price on the edge of the board,
// and say what they do where they are pointed at (the owner, 2026-12-23: "an icon with numbers is all you need"). What she cannot
// pay for is there in ink, not painted. On a phone the board is a swipe down, and a finger shows a thing large and buys nothing (wares.tsx).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { CardWorksWith, WorksWith } from "../../../../packages/shell/src/ui/WorksWith.tsx";
import { Border } from "../book/Border.tsx";
import { Field } from "../book/Field.tsx";
import { MANNER } from "../book/manner.ts";
import { HAND_CSS, Inked, Letter, Mini, useCard } from "../hand/Entry.tsx";
import { INK } from "../inks.ts";
import { underRelics, withArt } from "../pack.tsx";
import { saidOf } from "../without.ts";
import { Bare, Named, Penwork, Slip, nameOf } from "./entry.tsx";
import { usePace, usePays } from "./goes.tsx";
import { Lively } from "./lively.tsx";
import { LIVES, PAID } from "./lives.ts";
import { Marked } from "./marked.tsx";
import { useHeld } from "./held.ts";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { fieldIn, onPhone, roomOf, unitOf } from "./page.tsx";
import { takesPearls } from "./paying.ts";

export type Ware = { /** What it is to the run, for its way to where it is kept (goes.tsx). */ readonly id: string; readonly art: string; /** A card's own face. */ readonly face?: CardFace; /** Of a card, her relics: they change what it says. */ readonly relics?: readonly string[]; readonly name: string; readonly says: string; readonly gone: boolean; /** The press that buys it, or nothing where it cannot be had. */ readonly k: ActionKey | null; readonly price: ReactNode; /** The pearls she lacks for it. */ readonly short: number; /** Why it cannot be had, where that is not the price. */ readonly why?: string | undefined };

const PASK = new URL("./pictures/stall/pask.webp", import.meta.url).href, BOARD = new URL("./pictures/stall/board.webp", import.meta.url).href;
/** How wide he is for his height. */
const PASK_SHAPE = 632 / 473;
const { initial } = MANNER.book;

/** Where all of it stands on the leaf: px of a window of 1728 by 934, and of a phone. `sag`: how far the cord hangs through; `lies`: how high the things on the board are; `most`: the longest a card hangs; `last`: where the last of the cord is, over his head; `pask`: his fist ends with the frame, or it lies over the tabs (three players, 2026-12-27). */
const DESK = { x: 20, y: 8, w: 1506, h: 764, k: 0.8, cord: 48, sag: 13, hangs: 9, first: 62, wide: 222, gap: 9, board: 712, thick: 39, lies: 142, most: 484, peg: 1, pask: { x: 1122, h: 298 }, last: { x: 1262, w: 196 } };
const PHONE = { ...DESK, x: 5, y: 3, w: 720, h: 417, k: 0.5, cord: 21, sag: 6, hangs: 6, first: 18, wide: 135, gap: 5, board: 384, thick: 24, lies: 79, most: 280, peg: 0.62, pask: null, last: null };
/** The leaf these are drawn for, and how much higher the picture gets on a higher one: the cards may hang longer there. */
const LEAF = { w: 1554, h: 902, spare: 150 } as const, PHONE_H = 424;
/** On a phone less wide than that the five stand closer, clear of the tabs: at 667 px the fifth card hung behind them. */
const TABS = 5, HANG = 5, NARROW = 125;
const phoneAt = (room: number): typeof PHONE => {
  const w = Math.min(PHONE.w, room - TABS), margin = PHONE.first - PHONE.x;
  return w === PHONE.w ? PHONE : { ...PHONE, w, wide: Math.min(PHONE.wide, Math.floor((w - 2 * margin - (HANG - 1) * PHONE.gap) / HANG)) };
};
/** How high his counter is under it on a phone, px: over it is either all that hangs or all that lies on the board. */
export const COUNTER = 51;

/** On a phone's cord: how high a card's head is, its price with what is over and under it, and the least of its miniature; a line of its words, and how wide a letter, in their own size. */
const HUNG = { head: 30, price: 44, mini: 30, line: 1.12, letter: 0.5 } as const;
/** On a low phone a long card's price hung behind the counter (2026-12-24): it goes without its miniature there, and where that is not enough its words end early. A press shows all of it. */
export function hungLow(letters: number, wide: number, most: number): { readonly bare: boolean; readonly lines: number | null } {
  const narrow = wide < NARROW, px = narrow ? 13.5 : 15, lines = Math.ceil((letters * HUNG.letter * px) / (wide - (narrow ? 11 : 15))), left = most - HUNG.head - HUNG.price, fits = Math.floor(left / (HUNG.line * px));
  return { bare: lines * HUNG.line * px + HUNG.mini > left, lines: lines > fits ? fits : null };
}

/** How one sees what a card becomes: with a finger it is there already, since what opened its words was a hold (ui/Tip.tsx). */
const upgradeHint = (form: string): string => (form === "phone" ? "" : "Right-click to see it upgraded.");

/** What the cord does when it is lighter by one: how deep it hangs, for how deep it hung, and how far the others swing on it. */
const LIGHTER = { ms: 640, hangs: [1, 0.35, 1.3, 0.8, 1.1, 1], swings: [0, 1.5, -1, 0.5, -0.2, 0] } as const;

export function Stall(props: { readonly box: Props["box"]; readonly act: number; readonly wares: readonly Ware[]; /** How many cards the run has bought here: as one more is, the cord goes up. */ readonly sold: number; /** The pearls that go to him for one of them, while it goes to her. */ readonly paid: number; /** On a phone: shows one of them large. */ readonly onSee?: (id: string) => void; /** What hangs last on the cord, and whether it still does. */ readonly last?: ReactNode; readonly children?: ReactNode }): ReactNode {
  const { box, wares } = props, phone = onPhone(box), u = phone ? 1 : unitOf(box), at = phone ? phoneAt(roomOf(box).w) : DESK, of = fieldIn(props.act);
  const px = (n: number): number => Math.round(n * u * 10) / 10, step = at.wide + at.gap, mid = at.x + at.w / 2;
  const seen = roomOf(box).h - COUNTER, most = px(phone ? seen - at.cord - at.sag - at.hangs - 5 : at.most), more = phone ? Math.max(0, seen + at.lies - at.board) : Math.min(LEAF.spare, Math.max(0, box.size.h / u - LEAF.h)), board = at.board + more, edge = 24 * at.k - 1;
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
    <div ref={all} className="m-stall" data-narrow={at.wide < NARROW ? "" : undefined} style={{ height: px((phone ? PHONE_H : LEAF.h) + more), ...(phone ? {} : { width: px(LEAF.w), marginLeft: Math.max(0, (box.size.w - px(LEAF.w)) / 2) }), ["--most" as string]: `${most + (phone ? 0 : px(more))}px` }}>
      <style>{HAND_CSS}</style>
      <Inked />
      <Bare />
      <div className="b-miniature" aria-hidden="true" style={{ left: px(at.x), top: px(at.y), width: px(at.w), height: px(at.h + more), ["--in" as string]: `${edge * u}px` }}>
        <Field of={of} quiet />
        <Border k={at.k * u} of={of} />
      </div>
      {at.pask !== null && <Pask paid={props.paid} w={px((at.pask.h + 4) * PASK_SHAPE)} h={px(at.pask.h + 4)} left={px(at.pask.x)} top={px(board - at.pask.h)} />}
      <div className="m-board" aria-hidden="true" style={{ left: px(at.x + edge), width: px(at.w - 2 * edge), top: px(board), height: px(at.thick), backgroundImage: `url("${BOARD}")` }} />
      <svg className="m-cord" data-sags="" aria-hidden="true" viewBox={`0 0 ${at.x + at.w} 100`} style={{ width: px(at.x + at.w), height: px(100), transformOrigin: `0 ${px(at.cord)}px` }}>
        {[[phone ? 4 : 6.4, INK.iron] as const, [phone ? 2 : 3.4, CORD] as const].map(([w, c]) => <path key={c} d={`M${at.x + edge} ${at.cord}Q${mid} ${at.cord + 2 * at.sag} ${at.x + at.w - edge} ${at.cord}`} fill="none" stroke={c} strokeWidth={w} />)}
      </svg>
      {cards.map((w, i) => {
        const sag = sags(pegs[i]!);
        return (
          <div key={w.id} className="m-on-cord" data-sags={px(sag)} style={{ ...place(i), top: px(at.cord + sag + at.hangs) }}>
            <Has ware={w} onSee={props.onSee} className="m-hangs">{w.gone ? <span className="m-hung-gone"><Slip /><b>Sold</b></span> : <Hung ware={w} face={withArt(w.face!)} u={phone ? null : u} {...(phone ? { low: hungLow(w.face!.text.length, px(at.wide), most) } : {})} />}</Has>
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
            <Slip />
            {w.gone ? <b className="m-lies-gone">Sold</b> : w.price}
          </span>
        </Has>
      ))}
      {props.children}
    </div>
  );
}
const CORD = "#c9a878";

/** The dealer, with his balance. What she pays drops into the cuirass that hangs on it, and he takes the weight and nods. `paid`: the pearls that go to him now. */
function Pask(props: { readonly paid: number; readonly w: number; readonly h: number; readonly left: number; readonly top: number }): ReactNode {
  const { limbs } = LIVES["stall/pask"]!, into = useRef<HTMLElement>(null), [got, setGot] = useState<typeof PAID | null>(null);
  useLayoutEffect(() => { takesPearls(true); return () => takesPearls(false); }, []);
  usePays(into, props.paid, () => setGot({ does: Object.fromEntries(Object.entries(PAID.does).map(([id, m]) => [id, { ...m! }])), whole: { ...PAID.whole } }));
  return (
    <div className="m-pask" aria-hidden="true" style={{ left: props.left, top: props.top, width: props.w, height: props.h }}>
      <Lively of="stall/pask" shape={PASK_SHAPE} url={PASK} w={props.w} limbs={limbs!} does={got?.does} whole={got?.whole} />
      <i ref={into} />
    </div>
  );
}

const paintOf = (w: Ware): "on" | "off" => (w.k === null ? "off" : "on");

type Placed = { readonly ware: Ware; readonly className: string; readonly style?: CSSProperties; readonly children: ReactNode };
/** One of the wares: all of it the press that buys it, or on a phone the press that shows it. */
const Has = ({ onSee, ...rest }: Placed & { readonly onSee: ((id: string) => void) | undefined }): ReactNode => onSee === undefined ? <Buys {...rest} /> : <Shows {...rest} onSee={onSee} />;
function Buys(props: Placed): ReactNode {
  const { ware: w } = props, store = useStore(), better = w.face?.upgraded === false;
  // Half of its words were gone, and nothing said that a relic of hers takes them (a player, 2026-12-27).
  const { by, printed } = w.face === undefined ? { by: [], printed: "" } : underRelics(w.face, w.relics ?? []), lacks = by.length === 0 ? "" : saidOf({ by, says: printed });
  const tip = useTipOn({ title: (w.k === null ? undefined : store.nameOf(w.k)) ?? w.name, line: w.face === undefined ? [w.says, w.why].filter(Boolean).join(" ") : [lacks, better ? upgradeHint(useForm()) : ""].filter(Boolean).join(" "), held: "" }, w.says);
  return <ActionButton actionKey={w.k} tip={w.gone ? null : tip} className={props.className} style={props.style} {...(w.why === undefined ? {} : { reason: w.why })} attrs={w.gone ? { "data-gone": "" } : {}}>{props.children}</ActionButton>;
}
function Shows(props: Placed & { readonly onSee: (id: string) => void }): ReactNode {
  const { ware: w, onSee } = props, shows = (): void => onSee(w.id), held = useHeld(shows);
  return <button type="button" className={`${props.className} m-ware`} style={props.style} data-see={w.k ?? undefined} data-gone={w.gone ? "" : undefined} aria-label={w.gone ? "Sold" : w.name} aria-description={w.says} disabled={w.gone} onClick={shows} {...held}>{props.children}</button>;
}

/** A thing as it lies on the board: in ink, and the paint over it if she can have it. */
export const Lies = (props: { readonly ware: Ware }): ReactNode => {
  const art = <Art artKey={props.ware.art} w={200} h={200} fit="contain" />;
  return <span className="m-lies-on" data-goes={props.ware.id} data-paint={paintOf(props.ware)}><span className="h-ink" aria-hidden="true">{art}</span><span className="h-paint">{art}</span><WorksWith thing={{ name: props.ware.name, text: props.ware.says }} style={{ inset: "0 0 auto auto" }} /></span>;
};

/** A card on the cord. `u`: how large its penwork is drawn, or nothing on a phone, where it has none; `initial`: how large its initial is, px. */
export function Hung(props: { readonly ware: Ware; readonly face: CardFace; readonly u: number | null; readonly initial?: number; readonly low?: ReturnType<typeof hungLow> }): ReactNode {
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
      <span className="m-hung-head"><Letter face={face} size={props.initial ?? (u === null ? 30 : 46 * u)} paint={paint === "on"} /><b data-card-name="true"><span><Named face={face} /></span></b></span>
      {props.low?.bare !== true && <Mini face={face} style={{}} />}
      <span ref={says} className="m-hung-says" data-words="rules" style={props.low?.lines == null ? undefined : { display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: props.low.lines, overflow: "hidden" }}><Marked text={face.text} /></span>
      {w.price}
      <CardWorksWith face={face} zone="shop" />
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

