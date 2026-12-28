// The parts of a plate under a figure (ui-v2 D6 to D8): HP as two numbers
// and a bar, Block as the shield at the bar's left (rule 78: Block is not a
// status, and it is spent before HP), and the status row, Street Fighter
// style (the owner, 2026-12-04, BRIEF 5.4: "I just want to do it Street
// Fighter style, where you have your status conditions under your
// character"). No names and no words: each part's words are its tooltip.

import type { Statuses, TraitView } from "@yard/core";
import { STATUSES } from "@yard/core";
import type { ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useStore } from "../shared/app/context.tsx";
import { paced } from "../shared/app/pace.ts";
import { STAMP } from "../shared/timeline/durations.ts";
import { skin } from "../shared/theme/skin.ts";
import { STATUS_SYMBOL, SYMBOL_PAGE, words } from "../shared/theme/symbols.ts";
import type { PartAttrs } from "../shared/ui/Sym.tsx";
import { Drawing, STATUS_CHIP_H, StatusChip, Sym, TRAIT_GLYPH, TraitChip } from "../shared/ui/Sym.tsx";
import { useFontsIn } from "../shared/ui/fonts.ts";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { TERMS, termPage } from "../shared/wiki/terms.ts";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import { blockTip, statusKind } from "./chips.ts";
import { fxOf } from "./fx/fx.ts";
import type { EncounterModel } from "./model.ts";

/** A plate's look by the skin: B's bare plate stands on the picture; A's is its paper panel (skin.ts `parts.plates`). */
export const bare = skin.parts.plates === "bare";

/** What a bar has just lost stands pale this long, then runs off over this long, ms at Normal. */
const LOST = { stands: 250, runs: 200 } as const;

/** What the symbols laid on him are worth, over his health from the left, in the paper of what was laid; `then` with what is in hand, dashed. */
function LaidPart(props: { readonly now: number; readonly then: number; readonly pc: (n: number) => string }) {
  const { now, then, pc } = props;
  return (
    <>
      {now > 0 && <span data-laid={now} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pc(now), background: "var(--paper)", borderRight: "2px solid var(--hp-trough)", boxSizing: "border-box" }} />}
      {then > now && <span data-laid-then={then} data-preview="true" style={{ position: "absolute", top: 1, bottom: 1, left: pc(now), width: pc(then - now), outline: "none", boxSizing: "border-box", border: "var(--stroke) dashed var(--paper)" }} />}
    </>
  );
}

/**
 * The bar: HP filled, and a stretch at its end for what is coming off. `cutTo` (a play preview's HP after the card)
 * is drawn dashed; `loss` (Augie's heart tag, what the enemy turn takes after Block) hatched, as ui-v2 D7 draws it. `laid`:
 * what the symbols on him are worth (laid.ts), which grows from the left as his health goes from the right, and where the two
 * meet he falls.
 */
export function HpBar(props: { readonly hp: number; readonly max: number; readonly cutTo?: number | null; readonly loss?: number; readonly laid?: { readonly now: number; readonly then: number }; readonly height: number; readonly label: string }) {
  const max = Math.max(1, props.max);
  const hp = Math.max(0, Math.min(props.hp, max));
  const cut = props.cutTo == null ? hp : Math.max(0, Math.min(props.cutTo, hp));
  const loss = Math.max(0, Math.min(props.loss ?? 0, cut));
  const left = cut - loss;
  const pc = (n: number) => `${(100 * n) / max}%`;
  // What was just lost stands pale where it was, then runs off; more of it lost meanwhile runs off with it.
  const [was, setWas] = useState(hp);
  const lost = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (was === hp) return;
    const ms = paced(LOST.stands + LOST.runs);
    if (was < hp || ms === 0 || lost.current?.animate === undefined) return setWas(hp);
    const run = lost.current.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(1)", offset: LOST.stands / (LOST.stands + LOST.runs), easing: "ease-in" }, { transform: "scaleX(0)" }], { duration: ms, fill: "forwards" });
    run.onfinish = () => setWas(hp);
    return () => run.cancel();
  }, [hp, was]);
  return (
    <span role="img" aria-label={props.label} style={{ flex: 1, height: props.height, border: `1.5px solid ${bare ? "var(--on-plate)" : "currentColor"}`, borderRadius: 3, background: "var(--hp-trough)", position: "relative", display: "block", minWidth: 36, overflow: "hidden" }}>
      <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pc(left), background: "var(--hp)" }} />
      {was > hp && <span ref={lost} data-hp-lost={was - hp} style={{ position: "absolute", top: 0, bottom: 0, left: pc(hp), width: pc(was - hp), background: "var(--paper)", transformOrigin: "0 50%" }} />}
      {loss > 0 && <span data-hp-loss={loss} style={{ position: "absolute", top: 0, bottom: 0, left: pc(left), width: pc(loss), background: "repeating-linear-gradient(135deg, var(--paper) 0 3px, var(--hp) 3px 6px)" }} />}
      {props.laid !== undefined && <LaidPart now={Math.min(props.laid.now, hp)} then={Math.min(props.laid.then, cut)} pc={pc} />}
      {cut < hp && <span data-preview="true" style={{ position: "absolute", top: 1, bottom: 1, left: pc(cut), width: pc(hp - cut), outline: "none", border: "var(--stroke-hair) dashed currentColor" }} />}
    </span>
  );
}

/** "47/70": HP large, the most small after it (ui-v2's plates), or none where there is no room for it. `attr` is the data attribute the read-back finds it by. */
export function HpNumbers(props: { readonly hp: number; readonly max: number | null; readonly u: number; readonly attr: "data-hp" | "data-enemy-hp"; readonly children?: ReactNode }) {
  return (
    <span
      {...{ [props.attr]: props.hp }}
      className="display"
      // On a bare plate the numbers stand on their own dark back, so they read 4.5:1 or more on any picture (screen look
      // 1, defect 12: over a light floor they fell to 2.3:1).
      style={{ fontSize: 22 * props.u, lineHeight: 1, whiteSpace: "nowrap", flex: "none", ...(bare ? { color: "var(--on-plate)", background: "var(--hp-back)", padding: `${1 * props.u}px ${4 * props.u}px`, borderRadius: 4 * props.u } : {}) }}
    >
      {props.hp}
      {props.max !== null && <span style={{ fontSize: Math.max(12, 15.5 * props.u) }}>/{props.max}</span>}
      {props.children}
    </span>
  );
}

/** How long a number takes to count down what a blow took off it, ms at Normal. */
const COUNT_MS = 240;

/** `n` as it is read: what is taken off it counts down, what comes to it is there at once. */
function useCount(n: number): number {
  const { clock } = useStore();
  const [shown, setShown] = useState(n);
  useLayoutEffect(() => {
    const ms = paced(COUNT_MS);
    if (n >= shown || ms === 0) return setShown(n);
    const t0 = clock.now();
    let on = true;
    clock.loop(() => {
      if (!on) return false;
      const f = Math.min(1, (clock.now() - t0) / ms);
      setShown(Math.round(shown + (n - shown) * f));
      return f < 1;
    });
    return () => void (on = false);
  }, [n]);
  return shown;
}

type Block = { readonly who: "augie" | number; readonly n: number; readonly u: number; readonly attr: "data-block" | "data-enemy-block"; readonly reduced: boolean; readonly m: EncounterModel };

/** How a shield that is used up goes: it is struck and counted down, then drops off the bar, ms at Normal. */
const DROPS = { from: 120, ms: 280 };

/**
 * Block's shield with its number on it, at the bar's left (ui-v2 D6), while there is any and as the last of it goes; what
 * is still on its way from somebody else (fx/fx.ts `shield`) counts as it lands. `attr` is its read-back attribute.
 */
export function BlockShield(props: Block) {
  const fx = fxOf(useStore());
  const coming = (): number => fx.inAir(props.who);
  const air = useSyncExternalStore(fx.subscribe, coming, coming);
  const n = Math.max(0, props.n - air);
  const [had, setHad] = useState({ n, drops: false });
  if (had.n !== n) setHad({ n, drops: n === 0 && paced(1) > 0 && !fx.wentOver(props.who) });
  if (n > 0 || had.drops) return <Shield {...props} n={n} gone={() => setHad({ n: 0, drops: false })} />;
  return air > 0 ? <span data-shield-comes="true" aria-hidden="true" style={{ width: 28 * props.u, height: 30 * props.u, flex: "none" }} /> : null;
}

function Shield(props: Block & { readonly gone: () => void }) {
  const room = props.m.enc.mech?.["case"] as { readonly now?: { readonly blockStays?: boolean } } | null | undefined;
  const tip = useTip(room?.now?.blockStays === true ? { title: `Block ${props.n}`, line: `Stops the next ${props.n} damage. In here it stays until something hits it.` } : blockTip(props.n), { reduced: props.reduced });
  // On a phone the shield is pressed as a tap's size (it is positioned already; verify r1: 22 by 24).
  const pad = useTapPad(true);
  // Block gained falls on as a stamp; what a blow takes off it knocks it.
  const el = useRef<HTMLSpanElement>(null);
  const was = useRef(0);
  const shown = useCount(props.n);
  useLayoutEffect(() => {
    if (props.n === 0) {
      const still = { translate: "0px 0px", rotate: "0deg", opacity: 1 };
      const falls = el.current?.animate?.([{ ...still, scale: "1.25" }, { ...still, scale: "1", offset: DROPS.from / DROPS.ms, easing: "ease-in" }, { translate: "0px 34px", rotate: "24deg", scale: "0.9", opacity: 0 }], { duration: paced(DROPS.ms), fill: "forwards" });
      if (falls === undefined) return props.gone();
      falls.onfinish = props.gone;
      return () => falls.cancel();
    }
    const [from, ms] = props.n > was.current ? [1.8, STAMP] : [1.25, 160];
    if (props.n !== was.current && paced(ms) > 0) el.current?.animate?.([{ scale: String(from) }, { scale: "1" }], { duration: paced(ms), easing: props.n > was.current ? "cubic-bezier(0.5, 0, 1, 0.7)" : "ease-out" });
    was.current = props.n;
  }, [props.n]);
  return (
    <span ref={el} {...tip} {...(props.n > 0 ? { [props.attr]: props.n, role: "img", "aria-label": `Block ${props.n}` } : { "aria-hidden": true })} style={{ position: "relative", width: 28 * props.u, height: 30 * props.u, flex: "none", display: "inline-grid", placeItems: "center", color: "var(--chip-self)", filter: "drop-shadow(1.5px 0 0 var(--chip-self-rim)) drop-shadow(-1.5px 0 0 var(--chip-self-rim)) drop-shadow(0 1.5px 0 var(--chip-self-rim)) drop-shadow(0 -1.5px 0 var(--chip-self-rim))" }}>
      <Sym name="shield" size={28 * props.u} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <span className="display" style={{ position: "relative", fontSize: 19 * props.u, lineHeight: 1, color: "var(--on-chip-self)", paddingBottom: 2 }}>
        {shown}
      </span>
      {pad.node}
    </span>
  );
}

/** Rule 76's kept Exposed, as the tooltip says it (gameplay-client-asks.md, EnemyView.exposedFresh). */
export const EXPOSED_FRESH_LINE = "Lasts through your next turn.";
/** One just in sits the coming enemy turn out, and the loss as it starts with it (rule 54). */
export const NOT_YET_BLEEDING = "It just came in, so it starts losing HP next turn.";

/**
 * One status chip with its tooltip; a ghost is a play preview's count after the card (SPEC §6.4), dashed. `fresh`:
 * Exposed put on since the enemies' statuses last dropped, which loses no stack this enemy turn (rule 76; the owner,
 * BRIEF 5.8: "the giving one, Expose, that ends after the turn ends, is fairly weak"): a next-turn mark on the chip.
 */
function StatusPart(props: { readonly status: (typeof STATUSES)[number]; readonly n: number; readonly ghost: boolean; readonly u: number; readonly reduced: boolean; readonly fresh?: boolean; readonly justIn?: boolean }) {
  const fresh = props.fresh === true && !props.ghost;
  const said = words(STATUS_SYMBOL[props.status], { n: props.n });
  const base = props.justIn === true && props.status === "bleeding" ? { ...said, line: `${said.line} ${NOT_YET_BLEEDING}` } : said;
  const tip = useTip(fresh ? { ...base, line: `${base.line} ${EXPOSED_FRESH_LINE}` } : base, { reduced: props.reduced });
  const attrs: PartAttrs = props.ghost ? { ...tip, "data-ghost-status": props.status, "data-preview": "true" } : { ...tip, "data-status": props.status, ...(fresh ? { "data-fresh": "true" } : {}) };
  return (
    <StatusChip sym={STATUS_SYMBOL[props.status]} n={props.n} kind={statusKind(props.status)} ghost={props.ghost} label={`${props.status} ${props.n}${props.ghost ? " after this card" : ""}${fresh ? `. ${EXPOSED_FRESH_LINE}` : ""}`} scale={props.u} attrs={attrs}>
      {/* At least 12 px, the least a glyph of the fight screen is drawn (the frame checks' "small"). */}
      {fresh && <Sym name="next" size={Math.max(12, 14 * props.u)} style={{ color: "var(--glyph)", marginLeft: 1 * props.u }} />}
    </StatusChip>
  );
}

/** Rule 188: an enemy's trait in its status row (Her Mark 4b, K5), from turn 1: its glyph, its name and meaning the tooltip. */
function TraitPart(props: { readonly trait: TraitView; readonly u: number; readonly reduced: boolean }) {
  const t = props.trait;
  const tip = useTip({ title: t.name, line: t.says, page: termPage(TERMS.byId.has(t.id) ? t.id : "trait") }, { reduced: props.reduced });
  return <TraitChip id={t.id} {...(t.n === undefined ? {} : { n: t.n })} label={`${t.name}. ${t.says}`} scale={props.u} attrs={tip} />;
}

/** The traits that keep every blow off him: shown where his health is, not with his other marks. */
const LOCKS: ReadonlySet<string> = new Set(["under_his_eye"]);
export const lockOf = (traits: readonly TraitView[]): TraitView | undefined => traits.find((t) => LOCKS.has(t.id));

/**
 * Who keeps every blow off somebody, where one would land; large while a card that hits is held out (`refuses`). A padlock
 * is a door's that is shut today. Regression (a player's first half hour, 2026-12-23): "Hear June's story first" beside the
 * slots was read as a step that is shut, and his best blow was meant for her.
 */
export function Lock(props: { readonly trait: TraitView; readonly refuses: boolean; readonly u: number; readonly reduced: boolean }) {
  const { trait: t, u } = props;
  const tip = useTip({ title: t.name, line: t.says, page: termPage("trait") }, { reduced: props.reduced });
  return (
    <span {...tip} data-lock={t.id} data-refuses={props.refuses ? "true" : undefined} role="img" aria-label={`${t.name}. ${t.says}`} className="foe-lock" style={{ width: 30 * u, height: 30 * u }}>
      <Drawing svg={TRAIT_GLYPH[t.id]!} size={22 * u} name={t.id} />
    </span>
  );
}

/** A chip of the status row that is not a status (the Drunk chip, Reeling, the next turn's marks) with its tooltip. */
export function RowChip(props: { readonly sym: Parameters<typeof Sym>[0]["name"]; readonly n: number | string | null; readonly kind: "hurt" | "help" | "board"; readonly tip: TipWords; readonly u: number; readonly reduced: boolean; readonly ghost?: boolean; readonly attrs?: PartAttrs; readonly children?: ReactNode }) {
  const tip = useTip({ page: SYMBOL_PAGE[props.sym], ...props.tip }, { reduced: props.reduced });
  return (
    <StatusChip sym={props.sym} n={props.n ?? ""} kind={props.kind} ghost={props.ghost === true} label={`${props.tip.title}. ${props.tip.line}`} scale={props.u} attrs={{ ...tip, ...props.attrs }}>
      {props.children}
    </StatusChip>
  );
}

/** The smallest a row of marks is drawn to stay one row; past it they take a second, and the plate grows up over the shoes (place.ts `plateAt`). */
const MARKS_LEAST = 0.62;

/**
 * The scale at which a row of marks keeps to one line in `room` pixels: 1 while they fit. It measures them at full size
 * whenever what is in the row, the room or a face of type changes (`of`).
 */
function useOneLine(room: number | null, of: string): { readonly ref: RefObject<HTMLSpanElement | null>; readonly k: number } {
  const ref = useRef<HTMLSpanElement>(null);
  const fonts = useFontsIn();
  const key = `${of}@${Math.round(room ?? 0)}|${fonts}`;
  const [fit, setFit] = useState<{ readonly key: string; readonly k: number } | null>(null);
  useLayoutEffect(() => {
    const natural = ref.current?.offsetWidth ?? 0;
    if (fit?.key !== key) setFit({ key, k: room === null || natural <= room ? 1 : Math.max(MARKS_LEAST, (room / natural) * 0.995) });
  }, [key, room, fit?.key]);
  return { ref, k: fit?.key === key ? fit.k : 1 };
}

/**
 * The status row (ui-v2 D6): each status now with its count, and, with `ghost`, a play preview's count beside the
 * chip it changes. `extra` follows (Augie's Drunk chip and marks). It keeps to one line in `room`, all of it smaller
 * together where it has to: a second line under a man lay on the hand and hid what its cards cost. With no `room` it wraps (the inspector).
 */
export function StatusRow(props: { readonly statuses: Statuses; readonly ghost?: Partial<Statuses> | null; readonly u: number; readonly room: number | null; readonly reduced: boolean; readonly extra?: ReactNode; readonly extras?: string; readonly exposedFresh?: boolean; readonly justIn?: boolean; readonly traits?: readonly TraitView[] }) {
  const ghost = props.ghost ?? {};
  const traits = props.traits ?? [];
  const { ref, k } = useOneLine(props.room, `${traits.map((t) => `${t.id}${t.n ?? ""}`).join()}|${STATUSES.map((s) => `${props.statuses[s]}${ghost[s] ?? ""}`).join()}|${props.exposedFresh === true}|${props.extras ?? ""}|${props.u}`);
  return (
    <span data-status-row="true" style={{ display: "block", minHeight: STATUS_CHIP_H * props.u, ...(props.room === null ? {} : { width: props.room }) }}>
      <span ref={ref} style={{ display: "inline-flex", flexWrap: props.room !== null && k > MARKS_LEAST ? "nowrap" : "wrap", gap: 4 * props.u, alignItems: "center", ...(props.room === null ? {} : k === 1 ? { width: "max-content" } : { width: props.room / k, zoom: k }) }}>
        {traits.map((t) => (
          <TraitPart key={`trait-${t.id}`} trait={t} u={props.u} reduced={props.reduced} />
        ))}
        {STATUSES.flatMap((s) => {
          const now = props.statuses[s];
          const then = ghost[s];
          return [
            ...(now > 0 ? [<StatusPart key={s} status={s} n={now} ghost={false} u={props.u} reduced={props.reduced} fresh={s === "exposed" && props.exposedFresh === true} justIn={props.justIn === true} />] : []),
            ...(then !== undefined && then !== now ? [<StatusPart key={`${s}-ghost`} status={s} n={then} ghost u={props.u} reduced={props.reduced} />] : []),
          ];
        })}
        {props.extra}
      </span>
    </span>
  );
}
