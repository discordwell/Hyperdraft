// Her line on a phone held on its side: the same line as on a desk (line.tsx), with the same things on it, but shorter, and
// each at least as high as a finger needs, one under another with nothing between. From its top: the net with her catch, her
// health between two hunts, the snail and the seahorse, her keepsakes, the lead with the metres; and at its foot her cards, or
// in a hunt her piles. Keepsakes it has no room for hang as one bunch that opens them all. Till 2026-12-24 a phone had the
// shell's strip across its top, with a mark for each of these and no more of the water than was left under it.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import type { DesignBox, Send } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { cardsArt, leadArt, lineArt, netArt, seahorseArt, snailArt } from "../skin/line.ts";
import { Held, Kit, KIT_MARK, SAY, kitLine, spentOf } from "./bar.tsx";
import { GANG_DRAWER, KEEPSAKE_DRAWER, MAP_DRAWER } from "./drawers.ts";
import { LIFE_BAR, PHONE_LINE_W as W } from "./frame.ts";
import { Depth, Keepsake, LINE_CSS, Pressed, Sways, Variant, picture, useLetDown } from "./line.tsx";
import { depthName, depthNow } from "./run-said.ts";
import type { Shape } from "./shape.tsx";
import { ART, VALUE, mechOf } from "./shape.tsx";

/** How high each thing on it is, in px, so high at the least that a finger finds it: what deeds add under the net, the lead with its metres, and what stands at its foot. */
const HIGH = { each: PHONE.tap, deeds: 12, lead: 44, foot: 48 } as const;

/** What a line in water `foot` high has on it, from its top: where the things hung on it begin, how many keepsakes are there as themselves, whether the rest hang there as a bunch, how many of the `others` (the kit) have room, and the lead by how deep she is. */
export function closeHung(foot: number, on: { readonly hunt: boolean; readonly deeds: boolean; readonly keepsakes: number; readonly others: number; readonly share: number }): { readonly first: number; readonly keepsakes: number; readonly bunch: boolean; readonly others: number; readonly lead: number } {
  const first = HIGH.each * (on.hunt ? 3 : 4) + (on.deeds ? HIGH.deeds : 0);
  const deepest = foot - HIGH.foot - HIGH.lead;
  const fit = Math.max(1, Math.floor((deepest - first) / HIGH.each));
  const others = Math.min(on.others, on.keepsakes > 0 ? fit - 1 : fit);
  const bunch = on.keepsakes > fit - others;
  const keepsakes = bunch ? fit - others - 1 : on.keepsakes;
  const least = first + (keepsakes + (bunch ? 1 : 0) + others) * HIGH.each;
  return { first, keepsakes, bunch, others, lead: Math.round(least + Math.max(0, deepest - least) * on.share) };
}

/** What a number on it stands on, as her health does in a hunt: a plate tied to the line. */
const PLATE: CSSProperties = { position: "absolute", left: 1, minWidth: W - 2, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 2, padding: "0 4px 0 3px", background: "var(--ink)", border: "2px solid var(--line)", borderRadius: 9, lineHeight: 1 };
const NUMBER: CSSProperties = { display: "inline-block", fontWeight: 800, fontVariantNumeric: "tabular-nums" };
const long = (n: number, most: number): number => (n > 999 ? 14 : n > 99 ? 16 : most);

/** Her catch in its net, and under it what the fight's deeds would add: one thing to a finger, which says both. */
function Net(props: { readonly n: number; readonly deeds: Parameters<typeof SAY.deeds>[0] }) {
  const say = SAY.catch(props.n);
  const more = props.deeds.length === 0 ? null : SAY.deeds(props.deeds);
  const tip = useTip({ ...say.tip, line: more === null ? say.tip.line : `${say.tip.line} ${more.tip.line}` });
  return (
    <span {...tip} role="img" aria-label={more === null ? say.label : `${say.label}. ${more.label}`} data-tied="" style={{ position: "absolute", left: 0, top: 0, width: W, height: HIGH.each + (more === null ? 0 : HIGH.deeds), pointerEvents: "auto" }}>
      <span data-net="" style={{ display: "block" }}><span style={{ display: "block", width: 56, marginLeft: (W - 56) / 2, scale: ".6", transformOrigin: "50% 0" }}><Sways html={netArt(props.n)} i={1} far={3} /></span></span>
      <span style={{ ...PLATE, top: 21, height: 23 }}>
        <span aria-hidden="true" style={{ flex: "none", lineHeight: 0 }}><Glyph name="catch" size={14} /></span>
        <span data-value-of={VALUE.gold} style={{ ...NUMBER, fontSize: long(props.n, 18) }}>{props.n}</span>
      </span>
      {more !== null && <span data-region="deeds" className="line-number" style={{ position: "absolute", left: 0, right: 0, top: HIGH.each - 2, textAlign: "center", fontSize: 14, color: more.now > 0 ? "var(--game-glow)" : undefined, opacity: more.now > 0 ? 1 : 0.7 }}>+{more.now}</span>}
    </span>
  );
}

/** Her health between two hunts: the number, and how much of the whole it is. */
function Hers(props: { readonly hp: number; readonly max: number; readonly top: number }) {
  const { hp, max } = props;
  const say = SAY.health(hp, max);
  const tip = useTip(say.tip);
  return (
    <span {...tip} role="img" aria-label={say.label} data-her-health="" style={{ position: "absolute", left: 0, top: props.top, width: W, height: HIGH.each, pointerEvents: "auto" }}>
      <span style={{ ...PLATE, top: 3, height: HIGH.each - 6, flexDirection: "column", alignItems: "stretch", gap: 3 }}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 2 }}>
          <span aria-hidden="true" style={{ flex: "none", lineHeight: 0, color: "var(--game-hers)" }}><Glyph name="health" size={14} /></span>
          <span data-value-of={VALUE.hp} style={{ ...NUMBER, fontSize: long(hp, 18) }}>{hp}</span>
        </span>
        <span aria-hidden="true" style={{ flex: "none", height: 7, boxSizing: "border-box", borderRadius: 9, overflow: "hidden", background: LIFE_BAR.gone, border: "1.2px solid var(--game-hers)" }}>
          {/* While curls are on their way it is as full as the number says (homing.tsx `count`). */}
          <span style={{ display: "block", height: "100%", width: `calc(100% * var(--shown, ${hp}) / ${Math.max(1, max)})`, background: "var(--game-hers)", transition: "width 160ms ease-out" }} />
        </span>
      </span>
    </span>
  );
}

/** Where the three of a bunch hang in its bubble, in px, and how large. */
const BUNCH = { at: [[4, 4], [20, 7], [11, 19]], size: 21 } as const;

/** `o`: the page's observation; `now` and `hp`: what she holds, which may be a step ahead of it; `foot`: where the water ends; `piles`: what stands at its foot in a hunt. */
export function PhoneLine(props: { readonly o: Observation; readonly now: Observation; readonly hp: number; readonly box: DesignBox; readonly send: Send<Shape>; readonly foot: number | undefined; readonly piles: ReactNode }) {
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
  const { metres, share } = depthNow(o.run);
  const foot = props.foot ?? box.size.h;
  const at = closeHung(foot, { hunt, deeds: deeds.length > 0, keepsakes: relics.length, others: others.length, share });
  const { end, line } = useLetDown(at.lead, share, level === "off" || frozen);
  const whole = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => whole.current?.style.setProperty("--since", `${Math.round(performance.now()) % 7800}ms`), []);
  const slot = (top: number): CSSProperties => ({ left: 0, top, width: W, height: HIGH.each });
  const hangs = (i: number): CSSProperties => ({ position: "absolute", pointerEvents: "auto", display: "flex", justifyContent: "center", ...slot(at.first + i * HIGH.each) });
  const pressed = at.first - 2 * HIGH.each;
  const bunch = relics.slice(at.keepsakes);
  const name = depthName(o.run.act);
  const lead = <Sways html={leadArt} i={0} far={2} style={{ width: 34, height: 30, marginInline: "auto", scale: ".7", transformOrigin: "50% 0" }} />;
  return (
    <div ref={whole} data-region="run-bar" data-line={level === "off" || frozen ? "" : "alive"} className="display" style={{ position: "absolute", left: 0, top: 0, width: W, height: box.size.h, zIndex: 5, pointerEvents: "none", textTransform: "none", color: "var(--paper)" }}>
      <style>{LINE_CSS}</style>
      <span aria-hidden="true" data-tip-clear="" style={{ position: "absolute", left: 0, top: 0, width: W, height: at.lead + HIGH.lead }} />
      <span aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 74, height: foot, background: "linear-gradient(to right, color-mix(in srgb, var(--ink) 58%, transparent), color-mix(in srgb, var(--ink) 40%, transparent) 50%, transparent)" }} />
      <div ref={line} aria-hidden="true" style={{ position: "absolute", left: W / 2 - 6, top: 0, width: 12, height: at.lead + 3, overflow: "hidden" }}>
        <div dangerouslySetInnerHTML={picture(lineArt(box.size.h))} />
      </div>
      <Net n={now.run.gold} deeds={deeds} />
      {!hunt && <Hers hp={hp} max={now.run.maxHp} top={HIGH.each} />}
      <Pressed w={W} bubble={[40, 2]} control="settings" label="Settings" tip={SETTINGS_TIP} at={slot(pressed)} onClick={() => store.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
        <Sways html={snailArt} i={3} far={0} style={{ margin: `6px 0 0 ${W / 2 - 15}px`, width: 28 }} />
      </Pressed>
      {store.game.words.terms !== undefined && (
        <Pressed w={W} bubble={[42, 1]} control="rules" label="Rules" tip={RULES_TIP} at={slot(pressed + HIGH.each)} onClick={() => openWiki()}>
          <Sways html={seahorseArt} i={4} far={3} style={{ margin: `4px 0 0 ${W / 2 - 13}px`, width: 28, scale: ".78", transformOrigin: "50% 0" }} />
        </Pressed>
      )}
      {relics.length > 0 && (
        <span data-region="relics">
          {relics.slice(0, at.keepsakes).map((r, i) => (
            <span key={r.relic} data-tied="" style={hangs(i)}><Keepsake held={r} i={i} spent={spent.has(r.relic)} room={{ w: W, h: HIGH.each }} /></span>
          ))}
        </span>
      )}
      {at.bunch && (
        <Pressed w={W} bubble={[42, 1]} control="keepsakes" label={SAY.keepsakes.label} tip={SAY.keepsakes.tip} at={slot(at.first + at.keepsakes * HIGH.each)} onClick={() => send({ kind: "drawer", open: KEEPSAKE_DRAWER })}>
          {/* What any of them does in a hunt comes out of here. */}
          {bunch.reduce<ReactNode>((it, r) => <Held kept={r.relic} spent={false}>{it}</Held>, (
            <Sways i={5} far={4} style={{ position: "relative", width: W, height: HIGH.each }}>
              {bunch.slice(0, BUNCH.at.length).map((r, i) => <span key={r.relic} style={{ position: "absolute", left: BUNCH.at[i]![0], top: BUNCH.at[i]![1] }}><Art artKey={ART.relic(r.relic)} w={BUNCH.size} h={BUNCH.size} fit="contain" /></span>)}
            </Sways>
          ))}
        </Pressed>
      )}
      {others.slice(0, at.others).map((t, i) => <span key={t.key} data-tied="" style={hangs(at.keepsakes + (at.bunch ? 1 : 0) + i)}>{t.it}</span>)}
      <div ref={end} style={{ position: "absolute", left: 0, top: at.lead, width: W, height: HIGH.lead }}>
        {o.run.map === undefined ? <Depth name={name}>{lead}</Depth> : <Pressed w={W} bubble={[40, -1]} control="map" label={SAY.map.label} tip={{ title: name, line: SAY.map.tip.line }} at={{ ...slot(0), height: HIGH.lead }} onClick={() => send({ kind: "drawer", open: MAP_DRAWER })}>{lead}</Pressed>}
        <span role="img" aria-label={`${name}, ${metres} metres`} style={{ position: "absolute", left: 0, minWidth: W, top: 30, display: "flex", justifyContent: "center" }}><span className="line-number" style={{ fontSize: 14 }}>{metres} m</span></span>
      </div>
      <div style={{ position: "absolute", left: 0, top: foot - HIGH.foot, width: W, height: HIGH.foot, pointerEvents: "auto" }}>
        {props.piles ?? (
          <span data-zone="deck">
            <Pressed w={W} bubble={[46, 1]} control="gang" label={SAY.gang.label} tip={SAY.gang.tip} at={{ ...slot(0), height: HIGH.foot }} onClick={() => send({ kind: "drawer", open: GANG_DRAWER })}>
              <span data-hangs="" aria-hidden="true" style={{ display: "block", width: 48 }}><span style={{ display: "block", scale: ".8", transformOrigin: "50% 12%" }} dangerouslySetInnerHTML={picture(cardsArt)} /></span>
            </Pressed>
          </span>
        )}
      </div>
      {shell.saveError !== null && <span className="ink small" style={{ position: "absolute", left: W + 8, bottom: 8, padding: "4px 10px", whiteSpace: "nowrap" }}>Not saving: this browser blocked storage.</span>}
    </div>
  );
}
