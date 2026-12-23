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
import { coming } from "../../../../packages/core/src/index.ts";
import { RULES, TUNING } from "../../mechanics/moult.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import { MANNER } from "../book/manner.ts";
import type { Shape } from "../engine.tsx";
import { paintOf } from "../signs/signs.ts";
import { castNow } from "./castnow.ts";
import { MOULT_KEY } from "./keys.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import type { Layout } from "../table.tsx";

/** The two numbers of a turn, her Shell and her energy, are the largest on the page and the same size. */
export const BIG = 42;

const said = (id: string): string => RULES.find((r) => r.id === id)?.text ?? "";

/** What a moult now does to the fight, in words: what it gives, who turns on her, and what ending the turn then costs. */
export function climbWords(v: MoultView, now: EncounterView, then: EncounterView | null): string {
  if (v.moult.why !== null) return v.moult.why;
  const after = v.moult.after > 0 ? `, ${v.moult.after} Shell back at once` : "";
  const gives = `${v.shell} Shell off, ${v.moult.might} Might (1 for every ${TUNING.per})${after}. Your shell then holds ${then === null ? v.holds : (then.mech?.["moult"] as unknown as MoultView | undefined)?.holds ?? v.holds}.`;
  if (then === null) return `${v.moult.health > 0 ? `Costs ${v.moult.health} health. ` : ""}${gives}`;
  const turned = then.enemies.filter((e) => v.moult.smells.includes(e.uid));
  const smell = turned.map((e) => `${e.name} smells it: ${(e.intent?.text ?? "it goes for you").replace(/\.$/, "")}.`).join(" ");
  const cost = coming(then.incoming).afterBlock;
  const was = coming(now.incoming).afterBlock;
  return `${v.moult.health > 0 ? `Costs ${v.moult.health} health. ` : ""}${gives}${smell === "" ? "" : ` ${smell}`} End the turn then and you lose ${cost} health${was === cost ? "" : `, not ${was}`}.`;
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

export function MoultControl(props: { readonly view: MoultView; readonly enc: EncounterView; readonly then: EncounterView | null; readonly legal: readonly Legal<Shape>[]; readonly onPeek: (on: boolean) => void; readonly phone: boolean }) {
  const { view: v, onPeek, phone } = props;
  const host = useRef<HTMLSpanElement>(null);
  useMoultKey(host);
  const can = props.legal.some((l) => l.key === MOULT_KEY);
  // Its reason is the rule's own; while a step plays there is none, and it only waits.
  const why = v.moult.why ?? undefined;
  const tip = useTip({ title: "Moult", line: climbWords(v, props.enc, props.then), key: "M" });
  const off = () => onPeek(false);
  return (
    <span ref={host} onPointerEnter={() => onPeek(can)} onPointerDown={() => onPeek(can)} onPointerLeave={off} onPointerCancel={off} onFocus={(e) => onPeek(can && e.target.matches(":focus-visible"))} onBlur={off} style={{ display: "block" }}>
      <ActionButton actionKey={MOULT_KEY} reason={why} tip={tip} control="moult" onPressed={off} style={{ width: "100%", minHeight: phone ? 48 : 60, padding: "3px 10px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, textTransform: "none" }}>
        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.1, textAlign: "left" }}>
          <span className="display" style={{ fontSize: "var(--fs-xl)" }}>Moult</span>
          <span style={{ fontSize: "var(--fs-sm)" }}>{why ?? `${v.moult.might} Might`}</span>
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

/** Her four limbs: those she has filled, those she has lost open. */
function Limbs(props: { readonly v: MoultView }) {
  const { limbs, lost, fewer } = props.v;
  const tip = useTip({ title: `Limbs ${limbs} of ${limbs + lost}`, line: `${said("moult.limb")}${fewer > 0 ? ` You draw ${fewer} fewer now.` : ""}` });
  return (
    <span {...tip} data-limbs={limbs} role="img" aria-label={`Limbs ${limbs} of ${limbs + lost}`} style={{ display: "inline-flex", gap: 4 }}>
      {Array.from({ length: limbs + lost }, (_, i) => MANNER.id === "book" ? (
        <svg key={i} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" opacity={i < limbs ? 1 : 0.5} dangerouslySetInnerHTML={{ __html: paintOf(i < limbs ? "limb" : "shamClaw") }} />
      ) : (
        <svg key={i} width="18" height="22" viewBox="0 0 18 22" aria-hidden="true">
          <path d="M5 21 3 13 8 8 8 3Q9 1 11 3L12 7 15 4 15 9 11 13 10 21Z" fill={i < limbs ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" opacity={i < limbs ? 1 : 0.5} />
        </svg>
      ))}
    </span>
  );
}

/** The shell she shed, its number under its own feet as a health box is: what is in it while it lies, what it has left while it stands. */
export function CastPlate(props: { readonly v: MoultView; readonly at: Layout["cast"] }) {
  const { cast, stand } = props.v;
  const tip = useTip({ title: stand === null ? `The cast: ${cast} Shell in it` : `The cast stands: ${stand.hp} of ${stand.of}`, line: said("moult.cast") });
  const lost = useSyncExternalStore(castNow.subscribe, castNow.get, castNow.get);
  if (cast === 0 && stand === null) return null;
  const r = stand === null ? props.at.lies : props.at.stands;
  return (
    <span {...tip} data-region="cast" data-tip-clear="" className="plate" role="img" aria-label={stand === null ? `Cast ${cast}` : `Standing cast ${stand.hp} of ${stand.of}`} style={{ ...at(r), boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: 0, zIndex: "var(--z-live)" }}>
      <Glyph name={stand === null ? "cast" : "stand"} size={22} />
      <span className="display" style={{ fontSize: "var(--fs-xl)", lineHeight: 1 }}>{stand === null ? cast : Math.max(0, stand.hp - lost)}</span>
    </span>
  );
}

/** Her Shell against what it holds: the number, and one bar as long as the shell is large, marked at every 5. */
export function ShellGauge(props: { readonly view: MoultView; readonly shell: number; readonly field: string; readonly peek: MoultView | null; readonly style?: CSSProperties }) {
  const { view: v, shell } = props;
  const holds = props.peek?.holds ?? v.holds;
  const shown = props.peek?.shell ?? shell;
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
      <span aria-hidden="true" style={{ position: "relative", height: 10, borderRadius: 3, overflow: "hidden", border: "var(--stroke-hair) solid var(--line)", backgroundImage: `repeating-linear-gradient(90deg, transparent 0 calc(${(100 * 5) / Math.max(5, holds)}% - 1px), var(--line) calc(${(100 * 5) / Math.max(5, holds)}% - 1px) ${(100 * 5) / Math.max(5, holds)}%)` }}>
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${holds === 0 ? 0 : Math.min(100, (100 * shown) / holds)}%`, background: "var(--focus)", opacity: 0.8, transition: "width var(--t-fast) ease-out" }} />
      </span>
    </span>
  );
}

/** All of it, in one block that stands behind her. */
export function Shelled(props: Parameters<typeof MoultControl>[0] & { readonly shell: number; readonly field: string; readonly peeking: boolean; readonly style: CSSProperties }) {
  const { view: v } = props;
  const peek = props.peeking && props.then !== null ? ((props.then.mech?.["moult"] as unknown as MoultView | undefined) ?? null) : null;
  return (
    <div data-region="moult" className="plate" style={{ ...props.style, display: "flex", flexDirection: "column", gap: props.phone ? 4 : 8, padding: 8 }}>
      <ShellGauge view={v} shell={props.shell} field={props.field} peek={peek} />
      <Limbs v={v} />
      <MoultControl view={v} enc={props.enc} then={props.then} legal={props.legal} onPeek={props.onPeek} phone={props.phone} />
    </div>
  );
}
