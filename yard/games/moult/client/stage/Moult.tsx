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
import { RULES, TUNING } from "../../mechanics/moult.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import type { EndCost } from "../../mechanics/ends.ts";
import { costsHer, healthLost } from "../ends.tsx";
import type { Shape } from "../engine.tsx";
import { paintOf } from "../signs/signs.ts";
import { INK } from "../skin.tsx";
import { useCounted } from "../pages/goes.tsx";
import { castNow, climbs } from "./castnow.ts";
import { MOULT_KEY } from "./keys.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import type { Layout, Placed } from "../table.tsx";
import { HARDENS } from "./told.ts";

/** The two numbers of a turn, her Shell and her energy, are the largest on the page and the same size. */
export const BIG = 42;

const said = (id: string): string => RULES.find((r) => r.id === id)?.text ?? "";

/** What a moult now does to the fight, in words: what it gives, who turns on her, and what ending the turn costs. `hit`: who strikes her for it on the spot, and how hard. */
export type Climb = { readonly then: EncounterView | null; readonly hit: { readonly by: string; readonly n: number } | undefined; /** What it costs her to end the turn now, and after it. */ readonly ends: { readonly now: EndCost; readonly after: EndCost } | null };
export function climbWords(v: MoultView, { then, hit, ends }: Climb): string {
  if (v.moult.why !== null) return v.moult.why;
  const after = v.moult.after > 0 ? `, ${v.moult.after} Shell back at once` : "";
  const gives = `${v.shell} Shell off${v.old > 0 ? `, ${v.old < v.shell ? `${v.old} of it ` : ""}counted double because it was on last turn` : ""}: ${v.moult.might} Might, 1 for every ${TUNING.per}${after}.${v.idle > 0 ? ` ${v.idle} of it gives none this turn.` : ""} Your shell then holds ${then === null ? v.holds : (then.mech?.["moult"] as unknown as MoultView | undefined)?.holds ?? v.holds}.`;
  if (then === null) return `${v.moult.health > 0 ? `Costs ${v.moult.health} health. ` : ""}${gives}`;
  const turned = then.enemies.filter((e) => v.moult.smells.includes(e.uid));
  // What each of them does then stands over it while this is pointed at, as it will land.
  const names = [...new Set(turned.map((e) => e.name))], smell = names.map((n) => {
    const them = turned.filter((e) => e.name === n);
    // One she had fed comes as well, and its move with it (a player lost a limb and 7 health to it, 2026-12-23).
    return `${them.length > 1 ? "Each " : ""}${n} smells it${them.some((e) => v.busy.includes(e.uid)) ? ", stops eating and comes" : ""}.`;
  }).join(" ");
  const cost = ends === null ? "" : ((was, is) => ` End the turn then and ${is}${was === is ? "" : ends.now.dies === null && ends.after.dies === null ? `, not ${healthLost(ends.now)}` : `; end it now and ${was}`}.`)(costsHer(ends.now), costsHer(ends.after));
  return `${v.moult.health > 0 ? `Costs ${v.moult.health} health. ` : ""}${gives}${(v.moult.taken ?? 0) > 0 ? ` The other ${v.moult.taken} Might goes to them.` : ""}${smell === "" ? "" : ` ${smell}`}${hit === undefined ? "" : ` ${hit.by} hits you for ${hit.n} at once.`}${cost}`;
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

export function MoultControl(props: { readonly view: MoultView; readonly climb: Climb; readonly legal: readonly Legal<Shape>[]; readonly onPeek: (on: boolean) => void; readonly phone: boolean; /** Her turn begins, and what she put on hardens: what it pays goes up. */ readonly hardens: boolean }) {
  const { view: v, onPeek, phone } = props;
  const host = useRef<HTMLSpanElement>(null);
  useMoultKey(host);
  const can = props.legal.some((l) => l.key === MOULT_KEY);
  // Its reason is the rule's own; while a step plays there is none, and it only waits.
  const why = v.moult.why ?? undefined, pays = useCounted(v.moult.might, v.moult.might, 0, 0, HARDENS.ms);
  const tip = useTip({ title: "Moult", line: climbWords(v, props.climb), key: "M" });
  const off = () => onPeek(false);
  // As high as its longest reason needs from the start, so nothing over it moves when there is one.
  return (
    <span ref={host} onPointerEnter={() => onPeek(can)} onPointerDown={() => onPeek(can)} onPointerLeave={off} onPointerCancel={off} onFocus={(e) => onPeek(can && e.target.matches(":focus-visible"))} onBlur={off} style={{ display: "block" }}>
      {/* A tap on it while its own words are open is a press on it (Tip.tsx), and not only the end of them. */}
      <ActionButton actionKey={MOULT_KEY} reason={why} tip={tip} control="moult" attrs={{ ...(tip["aria-describedby"] === undefined ? {} : { "data-tip-through": "" }), ...(why === undefined ? {} : { "data-why": "" }) }} onPressed={off} style={{ width: "100%", height: phone ? 60 : 66, padding: "3px 10px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, textTransform: "none" }}>
        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.1, textAlign: "left" }}>
          <span className="display" style={{ fontSize: "var(--fs-xl)" }}>Moult</span>
          {why !== undefined ? <span style={{ fontSize: phone ? 14 : "var(--fs-sm)" }}>{why}</span> : (
            <span aria-label={`${pays} Might`} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 26, lineHeight: 1 }}>
              <Glyph name="grit" size={26} />
              <span className={["display", ...(props.hardens ? ["m-pays"] : [])].join(" ")} style={{ display: "inline-block" }}>{pays}</span>
            </span>
          )}
        </span>
        {why === undefined && (
          <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "var(--fs-xl)" }}>
            {v.moult.cost}
            <Glyph name="energy" size={20} />
            {v.moult.health > 0 && <><span style={{ marginLeft: 5 }}>{v.moult.health}</span><Glyph name="health" size={18} /></>}
          </span>
        )}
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
        <Glyph name={glyph} size={small ? 15 : 20} />
        <span style={{ fontSize: small ? 15 : "var(--fs-lg)", lineHeight: 1 }}>Cast</span>
        <span style={{ fontSize: small ? 17 : "var(--fs-xl)", lineHeight: 1 }}>{n}</span>
      </span>
    </>
  );
}

/** The two blues of the bar as they are on her: what is still on from last turn is deep and edged with gold, what she has put on since is pale and its edge drawn; and what a card pointed at would add is paler still. */
const BLUES = { old: { background: INK.sky, boxShadow: `inset 0 0 0 1.5px ${INK.horn}` }, new: { background: "#a9c3e4", boxShadow: `inset 0 0 0 1px ${INK.line}` }, adds: { background: "#a9c3e466", boxShadow: `inset 0 0 0 1px ${INK.line}88` } } as const;
const PAYS_CSS = `@keyframes m-pays { 30% { transform: scale(1.7); } } .m-pays { transform-origin: 0 80%; animation: m-pays ${HARDENS.ms + 250}ms ease-out; } @keyframes m-twice { 0%, 60% { opacity: 0; } } .m-twice { animation: m-twice ${HARDENS.blue}ms ease-out; }`;
/** Her Shell against what it holds: the number, and one bar as long as the shell is large, marked at every 5. */
export function ShellGauge(props: { readonly view: MoultView; readonly shell: number; readonly field: string; readonly peek: MoultView | null; readonly adds: number | null; readonly hardens: boolean; readonly phone: boolean; readonly style?: CSSProperties }) {
  const { view: v, shell } = props;
  const holds = props.peek?.holds ?? v.holds;
  // As she climbs out it runs down with her, and is not gone before her.
  const left = useSyncExternalStore(climbs.subscribe, climbs.get, climbs.get);
  const shown = props.peek?.shell ?? Math.max(shell, left ?? 0), old = Math.min(((props.peek ?? v) as { readonly old?: number }).old ?? shown, shown);
  const part = (n: number): string => `${holds === 0 ? 0 : Math.min(100, (100 * n) / holds)}%`, quick = "width var(--t-fast) ease-out";
  const every = (100 * 5) / Math.max(5, holds), marks = `repeating-linear-gradient(90deg, transparent 0 calc(${every}% - 1px), var(--line) calc(${every}% - 1px) ${every}%)`;
  const twice = props.peek === null && shown > 0 ? Math.max(0, old - v.idle) : 0, tall = props.phone ? 15 : 18;
  const tip = useTip({ title: `Shell ${shell} of ${v.holds}`, line: said("moult.shell") });
  return (
    <span {...tip} data-region="shell" data-tip-clear="" role="img" aria-label={`Shell ${shell} of ${v.holds}`} style={{ display: "flex", flexDirection: "column", gap: 3, ...props.style }}>
      <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <span style={{ fontSize: "var(--fs-lg)" }}>{v.soft && shell === 0 ? "Soft" : "Shell"}</span>
        <span className="display" style={{ fontSize: BIG, lineHeight: 0.9, whiteSpace: "nowrap" }}>
          {props.peek === null ? null : <span style={{ opacity: 0.65, fontSize: "var(--fs-lg)" }}><span data-value-of={props.field}>{shell}</span> &rarr; </span>}
          <span {...(props.peek === null ? { "data-value-of": props.field } : { style: { color: "var(--focus)" } })}>{shown}</span>
          <span style={{ opacity: holds > v.holds ? 1 : 0.65, fontSize: "var(--fs-lg)", ...(holds > v.holds ? { color: "var(--focus)" } : {}) }}> of {holds}</span>
        </span>
      </span>
      <span aria-hidden="true" style={{ position: "relative", height: tall, borderRadius: 3, overflow: "hidden", border: "var(--stroke-hair) solid var(--line)" }}>
        {props.adds !== null && props.peek === null && <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: part(props.adds), ...BLUES.adds }} />}
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: part(shown), ...BLUES.new, ...(shown === 0 ? { boxShadow: "none" } : {}), transition: quick }} />
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: part(old), ...BLUES.old, ...(old === 0 ? { boxShadow: "none" } : {}), transition: props.hardens ? `width ${HARDENS.blue}ms ease-in-out` : quick }} />
        <span style={{ position: "absolute", inset: 0, backgroundImage: marks }} />
        {/* What the old part of it is worth, on that part (a player learned it by luck in the fourth turn, 2026-12-23); beside it where it is too short to hold the words. */}
        {twice > 0 && <span className={["display", ...(props.hardens ? ["m-twice"] : [])].join(" ")} data-twice={twice} style={{ position: "absolute", top: 0, bottom: 0, display: "flex", alignItems: "center", fontSize: tall - 2, lineHeight: 1, ...(old / holds < 0.15 ? { left: part(old), paddingLeft: 3, color: INK.line } : { left: 0, width: part(old), justifyContent: "center", color: INK.vellum }) }}>&times;2</span>}
      </span>
    </span>
  );
}

/** All of it, in one block that stands behind her. */
export function Shelled(props: Parameters<typeof MoultControl>[0] & { readonly shell: number; readonly field: string; readonly peeking: boolean; readonly adds: number | null; readonly style: CSSProperties }) {
  const { view: v } = props;
  const peek = props.peeking && props.climb.then !== null ? ((props.climb.then.mech?.["moult"] as unknown as MoultView | undefined) ?? null) : null;
  return (
    <div data-region="moult" className="plate" style={{ ...props.style, display: "flex", flexDirection: "column", gap: props.phone ? 4 : 8, padding: 8 }}>
      <style>{PAYS_CSS}</style>
      <ShellGauge view={v} shell={props.shell} field={props.field} peek={peek} adds={props.adds} hardens={props.hardens} phone={props.phone} />
      <Limbs v={v} />
      <MoultControl view={v} climb={props.climb} legal={props.legal} onPeek={props.onPeek} phone={props.phone} hardens={props.hardens} />
    </div>
  );
}
