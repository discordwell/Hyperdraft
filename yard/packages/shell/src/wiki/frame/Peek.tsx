// The short answer beside a thing one points at, and one more from any word in it.
//
// The owner's Mac, 2026-12-24, of the design the owner had seen: "one points at a thing and its answer stands beside it, or
// simply types."

import type { ReactNode } from "react";
import { Fragment, useLayoutEffect, useRef } from "react";
import type { AnyEntry, FoeEntry, FightRow, Turn, TurnSign } from "../../../../wiki/src/entries.ts";
import { bare } from "../../../../wiki/src/entries.ts";
import type { Size } from "../../layout/screens.ts";
import type { LitThing } from "../lit-thing.ts";
import { ROOM } from "../room.ts";
import { CARD_W, Door, Face, Gl, Pic, Plain, To, TurnSigns, Txt, cls, unsaid, useShut } from "./bits.tsx";
import type { Wiki } from "./made.ts";
import { cap, courseOf, entry, everywhere, healthWord, nameAt, nameOf, once, openings, picOf, tierOf, wordsOfCard } from "./made.ts";
import type { LitPage } from "./state.ts";
import { pageOfLit, useFrame } from "./state.ts";
import { WayLines } from "./ways.tsx";

type At = { readonly x: number; readonly y: number };
/** A box in the frame's own px. */
export type Near = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type PeekOf = { readonly to: string; readonly near: Near; readonly thing: LitThing | null };

const GAP = 12, EDGE = 8;
/** From this size on a thing has its answer beside it; a smaller one, a word or a sign, has it underneath. */
const LARGE = { w: 120, h: 60 } as const;

/**
 * Where a box of this size stands so that it hides what it explains only where there is no other place, and never lies under
 * the signs of the page's own corner at the top right (`corner`: how wide and high they stand; ui/Corner.tsx).
 */
export function besides(near: Near, size: Size, room: Size, corner: Size = { w: 0, h: 0 }): At {
  const across = (x: number): number => Math.max(EDGE, Math.min(room.w - size.w - EDGE, x));
  const down = (y: number): number => Math.max(EDGE, Math.min(room.h - size.h - EDGE, y));
  const large = near.w > LARGE.w && near.h > LARGE.h;
  const mid = across(near.x + (near.w - size.w) / 2), high = down(near.y + (near.h - size.h) / 2);
  const over = { x: mid, y: near.y - size.h - GAP }, under = { x: mid, y: near.y + near.h + GAP };
  const right = { x: near.x + near.w + GAP, y: high }, left = { x: near.x - GAP - size.w, y: high };
  const clear = (p: At): boolean => p.x + size.w <= room.w - corner.w || p.y >= corner.h;
  const fits = (p: At): boolean => p.y >= EDGE && p.y + size.h <= room.h - EDGE && (p.x === mid || (p.x >= EDGE && p.x + size.w <= room.w - EDGE));
  const hides = (p: At): boolean => p.x < near.x + near.w && near.x < p.x + size.w && p.y < near.y + near.h && near.y < p.y + size.h;
  const found = (large ? [right, left, over, under] : [under, over, right, left]).map((p) => (clear(p) ? p : { x: p.x, y: corner.h })).find((p) => fits(p) && !hides(p));
  if (found !== undefined) return found;
  const last = { x: mid, y: large ? down(under.y) : Math.max(EDGE, over.y) };
  return clear(last) ? last : { x: Math.max(EDGE, room.w - corner.w - size.w), y: last.y };
}

/** The least a sheet is given of the page's height, px: what is over that is read by sliding it. */
const SHEET = 240;
/** What the name of a lit thing takes under it. */
const NAMED = 26;
/**
 * A phone held upright: the short answer is a sheet as wide as the page. It stands on the foot, or hangs from the line
 * where only there it leaves what it explains in sight, and is no higher than it can be beside that.
 */
export function sheetAt(near: Near, high: number, room: Size): { readonly y: number; readonly most: number; readonly hangs: boolean } {
  const { line, foot } = ROOM.tall, low = room.h - foot;
  const under = low - (near.y + near.h + NAMED), over = near.y - GAP - line, hangs = high > under && over > under;
  const most = Math.max(SHEET, hangs ? over : under);
  return { y: hangs ? line : low - Math.min(high, most), most, hangs };
}

/** Lays its box beside `near` once its size is known, before it is seen. `sheet`: on a phone held upright it is one (`sheetAt`). */
export function useBeside(near: Near, sheet = false) {
  const { box, form } = useFrame();
  const el = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const e = el.current!;
    if (sheet && form === "tall") {
      const { y, most, hangs } = sheetAt(near, e.scrollHeight, box);
      e.toggleAttribute("data-wk-hangs", hangs);
      Object.assign(e.style, { left: "0", top: `${y}px`, maxHeight: `${most}px` });
      return;
    }
    const says = getComputedStyle(e), px = (name: string): number => Number.parseFloat(says.getPropertyValue(name)) || 0;
    const at = besides(near, { w: e.offsetWidth, h: e.offsetHeight }, box, { w: px("--corner-w"), h: px("--corner-h") });
    e.style.left = `${at.x}px`;
    e.style.top = `${at.y}px`;
  });
  return el;
}

/** What a sign says, one sentence, at the sign. */
export function Said(props: { readonly text: string; readonly near: Near }) {
  const el = useBeside(props.near);
  return (
    <div ref={el} className="wk-say" role="status">
      {props.text}
    </div>
  );
}

export function Peek(props: { readonly of: PeekOf; readonly level: number; readonly lit: LitPage }) {
  const el = useBeside(props.of.near, true);
  return (
    <div ref={el} className={cls("wk-peek", props.of.to.startsWith("c:") && "wk-peek-c")} data-wk-peek={props.level}>
      <Short to={props.of.to} thing={props.of.thing} lit={props.lit} />
    </div>
  );
}

/** So many turns of a foe its short answer tells at the most, and so many of its moves where nobody knows when they come. */
const MOST_FEW = 4, MOST_MOVES = 6;

const signNames = (signs: readonly { readonly sign: string }[]): string => signs.map((s) => s.sign).join(" ");

/**
 * The turns a foe's short answer shows: from the one the fight it stands in has come to (`fight`), where its row there is
 * known, else those it has in every fight of this act. `now`: the first of them is this turn, and that turn is always what
 * stands over the foe (`over`), whatever its book says. Of two of a kind that go by two orders, and of a fight that can
 * open in several ways, it is the row whose turn is what stands there; where none is, what comes after it is not known.
 * `any`: the moves it makes one of after those, as the luck falls, where there is room for them; and with no turns before
 * them what it does in one fight or another, where each goes by an order of its own. Regression (2026-12-24): of a foe
 * that waits a turn in this fight and then hits for 23 it was said that he hits for 3 from the first turn on, as in another.
 */
export function fewTurns(w: Wiki, f: FoeEntry, hard: boolean, fight: LitPage["fight"], over: readonly TurnSign[] | null, act = 0): { readonly turns: readonly Turn[]; readonly now: boolean; readonly any: readonly Turn[] } {
  const here = fight === null ? undefined : w.fights.get(fight.id);
  const rowsIn = (rows: readonly FightRow[]): readonly FightRow[] => rows.filter((r) => r.foe === f.id);
  const lucky = (turns: readonly Turn[], rows: readonly Parameters<typeof courseOf>[0][]): readonly Turn[] => {
    const [one, other] = new Map(rows.map((r) => courseOf(r, hard).then?.moves ?? []).map((m) => [JSON.stringify(m), m])).values();
    return turns.length < MOST_FEW && other === undefined ? (one ?? []) : [];
  };
  const its = here === undefined ? [] : openings(here).flatMap(rowsIn);
  if (here !== undefined && fight !== null) {
    const ways = its.map((r) => courseOf(r, hard).turns.slice(Math.max(0, fight.turn - (r.from ?? 1))).slice(0, MOST_FEW)).filter((t) => t.length > 0);
    const fits = over === null ? ways : ways.filter((t) => signNames(t[0]!.signs) === signNames(over));
    const [one, other] = new Map(fits.map((t) => [JSON.stringify(t), t])).values();
    if (one !== undefined && other === undefined) return { turns: over === null || over.length === 0 ? one : [{ ...one[0]!, signs: over }, ...one.slice(1)], now: true, any: lucky(one, its) };
  }
  if (over !== null && over.length > 0) {
    const stands = [{ signs: over }], past = fight !== null && its.every((r) => fight.turn - (r.from ?? 1) >= courseOf(r, hard).turns.length);
    return { turns: stands, now: true, any: past ? lucky(stands, its) : [] };
  }
  const all = f.fights.flatMap((id) => w.fights.get(id) ?? []), now = all.filter((g) => g.act === act), met = (now.length > 0 ? now : all).flatMap((g) => rowsIn(g.rows));
  const rows = its.length > 0 ? its : met.length > 0 ? met : f.alone === undefined ? [] : [f.alone];
  const told = rows.map((r) => ({ turns: courseOf(r, hard).turns.slice(0, MOST_FEW), any: lucky(courseOf(r, hard).turns, [r]) })), [one, other] = new Map(told.map((t) => [JSON.stringify(t), t])).values();
  if (one !== undefined && other === undefined && (fight === null || its.length > 0)) return { ...one, now: false };
  const moves = new Map(rows.flatMap((r) => [...courseOf(r, hard).turns, ...(courseOf(r, hard).then?.moves ?? [])]).map((t) => [JSON.stringify(t.signs), t])).values();
  return { turns: [], now: false, any: [...moves].slice(0, MOST_MOVES) };
}
const WHEN = ["Now", "Next", "Then", "Then"] as const;

/** What a thing on the page says of itself just now, where the wiki's own words do not say it already. */
export function nowSaid(thing: LitThing | null, own: string): string | null {
  const plain = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const lines = (thing?.says ?? "").split("\n").map((l) => l.trim()).filter((l) => !/^(drag|tap|press|click|hold|pull)\b/i.test(l)).map((l) => l.replace(/([.!?])\s+(?:drag|tap|press|click|hold|pull)\b[^.!?]*[.!?]?/gi, "$1").trim()).filter((l) => l !== "" && !plain(own).includes(plain(l)));
  return lines.length === 0 ? null : lines.join("\n");
}

const Go = (props: { readonly to: string }) => (
  <To to={props.to} className="wk-go">
    All about it
  </To>
);

/** The few words an entry is told in: beside a thing, and at the right of what was found. */
export function Short(props: { readonly to: string; readonly thing: LitThing | null; readonly lit: LitPage; readonly go?: boolean }): ReactNode {
  const { w } = useFrame();
  const shut = useShut();
  const x = w.at.get(props.to);
  if (x === undefined) return null;
  const go = props.go === false ? null : <Go to={props.thing === null ? props.to : pageOfLit(props.thing)} />;
  const hidden = shut(x);
  if (hidden !== null) {
    // Beside what was found its row has said its name already, where only its act is still ahead.
    const named = props.thing?.title || (props.go === false && hidden === "act" ? cap(nameOf(x.it)) : "");
    return (
      <>
        <h4>{named || "Still ahead"}</h4>
        <p>{hidden === "met" ? "You have not met it yet." : named === "" ? `In Act ${x.it.waits?.act}.` : `Still ahead, in Act ${x.it.waits?.act}.`}</p>
        {go}
      </>
    );
  }
  return (
    <>
      <Told x={x} thing={props.thing} lit={props.lit} />
      {go}
    </>
  );
}

function Told(props: { readonly x: AnyEntry; readonly thing: LitThing | null; readonly lit: LitPage }): ReactNode {
  const { w, hard, form, draw, reached } = useFrame();
  const { x, thing } = props;
  switch (x.kind) {
    case "t": {
      const says = x.it.plain ?? bare(x.it.short);
      const now = nowSaid(thing, [x.it.name, says, bare(x.it.short), ...(x.it.exact ?? []).map(bare)].join(" ")), besides = now === null ? null : unsaid(now.split("\n")[0]!, [says]);
      return (
        <>
          <h4>
            {x.it.sign !== undefined && <Gl name={x.it.sign} size={26} />}
            <Plain text={cap(x.it.name)} />
          </h4>
          <p>
            <Plain text={says} />
          </p>
          {besides !== null && <p className="wk-now">{besides}</p>}
        </>
      );
    }
    case "e": {
      // Asked for by its name it is told as it stands on the page, where it stands there.
      const on = thing === null ? props.lit.things.filter((t) => t.to === x.to) : [thing], [who, other] = once(on.map((t) => t.who));
      const { turns, now, any } = fewTurns(w, x.it, hard, on.length === 0 ? null : props.lit.fight, who === undefined || other !== undefined ? null : props.lit.over(who), reached.act);
      return (
        <>
          <h4>
            <Plain text={x.it.name} />
            <small>{(hard ? x.it.health.hard : undefined) ?? x.it.health.regular} {healthWord(w)}</small>
          </h4>
          {turns.length + any.length > 0 && (
            <ol className="wk-few">
              {turns.map((t, i) => (
                <li key={i} {...(i === 0 ? { className: "wk-now" } : {})}>
                  <em>{now ? WHEN[i] : i + 1}</em>
                  <span className="wk-signs">
                    <TurnSigns turn={t} />
                  </span>
                </li>
              ))}
              {any.length > 0 && (
                <li>
                  {turns.length > 0 && <em>{now ? WHEN[turns.length] : `${turns.length + 1}+`}</em>}
                  <span className="wk-signs">
                    {any.map((t, i) => (
                      <Fragment key={i}>
                        {i > 0 && <i>or</i>}
                        <TurnSigns turn={t} />
                      </Fragment>
                    ))}
                  </span>
                </li>
              )}
            </ol>
          )}
          <p>
            <Plain text={x.it.rule} />
          </p>
          {x.it.hint !== undefined && <Door text={x.it.hint} />}
        </>
      );
    }
    case "c": {
      // What is a whole card on the page is read there: beside it stands what it becomes. What lies as a small thing is shown whole.
      const has = thing === null ? 0 : tierOf(thing), tiers = Math.max(draw.tiers(x.it.id), x.it.tiers.length);
      const whole = thing?.kind === "card", next = whole && has + 1 < tiers;
      const width = CARD_W[form].peek;
      const says = whole || thing === null ? null : nowSaid(thing, x.it.tiers.flatMap((t) => t.text.map((s) => bare(s.text))).join(" "));
      const words = wordsOfCard(w, x.it.words).filter((t) => t.plain !== undefined && t.known !== true && !everywhere(w, t.id)).slice(0, 3);
      return (
        <>
          {(next || !whole) && (
            <>
              {next && (
                <h4>
                  <Plain text={x.it.name} />
                  <small>{w.e.say.upgraded ?? "Upgraded"}</small>
                </h4>
              )}
              <div className="wk-pk-card" style={{ width, height: Math.round(width / draw.shape) }}>
                <Face id={x.it.id} tier={Math.min(next ? has + 1 : has, tiers - 1)} w={width} />
              </div>
            </>
          )}
          {whole && !next && <h4><Plain text={nameAt(x, has)} /></h4>}
          {says !== null && <p className="wk-now">{says}</p>}
          {words.length > 0 && (
            <dl>
              {words.map((t) => (
                <Fragment key={t.id}>
                  <dt>
                    {t.sign !== undefined && <Gl name={t.sign} size={22} />}
                    {cap(t.name)}
                  </dt>
                  <dd>
                    <Plain text={t.plain!} />
                  </dd>
                </Fragment>
              ))}
            </dl>
          )}
        </>
      );
    }
    case "r":
      return (
        <div className="wk-pk-side">
          <Pic pic={picOf(w, x.to)} w={84} h={84} />
          <div>
            <h4><Plain text={x.it.name} /></h4>
            <p>
              <Txt text={x.it.text} />
            </p>
          </div>
        </div>
      );
    case "s": {
      const word = x.it.word === undefined ? null : entry(w, "t", x.it.word);
      return (
        <>
          <h4>
            {x.it.pic?.startsWith("glyph:") === true && <Gl name={x.it.pic.slice(6)} size={26} />}
            <Plain text={x.it.name} />
          </h4>
          <p>
            <Plain text={x.it.line} />
          </p>
          {word?.plain !== undefined && word.known !== true && word.plain !== x.it.line && (
            <p>
              <Plain text={word.plain} />
            </p>
          )}
        </>
      );
    }
    case "v":
      return (
        <>
          <h4><Plain text={x.it.name} /></h4>
          <WayLines of={x.it} first={thing?.way ?? null} />
        </>
      );
    case "d":
      return (
        <>
          <h4><Plain text={x.it.name} /></h4>
          <p>
            <Plain text={x.it.line} />
          </p>
        </>
      );
    case "u":
      return (
        <>
          <h4><Plain text={x.it.name} /></h4>
          {x.it.text[0] !== undefined && (
            <p>
              <Txt text={x.it.text[0]} />
            </p>
          )}
        </>
      );
  }
}
