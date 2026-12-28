// Her own deck laid out on the flatcar close by, a card of each kind once with how many there are of it: to have one
// taken or sold at the Cash Cow's (outs.tsx), to give one at a stop (stop.tsx), and to make one better in the engine shed
// (shed.tsx). near.ts says where everything stands: up to seven in a row (six before the lever), then two rows of them, then rows that roll.
//
// Where a card leaves the deck a press picks it: it comes forward, and on the deck's edge under it stands the one button
// that takes it, with what it costs or pays. A press beside it, Escape or BACK takes nothing (LN539, the owner,
// 2026-12-19: "card removal (should only show your deck when you click and should allow you to back out)"). In the shed a
// press is the work itself, as ever.

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { CardFaceView } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, DesignBox, Rect } from "../../../packages/shell/src/game.ts";
import { WAY_BACK } from "../../../packages/shell/src/page.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card, RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { swallowAgain, useOpenedByPress } from "../../../packages/shell/src/ui/click.ts";
import { useEscape } from "../../../packages/shell/src/ui/escape.ts";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { TAP_WHOLE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { paceOf, usePutBack } from "./going.ts";
import { keysLost, keysTo, useKeysGoOn } from "./keys.ts";
import { BerthMark, BillOn } from "./marks.tsx";
import { Count, CutTitle, Tag, press } from "./kit.tsx";
import type { BenchFor, BenchLay } from "./near.ts";
import { benchLay, middleIn } from "./near.ts";
import { NearCar, Reach, Rolls, WARE, comeTo, placed, useArrives } from "./near.tsx";
import type { LtObs, Model } from "./shape.tsx";
import { faceOf, pageObs } from "./shape.tsx";
import { asTextTo } from "./text.ts";
import { TrainSaid } from "./train-said.tsx";
import { brought } from "./way.tsx";

/** What a thing pays, on its foot. */
export const PaysTag = (props: { readonly text: string }) => (
  <Tag>
    <Glyph name="gold" style={{ width: ".85em", height: ".85em" }} />
    {props.text}
  </Tag>
);

/** One kind laid out. */
export type Laid = {
  /** The copy that is pressed for all of them. A fitting, which has no uid, is numbered under 0 (stop.tsx `givenUid`). */
  readonly uid: number;
  readonly n: number;
  readonly face: CardFace;
  /** The act on it, or null for one that stays as it is, which says `why`. */
  readonly key: ActionKey | null;
  readonly why?: string | undefined;
  /** What stands on its foot at rest: what she pays for it. */
  readonly foot?: ReactNode;
  /**
   * Once it is picked: the button's words with what it costs or pays, what comes of a press on it, said on the button, and
   * what else comes of it that no sign says, under the page's title. Regression (strangers' runs, 2026-12-24): "Gone for
   * good." stood under the title as soon as a card was picked, and they left believing that one press had taken it out.
   */
  readonly take?: { readonly word: string; readonly price: ReactNode; readonly gone: string; readonly also?: string };
  readonly berth?: number | undefined;
  readonly billed?: boolean;
};

/** What makes two cards of the deck copies: the same card at the same tier, the same face, riding the same Berth, with or without his bill. */
const copyOf = (c: CardFaceView, berth: number | undefined, billed = false): string => JSON.stringify([c.card, c.name, c.text, c.cost, c.tierMark.word, c.tierMark.plus, berth ?? null, billed]);

/** The flatcar a card of the deck rides as a Berth's card, by its uid, or undefined. */
export const berthOfCard = (o: Pick<LtObs, "berths"> | null, uid: number): number | undefined => o?.berths?.find((b) => b.card === uid)?.flatcar;

/**
 * The cards `uids` name, grouped by what they are: the uids of each kind's copies. The kinds stand in the one order her
 * deck has wherever it is laid out, whole or in part: by the first copy of each in the deck itself.
 * Regression (a stranger's look, 2026-12-24): what she could sell stood best first, what could be taken out before what
 * could not, and her deck's own page as it was built, so the same card was looked for in three places.
 */
export function kindsOf(o: Pick<LtObs, "berths" | "billed" | "inner">, uids: readonly number[]): readonly (readonly number[])[] {
  const asked = new Set(uids);
  const out = new Map<string, number[]>();
  for (const c of o.inner.run.deck) {
    const uid = c.uid as unknown as number;
    const id = copyOf(c, berthOfCard(o, uid), o.billed?.includes(uid) === true);
    const kind = out.get(id) ?? [];
    if (!out.has(id)) out.set(id, kind);
    if (asked.has(uid)) kind.push(uid);
  }
  return [...out.values()].filter((kind) => kind.length > 0);
}

/** The copy pressed for `uid` where `uids` are laid out: the last of its kind. */
export const pressedFor = (o: Pick<LtObs, "berths" | "billed" | "inner">, uids: readonly number[], uid: number): number => kindsOf(o, uids).find((k) => k.includes(uid))?.at(-1) ?? uid;

export function Bench(props: {
  readonly model: Model;
  readonly box: DesignBox;
  readonly what: BenchFor;
  readonly zone: string;
  readonly title: string;
  /** Beside the title: what taking one costs. */
  readonly price?: ReactNode;
  /** Under the title while nothing is picked. */
  readonly under?: string | undefined;
  readonly things: readonly Laid[];
  /** The way back with nothing taken, or a step of the run's own that goes back ("Go back"); null where only the lever goes from here. */
  readonly back: { readonly word: string; readonly tip: TipWords; readonly key?: ActionKey | null; readonly on?: () => void } | null;
  /** The page's way on is the lever, which stands before the cards or may yet, and whether it is pointed at. */
  readonly lever?: boolean;
  readonly leaves?: boolean;
  /** What a press on a card does at once, where nothing is picked first; its words. */
  readonly works?: (t: Laid) => TipWords;
  /** Whether the car is drawn here, or stands on the page already. */
  readonly car?: false;
}) {
  const { things } = props;
  const L = benchLay(props.box, things.length, props.what, { feet: things.some((t) => t.foot !== undefined), lever: props.lever === true });
  const hers = brought(props.leaves === true);
  const [picked, setPicked] = useState<number | null>(null);
  const page = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const take = useRef<HTMLSpanElement>(null);
  const works = props.works;
  useOpenedByPress();
  useArrives(page, props.model, "bench", props.car === false || comeTo(props.model));
  usePutBack(page);
  const going = works === undefined ? (things.find((t) => t.uid === picked && t.key !== null) ?? null) : null;
  const at = going === null ? null : L.cards[things.indexOf(going)]!;
  const { back } = props;
  // Escape puts the card picked back, then shuts the deck.
  useEscape(() => (going !== null ? setPicked(null) : back?.on?.()), works === undefined);
  // Picked by the keyboard, the button that takes it is the next thing Enter presses; put back, the card is.
  const byKey = useRef(false);
  const was = useRef<number | null>(null);
  useEffect(() => {
    if (byKey.current && going !== null) keysTo(take.current?.querySelector("button"));
    else if (picked === null && was.current !== null && keysLost()) keysTo(page.current?.querySelector<HTMLElement>(`[data-control="${TAKE_OUT.pick(was.current)}"]`));
    byKey.current = false;
    was.current = picked;
  }, [picked]);
  useKeysGoOn(page);
  // Picked where it is cut by the edge, the card comes whole into sight, with the button under it.
  useEffect(() => {
    if (at === null || L.rolls === null) return;
    const { r, along } = L.rolls;
    const el = list.current!;
    const [from, to, now, room] = along ? [at.x - 8, at.x + at.w + 8, el.scrollLeft, r.w] : [at.y - 26 * L.s, at.y + at.h + 50 * L.s, el.scrollTop, r.h];
    const goes = to > now + room ? to - room : from < now ? from : null;
    if (goes !== null) el.scrollTo?.({ [along ? "left" : "top"]: goes, behavior: paceOf(props.model.shell) === 0 ? "auto" : "smooth" });
  }, [picked]);
  // The second of two quick presses that took a card, or shut the deck, presses nothing that stands there now.
  const once = (e: MouseEvent<HTMLElement>) => {
    if (e.detail !== 0) swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp });
  };
  const beside = (e: MouseEvent<HTMLElement>) => {
    if (picked !== null && e.target instanceof Element && e.target.closest("button") === null) setPicked(null);
  };
  const kind = (t: Laid, i: number) => (
    <Kind key={t.uid} t={t} r={L.cards[i]!} zone={props.zone} phone={L.phone} s={L.s} picked={going === t} works={works?.(t)} onPick={(e) => ((byKey.current = e.detail === 0), setPicked(picked === t.uid ? null : t.uid))} />
  );
  const taking =
    going === null ? null : (
      <span ref={take} onClickCapture={once} style={{ position: "absolute", zIndex: 3, ...(L.phone ? { right: props.box.size.w - L.to, top: L.back.y } : { left: at!.x + at!.w / 2, top: at!.y + at!.h + (L.rows === 1 ? 10 : -14) * L.s, translate: middleIn(at!.x + at!.w / 2, props.box.size.w) }) }}>
        <TakeIt t={going} L={L} card={() => page.current?.querySelector('[data-ware][aria-pressed="true"] [data-reach]') ?? null} />
      </span>
    );
  const also = going?.take?.also ?? "";
  const said = also === "" ? props.under : also;
  const rows = L.rolls === null ? <div {...hers} data-zone={props.zone} data-lies="">{things.map(kind)}</div> : null;
  return (
    <div ref={page} data-region="bench" data-bench={props.what} data-picking={going === null ? undefined : ""} role={works === undefined ? "dialog" : undefined} aria-label={props.title} onClick={beside} style={{ position: "absolute", inset: 0 }}>
      <TrainSaid o={pageObs(props.model)} />
      {props.car !== false && (
        <div data-rolls="">
          <NearCar r={L.car} />
        </div>
      )}
      <div data-page-head="" style={{ position: "absolute", left: L.title.x, top: L.title.y, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: L.phone ? 0 : 8 * L.s, zIndex: 1, pointerEvents: "none" }}>
        <span style={{ display: "flex", alignItems: "center", gap: ".6em", fontSize: asText(Math.max(12, L.title.px / 2.4)) }}>
          <CutTitle px={L.title.px}>{props.title}</CutTitle>
          <span style={{ pointerEvents: "auto" }}>{props.price}</span>
          {L.title.beside && said !== undefined && <Under px={L.phone ? 12.5 : Math.round(18 * L.s)}>{said}</Under>}
        </span>
        {!L.title.beside && said !== undefined && <Under px={Math.round(18 * L.s)}>{said}</Under>}
      </div>
      {rows}
      {L.rolls !== null && (
        <div {...hers}>
          <Rolls r={L.rolls.r} along={L.rolls.along} length={L.rolls.length} zone={props.zone} list={list}>
            {things.map(kind)}
            {!L.phone && taking}
          </Rolls>
          {!L.rolls.along && (
            <div style={{ position: "absolute", left: "50%", top: L.back.y, translate: "-50% 0" }}>
              <ScrollMore list={list} name={props.zone} bare />
            </div>
          )}
        </div>
      )}
      {(L.rolls === null || L.phone) && taking}
      {back !== null && <BackWay L={L} back={back} once={once} />}
    </div>
  );
}

/** The button that takes the card picked. Its tooltip stands off the card, whose words are what is read before it is pressed. */
function TakeIt(props: { readonly t: Laid; readonly L: BenchLay; readonly card: () => HTMLElement | null }) {
  const { t, L } = props;
  const tip = useTip({ title: t.take?.word ?? "", line: t.take?.gone ?? "" }, { focusOpens: false, anchor: props.card });
  return (
    <ActionButton actionKey={t.key} control={TAKE_OUT.take} tip={tip} attrs={press("next")} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 10, whiteSpace: "nowrap", minHeight: L.phone ? L.tap : 44, height: L.phone ? L.tap : Math.max(44, 52 * L.s), padding: L.phone ? "0 14px" : "0 20px", fontSize: L.phone ? asTextTo(18, 21) : Math.round(26 * L.s) }}>
      {t.take?.word}
      {t.take?.price}
    </ActionButton>
  );
}

/** A line under a page's title, or beside it where the cards stand close under that: on a phone, and in one row on the shop's car (a card picked covered its end, 2026-12-23). */
const Under = (props: { readonly px: number; readonly children: ReactNode }) => (
  <span data-under="" style={{ fontSize: asText(props.px), lineHeight: 1.25, padding: ".2em .6em .28em", borderRadius: 5, background: "var(--game-ink-plum-deep)", color: "var(--game-ink-bone)", maxWidth: "38em" }}>{props.children}</span>
);

function BackWay(props: { readonly L: BenchLay; readonly back: NonNullable<Parameters<typeof Bench>[0]["back"]>; readonly once: (e: MouseEvent<HTMLElement>) => void }) {
  const { L, back } = props;
  const tip = useTip(back.tip);
  if (back.key === null) return null;
  const r = L.back;
  const style: CSSProperties = { ...placed(r), width: "auto", minWidth: r.w, padding: "0 .8em", minHeight: 0, fontSize: L.phone ? asTextTo(18, 21) : Math.round(27 * L.s), whiteSpace: "nowrap" };
  const attrs = { ...press("back"), "data-page-head": "" };
  return (
    <span onClickCapture={props.once} style={{ display: "contents" }}>
      {back.key === undefined ? (
        <UiButton control={WAY_BACK} tip={tip} onClick={() => back.on?.()} attrs={attrs} style={style}>
          {back.word}
        </UiButton>
      ) : (
        <ActionButton actionKey={back.key} tip={tip} moveOn="done" attrs={attrs} style={style}>
          {back.word}
        </ActionButton>
      )}
    </span>
  );
}

/** One kind: its card, how many there are of it, and what lies on it. */
function Kind(props: { readonly t: Laid; readonly r: Rect; readonly zone: string; readonly phone: boolean; readonly s: number; readonly picked: boolean; readonly works: TipWords | undefined; readonly onPick: (e: MouseEvent) => void }) {
  const { t, r, phone, s } = props;
  const { face } = t;
  const named = `${face.title}${face.upgraded ? "+" : ""}`;
  // Over the card where it has come forward, not over its name.
  const card = useRef<HTMLSpanElement>(null);
  const over = { anchor: () => card.current };
  const tip = useTip(props.works ?? { title: named, line: face.text }, over);
  const why = useTip({ title: named, line: t.why ?? "It stays in your deck." }, { anchor: over.anchor });
  const picks = useTip({ title: named, line: "Pick it out. Nothing goes until you say so." }, over);
  const rises = phone ? 8 : Math.round(20 * s);
  const inside = (
    <>
      <Reach by={card} h={r.h} rises={rises + (t.n > 1 && !phone ? Math.round(14 * s) : 0)} />
      <span data-forward="" data-from-deck="" {...(props.picked ? { "data-take-out-large": "" } : {})} style={{ position: "relative", display: "block", width: r.w, height: r.h, ["--rises" as string]: `${-rises}px` }}>
        {t.uid < 0 ? <Fitting face={face} w={r.w} h={r.h} phone={phone} /> : <Card face={face} w={r.w} h={r.h} zone={props.zone} pick tips={!phone} kindWord={false} />}
        {t.billed === true && <BillOn h={r.h} tips={false} />}
        {/* It grows up, off the card's name under it. Regression (a player by hand, 2026-12-28): on a small card it lay on the end of a long name, HEADBU. */}
        <Count n={t.n} style={{ position: "absolute", right: phone ? 0 : 4, top: phone ? -9 : -Math.round(16 * s), translate: `0 calc(${phone ? -14 : -16}px * var(--text-more, 0))`, ...(!phone && r.w < 180 ? { fontSize: 18, top: -27 } : {}) }} />
        {t.berth !== undefined && <BerthMark flatcar={t.berth} name={named} short={phone} at={{ left: 6, bottom: phone ? -21 : -16 }} />}
        {t.foot !== undefined && !props.picked && <span style={{ position: "absolute", left: "50%", top: r.h + (phone ? -4 : 5 * s), translate: "-50% 0" }}>{t.foot}</span>}
      </span>
    </>
  );
  if (t.key === null)
    return (
      <span {...why} data-stays-in="" role="img" aria-label={`${named}: ${t.why ?? "it stays in your deck"}`} style={{ ...WARE, ...placed(r), opacity: 0.5 }}>
        {inside}
      </span>
    );
  const at = { ...WARE, ...placed(r) };
  if (props.works !== undefined)
    return (
      <ActionButton actionKey={t.key} tip={tip} attrs={{ "data-ware": "", "data-copies": String(t.n) }} style={at}>
        {inside}
      </ActionButton>
    );
  return (
    <UiButton control={TAKE_OUT.pick(t.uid)} tip={picks} label={`Pick ${named}`} selected={props.picked} onClick={props.onPick} attrs={{ [TAP_WHOLE]: "", "data-ware": "", "data-copies": String(t.n), "aria-pressed": String(props.picked) }} style={at}>
      {inside}
    </UiButton>
  );
}

/** A fitting among her cards: its picture over its name and what it does. */
const Fitting = (props: { readonly face: CardFace; readonly w: number; readonly h: number; readonly phone: boolean }) => {
  const { face, w, h, phone } = props;
  const side = Math.round(Math.min(w * 0.8, h * 0.42));
  return (
    <span style={{ boxSizing: "border-box", width: w, height: h, padding: phone ? 5 : 10, display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 3 : 8, borderRadius: 6, background: "var(--game-ink-bone)", color: "var(--game-ink-plum)", border: "3px solid var(--game-ink-plum-deep)", textAlign: "center", overflow: "hidden", whiteSpace: "normal" }}>
      <span style={{ flex: "none", width: side, height: side }}>
        <Art artKey={face.art!} w={side} h={side} fit="contain" alt="" />
      </span>
      <span className="display" style={{ fontSize: phone ? 14 : 20, lineHeight: 1.05 }}>
        {face.title}
      </span>
      <span data-words="rules" style={{ fontSize: phone ? 12 : 15, lineHeight: 1.2, fontFamily: "var(--font-body)", textTransform: "none", letterSpacing: "normal" }}>
        <RulesText text={face.text} size={15} tips={false} />
      </span>
    </span>
  );
};

/** A card of the deck as the bench lays it out. */
export const deckFace = (o: LtObs, uid: number): CardFace | null => {
  const c = o.inner.run.deck.find((x) => (x.uid as unknown as number) === uid);
  return c === undefined ? null : faceOf(c);
};
