// What a fight won gives, seen and heard coming in (2026-12-23, as asked: "the ore and gold won come in as things and go to
// their places on the bar"): the gold and the ore spring from their marks beside "You won the fight.", fly to their counts
// on the run bar a few at a time, and each count goes up as they land. The bar said the sum already as the page came.

import type { CSSProperties, ReactNode } from "react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { SoundAsk } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { metalInk } from "./bar.tsx";
import { useLively } from "./lively.ts";
import type { DelveObs, Gained, Model } from "./shape.tsx";
import { VALUE } from "./shape.tsx";

/**
 * When what was won comes, ms at Normal from the page's coming: the first piece leaves its mark, the next kind so much after
 * it, each piece so much after the one before, and how long one flies. The picture of the fight is gone by the first.
 */
export const WON = { first: 260, kinds: 150, pieces: 55, ms: 460 } as const;
/** The most pieces one count comes in. */
const MOST = 6;

/** The count on the bar a kind goes to. */
type Count = "gold" | `ore:${number}`;
type Kind = { readonly to: Count; readonly n: number; /** Its mark on the page. */ readonly mark: string };

/** The ore a fight dug, by metal: what it put in the run less what the map's fight paid on top (`DelveObs.paid`), which has a mark of its own. */
export const dugOre = (gained: Gained | null, paid: DelveObs["paid"]): Gained["ore"] =>
  (gained?.ore ?? []).flatMap((x) => {
    const n = x.n - (paid != null && paid.metal === x.metal ? paid.n : 0);
    return n > 0 ? [{ metal: x.metal, n }] : [];
  });

/** What comes in on a page, in the order of its marks; nothing on any page but a won fight's reward. */
function kindsOf(m: Pick<Model, "gained" | "obs">): readonly Kind[] {
  const s = m.obs?.inner.screen, gained = m.gained ?? null;
  if (m.obs == null || gained === null || s?.view !== "reward" || s.opening === true) return [];
  const paid = m.obs.paid ?? null;
  return [
    ...(gained.gold > 0 ? [{ to: "gold", n: gained.gold, mark: "[data-won-gold]" } as const] : []),
    ...dugOre(gained, paid).map((x) => ({ to: `ore:${x.metal}`, n: x.n, mark: `[data-dug-metal="${x.metal}"]` }) as const),
    ...(paid === null ? [] : [{ to: `ore:${paid.metal}`, n: paid.n, mark: "[data-paid]" } as const]),
  ];
}

/** One piece on its way: how much it brings, and when it leaves. */
export type Piece = { readonly to: Count; readonly mark: string; readonly n: number; readonly i: number; readonly of: number; readonly at: number };

/** Every piece that comes in, ms at Normal. */
export const piecesOf = (m: Pick<Model, "gained" | "obs">): readonly Piece[] =>
  kindsOf(m).flatMap(({ to, n, mark }, k) => {
    const of = Math.min(MOST, n);
    return Array.from({ length: of }, (_, i) => ({ to, mark, i, of, n: Math.floor(((i + 1) * n) / of) - Math.floor((i * n) / of), at: WON.first + k * WON.kinds + i * WON.pieces }));
  });

/** What is heard as the page comes: each piece as it lands, a little higher each time. */
export function wonSounds(m: Model): readonly SoundAsk[] {
  const { motion, speed } = m.shell.settings, pace = speedFactor[speed];
  const pieces = piecesOf(m);
  if (levelOf(motion) === "off" || pace === 0) return pieces.length === 0 ? [] : [{ sound: "ore.pay" }];
  return pieces.map((p) => ({ sound: p.to === "gold" ? "gold.lands" : "ore.lands", rate: 1 + 0.045 * p.i, after: (p.at + WON.ms) * pace, real: true }));
}

/** What has been seen to come in, so that a page drawn again brings none of it a second time. */
const came = new WeakSet<Gained>();

type Place = { readonly x: number; readonly y: number; readonly size: number };
type Air = { readonly host: HTMLElement; readonly all: readonly { readonly p: Piece; readonly from: Place; readonly to: Place; readonly into: Element }[] };

const glyphIn = (sel: string): Element | null => document.querySelector(`${sel} [data-glyph]`) ?? document.querySelector(sel);
/** The mark on the bar a count stands by. */
function placeOf(to: Count): Element | null {
  if (to !== "gold") return glyphIn(`[data-ore="${to.slice(4)}"]`);
  const n = document.querySelector(`[data-value-of="${VALUE.gold}"]`);
  return n?.parentElement?.querySelector("[data-glyph]") ?? n;
}

/** One piece of gold or ore, from its mark to its count. */
function Flies(props: Air["all"][number] & { readonly pace: number; readonly over: () => void }) {
  const { p, from, to, into, pace } = props;
  const ref = useRef<HTMLSpanElement | null>(null), over = useRef(props.over);
  over.current = props.over;
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null || typeof el.animate !== "function") return over.current();
    const dx = to.x - from.x, dy = to.y - from.y, out = (p.i - (p.of - 1) / 2) * 15, up = -26 - 9 * (p.i % 3), end = to.size / from.size;
    const run = el.animate(
      [
        { transform: "scale(.3)", opacity: 0, easing: "cubic-bezier(.1, .8, .4, 1)" },
        { transform: `translate(${out}px, ${up}px) scale(1.1)`, opacity: 1, offset: 0.34, easing: "cubic-bezier(.6, 0, .9, .6)" },
        { transform: `translate(${out + (dx - out) * 0.5}px, ${up + (dy - up) * 0.36}px) scale(${(1.1 + end) / 2})`, offset: 0.7, easing: "linear" },
        { transform: `translate(${dx}px, ${dy}px) scale(${end})`, opacity: 1 },
      ],
      { duration: WON.ms * pace, delay: p.at * pace, fill: "both" },
    );
    run.onfinish = () => {
      into.animate([{ transform: "scale(1)" }, { transform: "scale(1.4)", offset: 0.3 }, { transform: "scale(1)" }], { duration: 170, easing: "ease-out" });
      over.current();
    };
    return () => run.cancel();
  }, []);
  const ink = p.to === "gold" ? undefined : metalInk(Number(p.to.slice(4)));
  const fill = ink === undefined ? {} : { "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" };
  return (
    <span ref={ref} aria-hidden="true" data-comes={p.to} style={{ position: "absolute", left: from.x - from.size / 2, top: from.y - from.size / 2, width: from.size, height: from.size, zIndex: "var(--z-flight)", pointerEvents: "none", ...fill } as CSSProperties}>
      <Glyph name={p.to === "gold" ? "gold" : "ore"} size={from.size} />
    </span>
  );
}

/** What the run bar shows of what was won: `short`, how much of a count is still on its way, and `air`, what flies. */
export function useWon(model: Model): { readonly short: (to: Count) => number; readonly air: ReactNode } {
  const lively = useLively(), pace = speedFactor[useSnap().shell.settings.speed], gained = model.gained ?? null;
  // Read once, as the page comes with its bar.
  const [out, setOut] = useState<readonly Piece[]>(() => (lively && typeof document !== "undefined" && gained !== null && !came.has(gained) ? piecesOf(model) : []));
  const [air, setAir] = useState<Air | null>(null);
  const lands = useCallback((p: Piece) => setOut((all) => all.filter((x) => x !== p)), []);
  useLayoutEffect(() => {
    if (out.length === 0 || gained === null) return;
    came.add(gained);
    const host = document.querySelector<HTMLElement>('[data-region="app"]');
    const b = host?.getBoundingClientRect(), k = host === null || host.offsetWidth === 0 ? 1 : b!.width / host.offsetWidth;
    const at = (el: Element): Place => {
      const r = el.getBoundingClientRect();
      return { x: (r.left + r.width / 2 - b!.left) / k, y: (r.top + r.height / 2 - b!.top) / k, size: r.height / k };
    };
    const all = out.flatMap((p) => {
      const mark = glyphIn(p.mark), into = placeOf(p.to);
      return mark === null || into === null ? [] : [{ p, from: at(mark), to: at(into), into }];
    });
    // A count with no place on the bar, or no mark on the page, has come already.
    setOut(all.map((x) => x.p));
    if (host !== null) setAir({ host, all });
  }, []);
  const flying = air?.all.filter((x) => out.includes(x.p)) ?? [];
  return {
    short: (to) => out.reduce((n, p) => (p.to === to ? n + p.n : n), 0),
    air: air === null || flying.length === 0 ? null : createPortal(flying.map((x) => <Flies key={`${x.p.mark}${x.p.i}`} {...x} pace={pace} over={() => lands(x.p)} />), air.host),
  };
}
