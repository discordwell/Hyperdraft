// A card is practised (the den's practice, the cleaners' and an Unknown's: rest.tsx, practise.tsx, stops.tsx). Her gang lies on
// the broad stones of the yard (slab.tsx), each with all the words it would have, the new ones marked, so the whole gang is
// read with nobody pointing; there may be more of them than the page holds, and then they slide. Beside them, always in the
// same place and never over them, stands the one pointed at: what it is now, the hoop it goes through, and what it is on the
// other side (the owner, 2026-12-23: "seeing the list of cards (e.g. when to upgrade) just doesn't work very well"). A press
// on one, or on its two cards, practises it; a finger's first touch shows it. Nobody is chosen: the first is only shown first.
// Where an Unknown asks which of hers is given away, the same stones lie there, and the one card beside them.

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Send, Settings, Size } from "../../../packages/shell/src/game.ts";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { besideThe, faceOf, upgradesOf } from "./cards.tsx";
import { DECK_WORDS, StaysHome, inOrder } from "./deck.tsx";
import { CARD_SHAPE, DRAWN, Face } from "./large.tsx";
import { DRAWINGS } from "./later.tsx";
import { called, useCardTip } from "./meant.ts";
import { paceOf } from "./pace.ts";
import type { Model, PgFace, Shape } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
import { SLAB_CSS, SLAB_LEAST, Slab } from "./slab.tsx";
import { footTaken } from "./stays.tsx";
import type { StepCard, StopLayout } from "./stops.tsx";
import { StopPage, stopLayout } from "./stops.tsx";

/** One of hers who can be chosen: what it is, what it becomes where it is practised, and the key that makes it so, null where it cannot be pressed now. */
type Learner = { readonly was: CardView; readonly up: PgFace | null; readonly k: ActionKey | null };
/** The cards a hub's practice names, each with what it becomes; none for one that becomes nothing. */
export const learners = (cards: readonly StepCard[]): readonly Learner[] =>
  cards.flatMap((c): Learner[] => {
    const up = upgradesOf(faceOf(c.face, c.uid))?.[0];
    return up === undefined ? [] : [{ was: c.face as CardView, up, k: c.key }];
  });

/** The cards of a step that takes one of hers away. */
export const leavers = (cards: readonly StepCard[]): readonly Learner[] => cards.map((c) => ({ was: c.face as CardView, up: null, k: c.key }));

/** One kind of card on the stones, by the one of it that is chosen, and how many of it are in her deck. */
type Kind = Learner & { readonly n: number };
/**
 * One of each kind, and how many of it she has: three Rockfish are one stone (2026-12-23). Counted in her deck, since the
 * cleaners name one of each already. One that differs from its like (a Greenland Shark grown for the run) is a kind of its
 * own. Of its kind the one that goes down: what is practised at home goes down with nobody. So those at home stand last:
 * a player's page opened on a card they had left at home, shown large (2026-12-27).
 */
export function kindsOf(all: readonly Learner[], deck: readonly CardView[], home: (uid: number) => boolean): readonly Kind[] {
  const kindOf = (c: CardView): string => JSON.stringify(faceOf(c, 0));
  const kinds = new Map<string, Learner>();
  for (const x of all) {
    const had = kinds.get(kindOf(x.was));
    if (had === undefined || (home(had.was.uid) && !home(x.was.uid))) kinds.set(kindOf(x.was), x);
  }
  const has = deck.map(kindOf);
  return [...kinds].map(([kind, x]) => ({ ...x, n: has.filter((k) => k === kind).length })).sort((a, b) => Number(home(a.was.uid)) - Number(home(b.was.uid)) || inOrder(a.was, b.was));
}

/** How wide a stone is wanted, and at the most; from one to the next, and how high most of them are. */
const STONE = { wide: 400, most: 460, gap: 8, high: 118 } as const;
/** The two cards at the largest and the least, the hoop between them as a share of their height, and the water between them and the stones. */
const PAIR = { most: 410, least: 320, hoop: 0.36, beside: 30 } as const;
/** The same on a phone, where the stones lie in one row down the page. */
const PHONE_PAIR = { most: 240, hoop: 0.2, beside: 12 } as const;
/** Room at the stones' right edge for the bar they slide by. */
const BAR = 12;
/** How long a pointer rests on one before it comes up, once one is up: the way from it to its cards leads over others. */
const RESTS = 70;
/** ms at Normal. */
const COMES = 240;

export type YardLay = { readonly across: number; readonly every: number; readonly high: number };
/**
 * How `n` of them lie in a room `w` by `h` beside the one shown, which is `cards` cards: in as few columns as they are all
 * seen in. More than two only where each has its full width: narrower, they were read in six short lines each, and no more
 * of them were seen.
 */
function yardLay(n: number, w: number, h: number, { phone = false, cards = 2 }: { readonly phone?: boolean; readonly cards?: 1 | 2 } = {}): YardLay {
  const of = phone ? PHONE_PAIR : PAIR;
  const shape = cards === 1 ? CARD_SHAPE : 2 * CARD_SHAPE + of.hoop;
  const left = w - of.beside - BAR;
  if (phone) {
    const high = Math.min(of.most, h);
    return { across: 1, every: Math.floor(left - high * shape), high };
  }
  const fit = (each: number): number => Math.floor((left - PAIR.least * shape + STONE.gap) / (each + STONE.gap));
  const down = Math.max(1, Math.floor((h + STONE.gap) / (STONE.high + STONE.gap)));
  const across = Math.max(1, Math.min(Math.ceil(n / down), Math.max(fit(STONE.wide), Math.min(2, fit(SLAB_LEAST)))));
  const high = Math.round(Math.max(PAIR.least, Math.min(PAIR.most, (left - across * (STONE.wide + STONE.gap)) / shape)));
  return { across, every: Math.min(STONE.most, Math.floor((left - high * shape + STONE.gap) / across) - STONE.gap), high };
}

const CSS = `
[data-yard] [data-learner] { position: relative; }
[data-yard] [data-learner] > button { display: block; width: 100%; height: 100%; padding: 0; border: none; background: none; min-width: 0; min-height: 0; color: var(--paper); text-transform: none; outline: none; }
[data-yard] [data-slab] > * { transition: transform 170ms cubic-bezier(.3,1.5,.5,1), filter 120ms; }
[data-yard] [data-slab] > img { filter: brightness(.92); }
[data-yard] [data-up] [data-slab] > img { filter: none; }
[data-yard] [data-up] [data-slab] > [data-lifts] { transform: translateY(-4px) scale(1.2); }
[data-yard] [data-up] [data-slab][data-small] > [data-lifts] { transform: scale(1.08); }
[data-yard] [data-learner] > button:active [data-slab] > * { transform: translateY(2px); transition-duration: 60ms; }
[data-yard] [data-stones] { display: grid; overflow-y: auto; overflow-x: hidden; scrollbar-width: thin; scrollbar-color: var(--line) transparent; overscroll-behavior: contain; }
[data-yard] [data-learner] > button:focus-visible [data-slab-name] { text-decoration: underline 2px; text-underline-offset: 3px; }
[data-yard] .yard-pair { cursor: pointer; }
[data-yard] [data-was] .card-new { background: var(--yard-goes); box-shadow: 0 0 0 2px var(--yard-goes); --yard-goes: color-mix(in srgb, var(--ink) 15%, transparent); }
[data-yard] button[data-learner]:hover:not(:focus-visible) { outline: none; }
[data-yard="still"] * { transition: none !important; }
@keyframes yard-was { from { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.2); } 45% { opacity: 1; } }
@keyframes yard-up { from { opacity: 0; transform: translateX(-46%) scale(.86); } 30% { opacity: 0; } }
@keyframes yard-hoop { from { opacity: 0; transform: scale(.8) rotate(9deg); } }
[data-yard="alive"] [data-was] { animation: yard-was var(--ms) cubic-bezier(.2,.85,.3,1) backwards; }
[data-yard="alive"] [data-becomes] { animation: yard-up calc(var(--ms) * 1.35) cubic-bezier(.2,.85,.3,1) backwards; }
[data-yard="alive"] [data-hoop] { animation: yard-hoop var(--ms) cubic-bezier(.3,1.4,.5,1) backwards; }
`;

const vars = (o: Readonly<Record<string, string>>): CSSProperties => o as CSSProperties;

/** One of a desk's two cards, saying what its own words mean; a press on it is the pair's. */
function Side(props: { readonly name: "was" | "becomes"; readonly of: Learner; readonly text: string; readonly children: ReactNode }) {
  const { was } = props.of;
  const tip = useCardTip({ card: was.card, name: was.name, tier: props.name === "was" ? was.tier : was.tier + 1, text: props.text }, { acts: true, focusable: false });
  return <span {...tip} {...{ [`data-${props.name}`]: "" }} style={{ position: "relative", display: "flex" }}>{props.children}</span>;
}

/**
 * On a phone, the green arrow that makes it so: a tap on a stone only shows it. One tap had practised the card that was shown
 * already, a tap on the next only showed that, and nothing said which of the two a tap would do (by hand, 2026-12-27).
 */
const Makes = () => <span className="display" data-makes="" style={{ position: "relative", display: "grid", placeItems: "center", width: 40, height: 40, borderRadius: "50%", background: "var(--game-glow)", color: "var(--ink)", border: "2.5px solid var(--ink)", boxShadow: "0 0 0 2px var(--game-glow), 0 0 14px var(--game-glow)", fontSize: 24, lineHeight: 1 }}>→</span>;

/** What it is, the hoop, and what it becomes. */
function Two(props: { readonly of: Learner & { readonly up: PgFace }; readonly high: number; readonly zone: string; readonly act: number; readonly phone: boolean }) {
  const { of, high, zone, phone } = props;
  const { it } = useLater(DRAWINGS);
  const drawn = phone ? 1 : DRAWN, room = Math.round(high * (phone ? PHONE_PAIR : PAIR).hoop), ry = Math.round(high * 0.27), rx = Math.round(ry * 0.3);
  return (
    <>
      <Side name="was" of={of} text={of.was.text}><Face face={besideThe(faceOf(of.was, of.was.uid), of.up)} high={high} zone={zone} drawn={drawn} /></Side>
      <span aria-hidden="true" style={{ position: "relative", flex: "none", display: "grid", placeItems: "center", width: room, height: 2 * ry + 20 }}>
        {!phone && it !== null && <span data-hoop="" style={{ position: "absolute", left: "50%", top: "50%", width: 2 * rx + 20, height: 2 * ry + 20, marginLeft: -rx - 10, marginTop: -ry - 10 }} dangerouslySetInnerHTML={{ __html: it.hoopArt(props.act, rx * 2, ry * 2, false) + `<i style="position:absolute;inset:0">${it.hoopArt(props.act, rx * 2, ry * 2, true)}</i>` }} />}
        {phone ? <Makes /> : <span className="display" style={{ position: "relative", fontSize: 52, lineHeight: 1, WebkitTextStroke: "7px var(--ink)", paintOrder: "stroke fill" }}>→</span>}
      </span>
      <Side name="becomes" of={of} text={of.up.text}>
        <StaysHome uid={of.was.uid} />
        <Face face={besideThe(of.up, of.was)} high={high} drawn={drawn} />
      </Side>
    </>
  );
}

/** What a page says over its yard, and what stands at its foot. */
type YardPage = {
  readonly m: Model;
  readonly box: DesignBox;
  readonly send: Send<Shape>;
  readonly region: string;
  readonly zone: string;
  readonly all: readonly Learner[];
  /** The page's title and what is said under it, `under` px of that. */
  readonly title: ReactNode;
  readonly under: number;
  /** The way back, and what else can be done here. */
  readonly foot: ReactNode | null;
} & Pick<Parameters<typeof StopPage>[0], "behind" | "met">;

export function YardPage(props: YardPage) {
  const { m, box, send, region, zone, title, under, foot, behind, met } = props;
  const o = pageObs(m)!;
  const home = new Set((o.deck?.cards ?? []).flatMap((c) => (c.home ? [c.uid] : [])));
  const all = kindsOf(props.all, o.run.deck, (uid) => home.has(uid));
  const act = o.run.act;
  const page = { m, box, send, region, ...(behind === undefined ? {} : { behind }) };
  // The sand at the page's foot, where she is asked who stays home, covers none of them.
  const stones = (l: StopLayout, over: number) => {
    const sand = Math.max(0, footTaken(m, box) - (box.size.h - l.body.y - l.body.h));
    const room = { w: l.body.w - 2 * (l.pad + l.side), h: l.list.h - 2 * l.pad - over - sand };
    return all.length > 0 && <Stones all={all} home={(uid) => home.has(uid)} zone={zone} act={act} room={room} sand={sand} settings={m.shell.settings} phone={box.form === "phone"} />;
  };
  if (box.form !== "phone") {
    const l = stopLayout(box, foot !== null);
    return <StopPage {...page} {...(met === undefined ? {} : { met })} head={title} foot={foot}>{stones(l, l.head + l.gap + under)}</StopPage>;
  }
  // A phone's title stands in the foot, as the cleaners' does, also where the page it is of has none (an Unknown's).
  const l = stopLayout(box, true);
  return (
    <StopPage {...page} {...(met === undefined ? {} : { met: { ...met, words: l.body } })} head={null} foot={<>{title}{foot}</>}>
      {stones(l, 0)}
    </StopPage>
  );
}

function Stones(props: { readonly all: readonly Kind[]; /** Whether one stays home. */ readonly home: (uid: number) => boolean; readonly zone: string; readonly act: number; /** The room for them, and how much of the page under it the sand has. */ readonly room: Size; readonly sand: number; readonly settings: Pick<Settings, "motion" | "speed">; readonly phone: boolean }) {
  const { all, home, zone, act, room, sand, settings, phone } = props;
  const [shown, show] = useState<number | null>(null);
  const up = all.find((x) => x.was.uid === shown) ?? all[0]!;
  const lay = yardLay(all.length, room.w, room.h, { phone, cards: up.up === null ? 1 : 2 });
  const pace = paceOf(settings);
  const gang = useRef<HTMLDivElement>(null);
  const pair = useRef<HTMLDivElement>(null);
  const rests = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(rests.current), []);
  const points = (uid: number, soon: boolean): void => {
    clearTimeout(rests.current);
    if (soon) show(uid);
    else rests.current = setTimeout(() => show(uid), RESTS);
  };
  const lifted = () => gang.current?.querySelector<HTMLElement>("[data-up]") ?? null;
  // The two cards come from where the one that is up lies, in the page's own px.
  useLayoutEffect(() => {
    const from = lifted()?.getBoundingClientRect(), to = pair.current;
    if (from === undefined || to === null) return;
    const at = to.getBoundingClientRect(), px = at.width / Math.max(1, to.offsetWidth);
    to.style.setProperty("--dx", `${Math.round((from.left + 50 * px - at.left - at.width * 0.2) / px)}px`);
    to.style.setProperty("--dy", `${Math.round((from.top + from.height / 2 - at.top - at.height / 2) / px)}px`);
  }, [up.was.uid]);
  // A finger on one shows it, and the arrow or the cards themselves practise it; one that slides the stones along shows none.
  const finger = useRef(false);
  return (
    <div data-yard={pace === 0 ? "still" : "alive"} className="row" style={{ width: "100%", height: room.h, marginBottom: sand, alignItems: "center", justifyContent: "center", flexWrap: "nowrap", gap: (phone ? PHONE_PAIR : PAIR).beside, ...vars({ "--ms": `${Math.round(COMES * pace)}ms` }) }}>
      <style>{CSS + SLAB_CSS}</style>
      <div
        key={up.was.uid}
        ref={pair}
        data-pair={up.was.uid}
        className="yard-pair row"
        onClick={() => { finger.current = false; lifted()?.querySelector("button")?.click(); }}
        onWheel={(e) => void gang.current?.scrollBy({ top: e.deltaY })}
        style={{ flex: "none", alignItems: "center", justifyContent: "center", gap: 0, flexWrap: "nowrap" }}
      >
        {up.up === null ? (
          <>
            <Side name="was" of={up} text={up.was.text}><StaysHome uid={up.was.uid} /><Face face={faceOf(up.was, up.was.uid)} high={lay.high} zone={zone} drawn={phone ? 1 : DRAWN} /></Side>
            {phone && <span aria-hidden="true" style={{ flex: "none", width: 0, position: "relative", zIndex: 3 }}><span style={{ position: "absolute", left: -22, top: -20 }}><Makes /></span></span>}
          </>
        ) : (
          <Two of={{ ...up, up: up.up }} high={lay.high} zone={zone} act={act} phone={phone} />
        )}
      </div>
      <div data-zone={zone} className="col" style={{ flex: "none", maxHeight: "100%", gap: 0 }}>
        <div ref={gang} data-stones="" style={{ gridTemplateColumns: `repeat(${lay.across}, ${lay.every}px)`, gap: STONE.gap, paddingRight: BAR, minHeight: 0 }}>
          {all.map((x, i) => {
            const uid = x.was.uid as number;
            return (
              <span
                key={uid}
                data-learner={uid}
                {...(x === up ? { "data-up": "" } : {})}
                onPointerEnter={(e: ReactPointerEvent) => e.pointerType !== "touch" && points(uid, shown === null)}
                onPointerLeave={() => clearTimeout(rests.current)}
                onFocus={() => !finger.current && points(uid, true)}
                onPointerDownCapture={(e) => { finger.current = e.pointerType === "touch"; if (!finger.current) points(uid, true); }}
                onClickCapture={(e) => { if (finger.current) { e.stopPropagation(); show(uid); } finger.current = false; }}
              >
                <ActionButton actionKey={x.k} tip={null}>
                  <Slab face={x.up === null ? faceOf(x.was, uid) : besideThe(x.up, x.was)} name={DECK_WORDS.kind(called(x.was), x.n)} act={act} w={lay.every} seed={i} small={phone} {...(home(uid) ? { note: DECK_WORDS.home } : {})} />
                </ActionButton>
              </span>
            );
          })}
        </div>
        <ScrollMore list={gang} name="yard" bare />
      </div>
    </div>
  );
}
