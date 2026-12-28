// Her line on a phone held on its side: the same line as on a desk (line.tsx), with the same things on it, but shorter, and
// each at least as high as a finger needs, one under another with nothing between, and each at one place on every page. From its
// top: the net with her catch, her keepsakes, the lead with the metres on it, and at its foot in a hunt her piles, and between
// two hunts her health. Keepsakes it has no room for hang as one bunch that opens them all. Till 2026-12-23 a phone had the
// shell's strip across its top, with a mark for each of these and no more of the water than was left under it.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox, Send } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { leadArt, lineArt, netArt } from "../skin/line.ts";
import type { AsItEnds } from "./board/board.ts";
import { Held, Kit, KIT_MARK, SAY, kitLine, spentOf } from "./bar.tsx";
import { Deeds } from "./deeds.tsx";
import { KEEPSAKE_DRAWER } from "./drawers.ts";
import { LIFE_BAR, PHONE_LINE_W as W } from "./frame.ts";
import { Depth, Keepsake, LINE_CSS, Pressed, Sways, Variant, picture } from "./line.tsx";
import { Healed } from "./plate.tsx";
import { depthName, depthNow } from "./run-said.ts";
import type { Shape } from "./shape.tsx";
import { ART, VALUE, mechOf } from "./shape.tsx";

/** How high each thing on it is, in px: what a finger finds. */
const EACH = PHONE.tap;
/** Where the things hung on it begin: under her catch. */
const FIRST = EACH;
/** A phone's page has nothing of its line under this, which in a hunt is her hand's and between two hunts her health's. */
const PHONE_FOOT = 60;
/** How high her piles are over that, in a hunt. */
const PILES = 48;
/** Where the lead hangs on a page `h` high: over her piles in a hunt, and at the same place on every other. */
const leadAt = (h: number): number => h - PHONE_FOOT - PILES - EACH;

/** What a line has room for between her catch and the lead, `foot` px down: how many keepsakes hang there as themselves, whether the rest hang there as a bunch, and how many of the `others` (the kit). */
function closeHung(foot: number, on: { readonly keepsakes: number; readonly others: number }): { readonly keepsakes: number; readonly bunch: boolean; readonly others: number } {
  const fit = Math.max(1, Math.floor((foot - FIRST) / EACH));
  const others = Math.min(on.others, on.keepsakes > 0 ? fit - 1 : fit);
  const bunch = on.keepsakes > fit - others;
  return { keepsakes: bunch ? fit - others - 1 : on.keepsakes, bunch, others };
}

/** What a number on it stands on, as her health does in a hunt: a plate tied to the line. */
const PLATE: CSSProperties = { position: "absolute", left: 1, minWidth: W - 2, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 2, padding: "0 4px 0 3px", background: "var(--ink)", border: "2px solid var(--line)", borderRadius: 9, lineHeight: 1 };
const NUMBER: CSSProperties = { display: "inline-block", fontWeight: 800, fontVariantNumeric: "tabular-nums" };
const long = (n: number, most: number): number => (n > 999 ? 14 : n > 99 ? 16 : most);

/** Her catch in its net. */
function Net(props: { readonly n: number }) {
  const say = SAY.catch(props.n);
  const tip = useTip(say.tip);
  return (
    <span {...tip} role="img" aria-label={say.label} data-tied="" style={{ position: "absolute", left: 0, top: 0, width: W, height: EACH, pointerEvents: "auto" }}>
      <span data-net="" style={{ display: "block" }}><span style={{ display: "block", width: 56, marginLeft: (W - 56) / 2, scale: ".6", transformOrigin: "50% 0" }}><Sways html={netArt(props.n)} i={1} far={3} /></span></span>
      <span style={{ ...PLATE, top: 21, height: 23 }}>
        <span aria-hidden="true" style={{ flex: "none", lineHeight: 0 }}><Glyph name="catch" size={14} /></span>
        <span data-value-of={VALUE.gold} style={{ ...NUMBER, fontSize: long(props.n, 18) }}>{props.n}</span>
      </span>
    </span>
  );
}

/** Her health between two hunts: the number, and how much of the whole it is. */
function Hers(props: { readonly hp: number; readonly max: number; readonly healed: number | undefined; readonly top: number }) {
  const { hp, max } = props;
  const say = SAY.health(hp, max);
  const tip = useTip(say.tip);
  return (
    <span {...tip} role="img" aria-label={say.label} data-her-health="" style={{ position: "absolute", left: 0, top: props.top, width: W, height: EACH, pointerEvents: "auto" }}>
      <span style={{ ...PLATE, top: 3, height: EACH - 6, flexDirection: "column", alignItems: "stretch", gap: 3 }}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 2 }}>
          <span aria-hidden="true" style={{ flex: "none", lineHeight: 0, color: "var(--game-hers)" }}><Glyph name="health" size={14} /></span>
          <span data-value-of={VALUE.hp} style={{ ...NUMBER, fontSize: long(hp, 18) }}>{hp}</span>
        </span>
        <span aria-hidden="true" style={{ flex: "none", height: 7, boxSizing: "border-box", borderRadius: 9, overflow: "hidden", background: LIFE_BAR.gone, border: "1.2px solid var(--game-hers)" }}>
          {/* While curls are on their way it is as full as the number says (homing.tsx `count`). */}
          <span style={{ display: "block", height: "100%", width: `calc(100% * var(--shown, ${hp}) / ${Math.max(1, max)})`, background: "var(--game-hers)", transition: "width 160ms ease-out" }} />
        </span>
      </span>
      <Healed n={props.healed} at={{ left: W + 2, top: Math.round(EACH / 2) - 13 }} />
    </span>
  );
}

/** Where the three of a bunch hang in its bubble, in px, and how large; and how large one is that comes out of it as it does something (board/live.ts `keptAt`), in a row of so many. */
const BUNCH = { at: [[4, 4], [20, 7], [11, 19]], size: 21, out: 42, row: 4 } as const;

/** `o`: the page's observation; `now` and `hp`: what she holds, which may be a step ahead of it; `piles`: what stands at its foot in a hunt. */
export function PhoneLine(props: { readonly o: Observation; readonly now: Observation; readonly hp: number; readonly healed?: number | undefined; readonly box: DesignBox; readonly send: Send<Shape>; readonly piles: ReactNode; /** How the fight would stand as this turn ends. */ readonly then?: AsItEnds | undefined; }) {
  const { o, now, hp, box, send } = props;
  const store = useStore();
  const { shell } = useSnap();
  const level = levelOf(shell.settings.motion);
  const frozen = typeof document !== "undefined" && document.documentElement.dataset["frozen"] !== undefined;
  const hunt = o.screen.view === "encounter";
  const deeds = hunt ? (mechOf(o)?.fall.deeds ?? []) : [];
  const kit = kitLine(o);
  const spent = spentOf(now);
  const tuned = store.deal() !== null || store.game.engine.variants.some((v) => v.name === o.run.tuning?.name && !v.isDefault);
  const others: readonly { readonly key: string; readonly it: ReactNode }[] = [
    ...(kit === null ? [] : [{ key: KIT_MARK, it: <Kit line={kit} /> }]),
    ...(tuned ? [{ key: "variant", it: <Variant name={o.run.tuning?.name ?? null} /> }] : []),
  ];
  const { relics } = now.run;
  const { metres } = depthNow(o.run);
  const lead = leadAt(box.size.h);
  const at = closeHung(lead, { keepsakes: relics.length, others: others.length });
  const whole = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => whole.current?.style.setProperty("--since", `${Math.round(performance.now()) % 7800}ms`), []);
  const slot = (top: number): CSSProperties => ({ left: 0, top, width: W, height: EACH });
  const hangs = (i: number): CSSProperties => ({ position: "absolute", pointerEvents: "auto", display: "flex", justifyContent: "center", ...slot(FIRST + i * EACH) });
  const bunch = relics.slice(at.keepsakes);
  const name = depthName(o.run.act);
  const deep = <span role="img" aria-label={`${name}, ${metres} metres`} style={{ position: "absolute", left: 0, minWidth: W, top: 30, display: "flex", justifyContent: "center" }}><span className="line-number" style={{ fontSize: 14 }}>{metres} m</span></span>;
  return (
    <div ref={whole} data-region="run-bar" data-line={level === "off" || frozen ? "" : "alive"} className="display" style={{ position: "absolute", left: 0, top: 0, width: W, height: box.size.h, zIndex: 5, pointerEvents: "none", textTransform: "none", color: "var(--paper)" }}>
      <style>{LINE_CSS}</style>
      <span aria-hidden="true" data-tip-clear="" style={{ position: "absolute", left: 0, top: 0, width: W, height: lead + EACH }} />
      <span aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 74, height: hunt ? box.size.h - PHONE_FOOT : "100%", background: "linear-gradient(to right, color-mix(in srgb, var(--ink) 58%, transparent), color-mix(in srgb, var(--ink) 40%, transparent) 50%, transparent)" }} />
      <div aria-hidden="true" style={{ position: "absolute", left: W / 2 - 6, top: 0, width: 12, height: lead + 6, overflow: "hidden" }}>
        <div dangerouslySetInnerHTML={picture(lineArt(box.size.h))} />
      </div>
      <Net n={now.run.gold} />
      {/* Beside the net they join: under it they would take a finger's height from what hangs there. */}
      {deeds.length > 0 && <span style={{ position: "absolute", left: W + 3, top: 0, pointerEvents: "auto" }}><Deeds deeds={deeds} then={props.then?.deeds ?? null} phone level={frozen ? "off" : level} /></span>}
      {!hunt && <Hers hp={hp} max={now.run.maxHp} healed={o.screen.view === "board" ? props.healed : undefined} top={box.size.h - PHONE_FOOT + 8} />}
      {relics.length > 0 && (
        <span data-region="relics">
          {relics.slice(0, at.keepsakes).map((r, i) => (
            <span key={r.relic} data-tied="" style={hangs(i)}><Keepsake held={r} i={i} spent={spent.has(r.relic)} heals={props.then?.heals.get(r.relic)} room={{ w: W, h: EACH }} /></span>
          ))}
        </span>
      )}
      {at.bunch && (
        <Pressed w={W} bubble={[42, 1]} control="keepsakes" label={SAY.keepsakes.label} tip={SAY.keepsakes.tip} at={slot(FIRST + at.keepsakes * EACH)} onClick={() => send({ kind: "drawer", open: KEEPSAKE_DRAWER })}>
          {/* What any of them does in a hunt comes out of here. */}
          {bunch.reduce<ReactNode>((it, r) => <Held kept={r.relic} spent={false}>{it}</Held>, (
            <Sways i={5} far={4} style={{ position: "relative", width: W, height: EACH }}>
              {bunch.slice(0, BUNCH.at.length).map((r, i) => <span key={r.relic} style={{ position: "absolute", left: BUNCH.at[i]![0], top: BUNCH.at[i]![1] }}><Art artKey={ART.relic(r.relic)} w={BUNCH.size} h={BUNCH.size} fit="contain" /></span>)}
            </Sways>
          ))}
          {bunch.map((r, i) => (
            <span key={r.relic} data-out={r.relic} aria-hidden="true" style={{ position: "absolute", left: W + 4 + (i % BUNCH.row) * (BUNCH.out + 2), top: 1, width: BUNCH.out, height: BUNCH.out, boxSizing: "border-box", display: "grid", placeItems: "center", borderRadius: "50%", background: "var(--ink)", border: "2px solid var(--line)", opacity: 0, pointerEvents: "none" }}>
              <Art artKey={ART.relic(r.relic)} w={BUNCH.out - 12} h={BUNCH.out - 12} fit="contain" />
            </span>
          ))}
        </Pressed>
      )}
      {others.slice(0, at.others).map((t, i) => <span key={t.key} data-tied="" style={hangs(at.keepsakes + (at.bunch ? 1 : 0) + i)}>{t.it}</span>)}
      <span style={{ position: "absolute", left: 0, top: lead, width: W, height: EACH }}><Depth name={name}><Sways html={leadArt} i={0} far={2} style={{ width: 34, height: 30, marginInline: "auto", scale: ".7", transformOrigin: "50% 0" }} />{deep}</Depth></span>
      {props.piles !== undefined && <div style={{ position: "absolute", left: 0, top: box.size.h - PHONE_FOOT - PILES, width: W, height: PILES, pointerEvents: "auto" }}>{props.piles}</div>}
      {shell.saveError !== null && <span className="ink small" style={{ position: "absolute", left: W + 8, bottom: 8, padding: "4px 10px", whiteSpace: "nowrap" }}>Not saving: this browser blocked storage.</span>}
    </div>
  );
}
