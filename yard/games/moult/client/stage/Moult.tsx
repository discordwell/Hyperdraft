// Her shell as it is, and the moult: the number against what the shell holds, her four limbs, the cast with what is in
// it, and the control she climbs out by. The control says its cost and what it gives before the press; while it is
// pointed at, held by a finger or has the focus, the page shows the fight as it would then stand (`onPeek`, fight.tsx).

import type { CSSProperties } from "react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import type { EncounterView } from "../../../../packages/core/src/index.ts";
import type { Legal } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { DOUBLE, RULES } from "../../mechanics/moult.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import type { EndCost, Range } from "../../mechanics/ends.ts";
import { costsHer, healthLost, wakesWith } from "../ends.tsx";
import type { Shape } from "../engine.tsx";
import { paintOf } from "../signs/signs.ts";
import { useCounted, usePace } from "../pages/goes.tsx";
import { castNow, climbs } from "./castnow.ts";
import { MOULT_KEY } from "./keys.ts";
import { BAR_CSS, PARTS, ShellBar, useFistsFly, useHardened, useRolled } from "./ShellBar.tsx";
import type { Cut } from "./worth.ts";
import { cutOf, fistsOn, spanOf } from "./worth.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import type { Layout, Placed } from "../table.tsx";

/** The two numbers of a turn, her Shell and her energy, are the largest on the page and the same size. */
export const BIG = 42;

const said = (id: string): string => RULES.find((r) => r.id === id)?.text ?? "";

/** What a moult now does to the fight, in words: what it gives, who turns on her, and what ending the turn costs. `hit`: who strikes her for it on the spot, and how hard. */
export type Climb = { readonly then: EncounterView | null; readonly hit: { readonly by: string; readonly n: number } | undefined; /** What it costs her to end the turn now, and after it. */ readonly ends: { readonly now: EndCost; readonly after: EndCost } | null };
export function climbWords(v: MoultView, { then, hit, ends }: Climb): string {
  if (v.moult.why !== null) return v.moult.why;
  const after = v.moult.after > 0 ? `, ${v.moult.after} Shell back at once` : "";
  const gives = `${v.shell} Shell off${v.old > 0 ? `, ${v.old < v.shell ? `${v.old} of it ` : ""}counted double because it was on last turn` : ""}: ${v.moult.might} Might, ${v.moult.each} for every ${v.moult.per}${after}.${v.idle > 0 ? ` ${v.idle} of it gives none this turn.` : ""}${(v.moult.cord ?? 0) > 0 ? ` ${v.moult.cord} of it is the Trophy Cord's.` : ""} Your shell then holds ${then === null ? v.holds : (then.mech?.["moult"] as unknown as MoultView | undefined)?.holds ?? v.holds}.`;
  if (then === null) return `${v.moult.health > 0 ? `Costs ${v.moult.health} health. ` : ""}${gives}`;
  const turned = then.enemies.filter((e) => v.moult.smells.includes(e.uid));
  // What each of them does then stands over it while this is pointed at, as it will land.
  const names = [...new Set(turned.map((e) => e.name))], smell = names.map((n) => {
    const them = turned.filter((e) => e.name === n);
    // One she had fed comes as well, and its move with it (a player lost a limb and 7 health to it, 2026-12-23).
    if (them.some((e) => (e.traits ?? []).some((t) => t.id === "toCast"))) return `${n} comes for your cast.`;
    return `${them.length > 1 ? "Each " : ""}${n} smells it${them.some((e) => v.busy.includes(e.uid)) ? ", stops eating and comes" : ""}.`;
  }).join(" ");
  // A moult is no card, and leaves her bare under the Thumb-splitter's arm: that is said before the press (2026-12-23).
  const falls = then.enemies.filter((e) => e.intent?.action === ("blow" as string) && (e.traits ?? []).some((t) => t.id === "atFirst")).map((e) => ` The ${e.name}'s arm is still folded back: the next card you play brings it down on ${then.block > 0 ? `${then.block} Shell` : "a bare body"}.`).join("");
  const cost = ends === null ? "" : ((was, is) => ` End the turn then and ${is}${was === is ? "" : ends.now.dies === null && ends.after.dies === null ? (healthLost(ends.now) === healthLost(ends.after) || ends.after.most <= 0 || ends.after.might !== undefined ? "" : `, not ${healthLost(ends.now)}`) : `; end it now and ${was}`}.`)(costsHer(ends.now), costsHer(ends.after));
  return `${v.moult.health > 0 ? `Costs ${v.moult.health} health. ` : ""}${gives}${(v.moult.taken ?? 0) > 0 ? ` The other ${v.moult.taken} Might goes to them.` : ""}${smell === "" ? "" : ` ${smell}`}${hit === undefined ? "" : ` ${hit.by} hits you for ${hit.n} at once.`}${falls}${cost}`;
}

/** M climbs out, as the control does, when nothing lies over the page and no field is being typed in. */
function useMoultKey(ref: { readonly current: HTMLElement | null }): void {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "m" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLElement && e.target.closest("input,textarea,select") !== null) return;
      if (document.body.hasAttribute("data-page-over")) return;
      ref.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.click();
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [ref]);
}

export function MoultControl(props: { readonly view: MoultView; /** The fists on the bar. */ readonly pays: number; /** What of the Trophy Cord comes to it. */ readonly cord: number; readonly climb: Climb; readonly legal: readonly Legal<Shape>[]; readonly onPeek: (on: boolean) => void; readonly phone: boolean; /** What she put on has hardened as this turn began: what it pays went up. */ readonly hardened: boolean }) {
  const { view: v, onPeek, phone } = props;
  const host = useRef<HTMLSpanElement>(null);
  useMoultKey(host);
  const can = props.legal.some((l) => l.key === MOULT_KEY);
  // Its reason is the rule's own; while a step plays there is none, and it only waits.
  const why = v.moult.why ?? undefined, counts = useCounted(props.pays, props.pays, 0, props.hardened ? PARTS.waits : 0, props.hardened ? PARTS.ms : 1), pays = props.hardened ? counts : props.pays, { cord } = props;
  const tip = useTip({ title: "Moult", line: climbWords(v, props.climb), key: "M" });
  const off = () => onPeek(false);
  // Where it cannot be pressed it is grey, and its note says why.
  return (
    <span ref={host} onPointerEnter={() => onPeek(can)} onPointerDown={() => onPeek(can)} onPointerLeave={off} onPointerCancel={off} onFocus={(e) => onPeek(can && e.target.matches(":focus-visible"))} onBlur={off} style={{ display: "block" }}>
      {/* A tap on it while its own words are open is a press on it (Tip.tsx), and not only the end of them. */}
      <ActionButton actionKey={MOULT_KEY} reason={why} tip={tip} control="moult" attrs={{ ...(tip["aria-describedby"] === undefined ? {} : { "data-tip-through": "" }), ...(why === undefined ? {} : { "data-why": "" }) }} onPressed={off} style={{ width: "100%", height: phone ? 58 : 62, padding: "3px 10px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, textTransform: "none" }}>
        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.1, textAlign: "left" }}>
          <span className="display" style={{ fontSize: "var(--fs-xl)" }}>Moult</span>
          <span aria-label={`${pays + cord} Might`} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 26, lineHeight: 1 }}>
            <Glyph name="grit" size={26} />
            <span className={["display", ...(props.hardened ? ["m-pays"] : [])].join(" ")} style={{ display: "inline-block" }}>{pays}{cord > 0 && `+${cord}`}</span>
          </span>
        </span>
        <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "var(--fs-xl)" }}>
          {/* What costs health and no energy says the health alone: a phone has no room for a 0 beside it. */}
          {(v.moult.cost > 0 || v.moult.health === 0) && <>{v.moult.cost}<Glyph name="energy" size={20} /></>}
          {v.moult.health > 0 && <><span style={{ marginLeft: v.moult.cost > 0 ? 5 : 0 }}>{v.moult.health}</span><Glyph name="health" size={18} /></>}
        </span>
      </ActionButton>
    </span>
  );
}

/** Her four limbs: those she has painted, those she has lost pale. */
/** What the limbs have of the width of her Shell, beside their word. */
const LIMBS_W = 144;
function Limbs(props: { readonly v: MoultView }) {
  // Five stand as large as they are; with more they get smaller, and stay in their row.
  const { limbs, lost, fewer } = props.v, wide = Math.min(22, Math.floor(LIMBS_W / (limbs + lost)) - 4);
  const tip = useTip({ title: `Limbs ${limbs} of ${limbs + lost}`, line: `${said("moult.limb")}${fewer > 0 ? ` You draw ${fewer} fewer now.` : ""}` });
  return (
    <span {...tip} data-limbs={limbs} role="img" aria-label={`Limbs ${limbs} of ${limbs + lost}`} style={{ display: "flex", alignItems: "center", gap: 4 }}>
      {/* As Shell has its word (the lead: "Limbs", in the same line at the same size, 2026-12-23). */}
      <span style={{ marginRight: "auto", fontSize: "var(--fs-lg)", lineHeight: 1 }}>Limbs</span>
      {Array.from({ length: limbs + lost }, (_, i) => (
        <svg key={i} width={wide} height={wide} viewBox="0 0 24 24" aria-hidden="true" opacity={i < limbs ? 1 : 0.5} dangerouslySetInnerHTML={{ __html: paintOf(i < limbs ? "limb" : "shamClaw") }} />
      ))}
    </span>
  );
}

/** The shells that are hers and that she is not in, each with its name and its number over its empty collar: what is in the one that lies behind her, and what is left in the one that stands before her. */
export function CastPlate(props: { readonly v: MoultView; readonly at: Layout["cast"]; /** She has the Lodger: it is said what comes out of it as her turn ends. */ readonly lodger?: boolean; /** Where she stands: the shell itself says what its number says. */ readonly her: Placed; /** How far down the tags of her cards in play reach: its own sign stands clear under them. */ readonly under: number }) {
  const { cast, stand } = props.v;
  const lodges = (n: number): string => (props.lodger === true ? ` As your turn ends it deals ${n} damage to every foe, and half of it is gone.` : "");
  const lost = useSyncExternalStore(castNow.subscribe, castNow.get, castNow.get);
  const place = useSyncExternalStore(castNow.subscribe, castNow.place, castNow.place), there = (which: "lies" | "stands"): boolean => place === undefined || place === "both" || place === which;
  return (
    <>
      {cast > 0 && there("lies") && <OneCast n={cast} glyph="cast" says={{ title: `Your cast, ${cast} Shell in it`, line: `The shell you shed last. Cards use it${stand === null ? "" : " before the one in front of you"}.${lodges(cast)}` }} at={props.at.lies} her={props.her} under={props.under} />}
      {stand !== null && there("stands") && <OneCast n={Math.max(0, stand.hp - lost)} glyph="stand" says={{ title: `Standing cast, ${stand.hp} of ${stand.of} Shell`, line: `It takes the hits before you do.${cast > 0 ? "" : lodges(stand.hp)}` }} at={props.at.stands} her={props.her} under={props.under} />}
    </>
  );
}
function OneCast(props: { readonly n: number; readonly glyph: string; readonly says: { readonly title: string; readonly line: string }; readonly at: Layout["cast"]["lies"]; readonly her: Placed; readonly under: number }) {
  const { n, glyph, says, her: { feet, height } } = props, tip = useTip(says);
  const small = props.at.w < 100, r = { ...props.at, y: Math.max(props.at.y, props.under) };
  return (
    <>
      <span {...tip} aria-hidden="true" data-region="cast-body" style={at({ x: r.x + r.w / 2 - 0.3 * height, y: r.y + r.h, w: height * 0.6, h: Math.max(0, feet.y - r.y - r.h) })} />
      <span {...tip} data-region="cast" data-tip-clear="" className="display" role="img" aria-label={says.title} style={{ ...at(r), boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: 0, background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)", zIndex: "var(--z-live)" }}>
        <Glyph name={glyph} size={small ? 19 : 26} />
        <span style={{ fontSize: small ? 18 : 24, lineHeight: 1 }}>{n}</span>
      </span>
    </>
  );
}

const PAYS_CSS = `@keyframes m-pays { 30% { transform: scale(1.7); } } .m-pays { transform-origin: 0 80%; animation: m-pays calc(${PARTS.ms}ms * var(--pace, 1)) calc(${PARTS.waits + 120}ms * var(--pace, 1)) ease-out; }
[data-control="moult"][data-why] svg { filter: grayscale(1); opacity: .6; }`;
/** Her Shell against what it holds: the number, and the bar as long as the shell is large, cut into what a moult makes of it. */
export function ShellGauge(props: { readonly view: MoultView; readonly shell: number; readonly shown: number; readonly cut: Cut; readonly then: Cut | null; readonly was: Cut | null; readonly field: string; readonly peek: MoultView | null; /** `peek` is her as she wakes. */ readonly woken: boolean; /** What she wakes with, if the turn ends as the page shows her; null where that is not asked. */ readonly wakes: Range | null; readonly phone: boolean; readonly wide: number }) {
  const { view: v, shell, shown } = props, { holds, boundless } = props.peek ?? v, after = props.peek === null ? null : cutOf(props.peek), high = props.phone ? 34 : 42;
  // A stranger had 27, thought to keep 20 and woke with 9: what is left of it stands beside it, and what goes is struck on the bar (2026-12-23).
  const has = props.peek?.shell ?? shell, wakes = props.wakes !== null && !props.woken && (props.wakes.least !== has || props.wakes.most !== has) ? props.wakes : null, left = wakes?.least ?? null;
  const tip = useTip({ title: v.boundless ? `Shell ${shell}` : `Shell ${shell} of ${v.holds}`, line: `${wakes === null ? "" : `If you end the turn now you wake with ${healthLost(wakes)}. `}${v.boundless ? "Your shell holds any amount." : `What goes over ${v.holds} is lost.`} ${DOUBLE}` });
  return (
    <span {...tip} data-region="shell" data-tip-clear="" role="img" aria-label={`Shell ${shell}${v.boundless ? "" : ` of ${v.holds}`}${wakes === null ? "" : `, ${healthLost(wakes)} as you wake`}`} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <span style={{ fontSize: "var(--fs-lg)" }}>{v.soft && shell === 0 ? "Soft" : "Shell"}</span>
        <span className="display" style={{ fontSize: BIG, lineHeight: 0.9, whiteSpace: "nowrap" }}>
          {props.peek === null ? null : <span style={{ opacity: 0.65, fontSize: "var(--fs-lg)" }}><span data-value-of={props.field}>{shell}</span> &rarr; </span>}
          {/* On its way it is this page's to count (`useRolled`), and the field's number when it is there: the shell would count a slow page's once more. */}
          <span {...(props.peek !== null ? { style: { color: "var(--focus)" } } : shown === shell ? { "data-value-of": props.field } : {})}>{props.woken && props.wakes !== null ? wakesWith(props.wakes) : shown}</span>
          {wakes !== null && <span data-wakes={wakesWith(wakes)} style={{ fontSize: props.phone ? 22 : 28 }}><span style={{ opacity: 0.65, fontSize: "var(--fs-lg)" }}> &rarr; </span>{wakesWith(wakes)}</span>}
          {/* The most of a thing is the number under a thin line, as in the margin. There is no room for it beside what is left, and the bar is as long. */}
          {!boundless && wakes === null && <span data-most="" style={{ display: "inline-block", verticalAlign: "baseline", marginLeft: 6, paddingTop: 2, borderTop: "1.5px solid currentcolor", lineHeight: 1, opacity: holds > v.holds ? 1 : 0.65, fontSize: "var(--fs-lg)", ...(holds > v.holds ? { color: "var(--focus)" } : {}) }}>{holds}</span>}
        </span>
      </span>
      <span style={{ position: "relative", display: "flex" }}>
        <ShellBar cut={props.cut} then={props.then} was={props.was} span={spanOf(v, props.cut.end)} wide={props.wide} high={high} left={left} unseen={after !== null} />
        {after !== null && <span style={{ position: "absolute", inset: 0, display: "flex" }}><ShellBar cut={after} then={null} was={null} span={spanOf({ holds, boundless }, after.end)} wide={props.wide} high={high} left={left} /></span>}
      </span>
    </span>
  );
}

/** All of it, in one block that stands behind her. */
export function Shelled(props: Omit<Parameters<typeof MoultControl>[0], "pays" | "cord" | "hardened"> & { /** Her turn begins, and it hardens now. */ readonly hardens: boolean; /** A step is told. */ readonly told: boolean; readonly shell: number; readonly field: string; /** Her as she would be: after the moult, while that is pointed at; as she wakes, while End turn is (`woken`). */ readonly peek: MoultView | null; readonly woken: boolean; readonly wakes: Range | null; readonly adds: number | null; readonly wide: number; readonly style: CSSProperties }) {
  const { view: v, shell, peek } = props;
  // As she climbs out it runs down with her, and is not gone before her.
  const left = useSyncExternalStore(climbs.subscribe, climbs.get, climbs.get), pace = usePace(), on = useRolled(shell, left === null ? null : Math.max(shell, left), props.told, pace), now = cutOf({ ...v, shell: on });
  const was = useHardened(now, props.hardens), bar = useRef<HTMLDivElement>(null), pad = 8;
  useFistsFly(bar, left !== null, fistsOn(now), pace);
  return (
    <div ref={bar} data-region="moult" className="plate" style={{ ...props.style, display: "flex", flexDirection: "column", gap: props.phone ? 4 : 6, padding: pad }}>
      <style>{`${PAYS_CSS} ${BAR_CSS}`}</style>
      <ShellGauge view={v} shell={shell} shown={peek?.shell ?? on} cut={now} then={props.adds === null ? null : cutOf({ ...v, shell: props.adds })} was={was} field={props.field} peek={peek} woken={props.woken} wakes={props.wakes} phone={props.phone} wide={props.wide - 2 * pad - 2} />
      <Limbs v={props.woken && peek !== null ? peek : v} />
      {/* As she wakes the bar has other fists, and the button's number is as many. */}
      <MoultControl view={v} pays={fistsOn(props.woken && peek !== null ? cutOf(peek) : now)} cord={(props.woken && peek !== null ? peek : v).moult.cord ?? 0} climb={props.climb} legal={props.legal} onPeek={props.onPeek} phone={props.phone} hardened={was !== null} />
    </div>
  );
}
