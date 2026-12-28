// Her shell as it is, and the moult: the number against what the shell holds, her four limbs, the cast with what is in
// it, and the control she climbs out by. The control says its cost and what it gives before the press; while it is
// pointed at, held by a finger or has the focus, the page shows the fight as it would then stand (`onPeek`, fight.tsx).

import type { CSSProperties } from "react";
import { Fragment, useEffect, useRef, useSyncExternalStore } from "react";
import type { EncounterView } from "../../../../packages/core/src/index.ts";
import type { Legal } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { rulesIn } from "../../mechanics/moult.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import { kindBy } from "../../mechanics/shells.ts";
import { drawsSay, inItSays, moultSays, namedSays } from "../../mechanics/waits.ts";
import type { Range } from "../../mechanics/ends.ts";
import { healthLost, wakesWith } from "../ends.tsx";
import type { Shape } from "../engine.tsx";
import { METRICS } from "../../../../packages/shell/src/theme/css.ts";
import { MOULT_ON } from "../pages/tabkeys.ts";
import { paintOf } from "../signs/signs.ts";
import { useCounted, usePace } from "../pages/goes.tsx";
import { INK } from "../inks.ts";
import { castNow, climbs } from "./castnow.ts";
import { MOULT_KEY } from "./keys.ts";
import { BAR_CSS, PARTS, ShellBar, useFistsFly, useHardened, useRolled } from "./ShellBar.tsx";
import type { Cut } from "./worth.ts";
import { cutOf, fistsOn, spanOf } from "./worth.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { SHELL } from "../table.tsx";
import type { Layout, Placed } from "../table.tsx";

/** The two numbers of a turn, her Shell and her energy, are the largest on the page and the same size. */
export const BIG = 42;
/** What stands on the moult's control is as large as there is room for on it, however large the player has the words. */
const WORD = METRICS.fontSize.xl;

/** A rule in the words it has in the shell she is in. */
const said = (id: string, v: MoultView): string => rulesIn(kindBy(v.inShell)).find((r) => r.id === id)?.text ?? "";

/** What a moult now does to the fight. `hit`: who strikes her for it on the spot, and how hard. */
export type Climb = { readonly then: EncounterView | null; readonly hit: { readonly by: string; readonly n: number } | undefined };
/**
 * What of it the page cannot show while the moult is pointed at: how the Might comes about, and what it costs her that she would not see. The Shell
 * that comes back, what the shell then holds and what the turn's end costs stand on the page, and are not said (the lead, 2026-12-23: "22 Shell off, 17 of it counted double: 8 Might, 1 for every 5."; since 2026-12-24 which part of it, for a stranger asked why).
 */
export function climbWords(v: MoultView, { then, hit }: Climb): string {
  const own = moultSays(v).join(" ");
  if (v.moult.why !== null) return own;
  const foes = then?.enemies ?? [], turned = foes.filter((e) => v.moult.smells.includes(e.uid));
  // Who strikes her for it at once has smelt it. One she had fed comes as well, and its move with it (a player lost a limb and 7 health to it, 2026-12-23).
  const eats = turned.filter((e) => v.busy.includes(e.uid)), cast = turned.filter((e) => (e.traits ?? []).some((t) => t.id === "toCast")), comes = turned.filter((e) => !eats.includes(e) && !cast.includes(e) && e.name !== hit?.by);
  // Which of a row they are is framed over their heads.
  const smell = comes.length === 1 ? `${comes[0]!.name} smells it.` : `${comes.length < foes.length ? comes.length : comes.length === 2 ? "Both" : "All"} of them smell it.`;
  return [
    own,
    comes.length > 0 && smell,
    ...cast.map((e) => `${e.name} comes for your old shell.`),
    ...[...new Set(eats.map((e) => e.name))].map((n) => `${eats.filter((e) => e.name === n).length > 1 ? "Each " : ""}${n} smells it, stops eating and comes.`),
    hit !== undefined && `${hit.by} hits you for ${hit.n} at once.`,
    // A moult is no card, and leaves her bare under the Thumb-splitter's arm: that is said before the press (2026-12-23).
    ...foes.filter((e) => e.intent?.action === ("blow" as string) && (e.traits ?? []).some((t) => t.id === "atFirst")).map(() => `Your next card brings the arm down${then!.block > 0 ? ` on ${then!.block} Shell` : ""}.`),
  ].filter((x) => x !== false).join(" ");
}

/** It climbs out as the control does, when nothing lies over the page and no field is being typed in. */
function useMoultKey(ref: { readonly current: HTMLElement | null }): void {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== MOULT_ON.toLowerCase() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLElement && e.target.closest("input,textarea,select") !== null) return;
      if (document.body.hasAttribute("data-page-over")) return;
      ref.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.click();
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [ref]);
}

export function MoultControl(props: { readonly view: MoultView; /** The fists on the bar, or what the old shell hits for. */ readonly pays: number; /** What it hits for, where it gives energy and cards besides. */ readonly hurls: number | undefined; /** The Might that comes to it beside them: the Trophy Cord's, and that of limbs growing back. */ readonly cord: number; readonly climb: Climb; readonly legal: readonly Legal<Shape>[]; readonly onPeek: (on: boolean) => void; readonly phone: boolean; /** The page is too low for it as it is (stage/phone.tsx). */ readonly low?: boolean; /** What she put on has hardened as this turn began: what it pays went up. */ readonly hardened: boolean }) {
  const { view: v, onPeek, phone, low = false } = props;
  const host = useRef<HTMLSpanElement>(null);
  useMoultKey(host);
  const can = props.legal.some((l) => l.key === MOULT_KEY);
  // Its reason is the rule's own; while a step plays there is none, and it only waits.
  const why = v.moult.why ?? undefined, counts = useCounted(props.pays, props.pays, 0, props.hardened ? PARTS.waits : 0, props.hardened ? PARTS.ms : 1), pays = props.hardened ? counts : props.pays, { cord } = props;
  const tip = useTip({ title: "Moult", line: climbWords(v, props.climb), key: MOULT_ON });
  const off = () => onPeek(false), stays = v.moult.after, throws = v.moult.hurls !== undefined, back = v.moult.gets !== undefined;
  /** What it gives, each by its sign: Might, or what the old shell hits for, or energy and cards. */
  const gives: readonly (readonly [glyph: string, n: number, says: string])[] = [
    ...(throws ? [["hit", back ? props.hurls ?? 0 : pays, "damage"] as const] : []),
    ...(back ? [["energy", pays, "energy"] as const, ["draw", pays, pays === 1 ? "card" : "cards"] as const] : throws ? [] : [["grit", pays, "Might"] as const]),
  ];
  // Might stands in one with that of the moult, and by itself where that gives none; beside three others there is no room for it, and its note says it.
  const plus = !throws && !back ? cord : 0, alone = cord - plus;
  // On a phone what the cord adds and what stays on her go into one line with it only smaller.
  const full = phone && ((cord > 0 && (stays > 0 || back || throws)) || (throws && back)), sign = full ? 18 : low ? 22 : 26;
  // Where it cannot be pressed it is grey, and its note says why.
  return (
    <span ref={host} onPointerEnter={() => onPeek(can)} onPointerDown={() => onPeek(can)} onPointerLeave={off} onPointerCancel={off} onFocus={(e) => onPeek(can && e.target.matches(":focus-visible"))} onBlur={off} style={{ display: "block" }}>
      {/* A tap on it while its own words are open is a press on it (Tip.tsx), and not only the end of them. */}
      <ActionButton actionKey={MOULT_KEY} reason={why} tip={tip} control="moult" attrs={{ ...(tip["aria-describedby"] === undefined ? {} : { "data-tip-through": "" }), ...(why === undefined ? {} : { "data-why": "" }) }} onPressed={off} style={{ position: "relative", width: "100%", height: low ? 48 : phone ? 58 : 62, padding: "3px 10px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, textTransform: "none" }}>
        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.1, textAlign: "left" }}>
          <span className="display" style={{ fontSize: WORD }}>Moult</span>
          <span aria-label={`${gives.map(([, n, says]) => `${n + plus} ${says}`).join(", ")}${alone > 0 ? `, ${alone} Might` : ""}${stays > 0 ? `, ${stays} Shell on you` : ""}`} data-full={full ? "" : undefined} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 26, lineHeight: 1 }}>
            {gives.map(([glyph, n]) => (
              <Fragment key={glyph}>
                <Glyph name={glyph} size={sign} />
                <span className={["display", ...(props.hardened ? ["m-pays"] : [])].join(" ")} style={{ display: "inline-block" }}>{n}{plus > 0 && `+${plus}`}</span>
              </Fragment>
            ))}
            {alone > 0 && !(throws && back) && <><Glyph name="grit" size={sign} /><span className="display">{alone}</span></>}
            {/* What it leaves on her stood nowhere before the press (player 10, 2026-12-24). */}
            {stays > 0 && <span data-stays={stays} style={{ display: "inline-flex", alignItems: "center", gap: 4, marginLeft: 6 }}><Glyph name={SHELL} size={sign} /><span className="display">{stays}</span></span>}
          </span>
        </span>
        <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: WORD, ...((phone && (stays > 0 || cord > 0)) || alone > 0 || (throws && back) ? { position: "absolute", right: 10, top: low ? 2 : 4 } : {}) }}>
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
/** Over a limb that goes as the turn ends. */
const STRUCK = `<path d="M3 21L21 3" fill="none" stroke="${INK.vellum}" stroke-width="4.8" stroke-linecap="round"/><path d="M3 21L21 3" fill="none" stroke="${INK.hornDark}" stroke-width="2.6" stroke-linecap="round"/>`;
const limbsSay = (v: MoultView): string =>
  [v.brings === undefined ? said("moult.limb", v) : `You draw ${v.brings === 1 ? "a card" : `${v.brings} cards`} more each turn for each limb lost, and not one fewer. The first moult of a turn grows them all back. You never lose the last.`, drawsSay(v)].filter((x) => x !== null).join(" ");
function Limbs(props: { readonly v: MoultView; /** How many of them go if the turn ends as things stand: struck through, as her Shell has what is left of it beside it. */ readonly go: number }) {
  // Five stand as large as they are; with more they get smaller, and stay in their row.
  const { limbs, lost } = props.v, { go } = props, wide = Math.min(22, Math.floor(LIMBS_W / (limbs + lost)) - 4);
  const tip = useTip({ title: `Limbs ${limbs} of ${limbs + lost}`, line: `${go > 0 ? `If you end the turn now you lose ${go === 1 ? "one" : go}. ` : ""}${limbsSay(props.v)}` }, { page: "t:limb" });
  return (
    <span {...tip} data-limbs={limbs} data-go={go > 0 ? go : undefined} role="img" aria-label={`Limbs ${limbs} of ${limbs + lost}${go > 0 ? `, ${limbs - go} as you wake` : ""}`} style={{ display: "flex", alignItems: "center", gap: 4 }}>
      {/* As Shell has its word (the lead: "Limbs", in the same line at the same size, 2026-12-23). */}
      <span style={{ marginRight: "auto", fontSize: "var(--fs-lg)", lineHeight: 1 }}>Limbs</span>
      {Array.from({ length: limbs + lost }, (_, i) => (
        <svg key={i} width={wide} height={wide} viewBox="0 0 24 24" aria-hidden="true" opacity={i < limbs ? 1 : 0.5} dangerouslySetInnerHTML={{ __html: paintOf(i < limbs ? "limb" : "shamClaw") + (i < limbs && i >= limbs - go ? STRUCK : "") }} />
      ))}
    </span>
  );
}

/** The shells that are hers and that she is not in, each with its name and its number over its empty collar: what is in the one that lies behind her, and what is left in the one that stands before her. */
export function CastPlate(props: { readonly v: MoultView; readonly at: Layout["cast"]; /** She has the Lodger: it is said what comes out of it as her turn ends. */ readonly lodger?: boolean; /** Where she stands: the shell itself says what its number says. */ readonly her: Placed; /** How far down the tags of her cards in play reach: its own sign stands clear under them. */ readonly under: number }) {
  const { v } = props, { cast, stand } = v;
  const lodges = (n: number): string => (props.lodger === true ? ` As your turn ends it deals ${n} damage to every foe, and half of it is gone.` : "");
  const lost = useSyncExternalStore(castNow.subscribe, castNow.get, castNow.get);
  const place = useSyncExternalStore(castNow.subscribe, castNow.place, castNow.place), there = (which: "lies" | "stands"): boolean => place === undefined || place === "both" || place === which;
  return (
    <>
      {cast > 0 && there("lies") && <OneCast n={cast} glyph="cast" says={{ title: `Your old shell, ${cast} Shell in it`, line: `The shell you shed last. Cards use it${stand === null ? "" : " before the one in front of you"}.${lodges(cast)}` }} at={props.at.lies} her={props.her} under={props.under} />}
      {stand !== null && there("stands") && <OneCast n={Math.max(0, stand.hp - lost)} glyph="stand" holds={props.v.inIt?.length ?? 0} says={{ title: `Your old shell, standing: ${stand.hp} of ${stand.of} Shell`, line: `${["It takes the hits before you do.", inItSays(v)].filter((x) => x !== null).join(" ")}${cast > 0 ? "" : lodges(stand.hp)}` }} at={props.at.stands} her={props.her} under={props.under} />}
    </>
  );
}
function OneCast(props: { readonly n: number; /** So many attacks lie in it. */ readonly holds?: number; readonly glyph: string; readonly says: { readonly title: string; readonly line: string }; readonly at: Layout["cast"]["lies"]; readonly her: Placed; readonly under: number }) {
  const { n, glyph, says, her: { feet, height } } = props, tip = useTip(says, { page: "t:cast" });
  const small = props.at.w < 100, r = { ...props.at, y: Math.max(props.at.y, props.under) };
  return (
    <>
      <span {...tip} aria-hidden="true" data-region="cast-body" style={at({ x: r.x + r.w / 2 - 0.3 * height, y: r.y + r.h, w: height * 0.6, h: Math.max(0, feet.y - r.y - r.h) })} />
      <span {...tip} data-table="" data-region="cast" data-tip-clear="" className="display" role="img" aria-label={says.title} style={{ ...at(r), boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: 0, background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)", zIndex: "var(--z-live)" }}>
        <Glyph name={glyph} size={small ? 19 : 26} />
        <span style={{ fontSize: small ? 18 : 24, lineHeight: 1 }}>{n}</span>
        {(props.holds ?? 0) > 0 && <span data-holds={props.holds} style={{ display: "inline-flex" }}><Glyph name="hit" size={small ? 17 : 22} /></span>}
      </span>
    </>
  );
}

const PAYS_CSS = `@keyframes m-pays { 30% { transform: scale(1.7); } } .m-pays { transform-origin: 0 80%; animation: m-pays calc(${PARTS.ms}ms * var(--pace, 1)) calc(${PARTS.waits + 120}ms * var(--pace, 1)) ease-out; }
[data-control="moult"][data-why] svg { filter: grayscale(1); opacity: .6; }`;
/** Set where what she wakes with is one of several numbers: the longest there is to write, and a phone makes room for it. */
const ranged = (r: Range | null): "" | undefined => (r !== null && r.least !== r.most ? "" : undefined);
/** Her Shell against what it holds: the number, and the bar as long as the shell is large, cut into what a moult makes of it. */
export function ShellGauge(props: { readonly view: MoultView; readonly shell: number; readonly shown: number; readonly cut: Cut; readonly then: Cut | null; readonly was: Cut | null; readonly field: string; readonly peek: MoultView | null; /** `peek` is her as she wakes. */ readonly woken: boolean; /** What she wakes with, if the turn ends as the page shows her; null where that is not asked. */ readonly wakes: Range | null; /** The fight is won by then. */ readonly wins: boolean; /** The Shell a foe has named for the end of this turn, and what it costs her as things stand. */ readonly named: { readonly n: number; readonly off: number } | null; readonly phone: boolean; readonly low?: boolean; readonly wide: number }) {
  const { view: v, shell, shown } = props, { holds, boundless } = props.peek ?? v, after = props.peek === null ? null : cutOf(props.peek), high = props.low === true ? 28 : props.phone ? 34 : 42, named = props.named?.n ?? null;
  // A stranger had 27, thought to keep 20 and woke with 9: what is left of it stands beside it, and what goes is struck on the bar (2026-12-23).
  const has = props.peek?.shell ?? shell, wakes = props.wakes !== null && !props.woken && (props.wakes.least !== has || props.wakes.most !== has) ? props.wakes : null, left = wakes?.least ?? null;
  const tip = useTip({ title: v.boundless ? `Shell ${shell}` : `Shell ${shell} of ${v.holds}`, line: `${props.named === null ? "" : `${namedSays(props.named.n, props.named.off)} `}${wakes === null ? "" : `If you end the turn now you ${props.wins ? "win, with" : "wake with"} ${healthLost(wakes)}${props.wins ? " left" : ""}. `}${v.boundless ? "It stops damage, and holds any amount." : `It stops damage. What goes over ${v.holds} is lost.`} When you moult, Shell still on from last turn counts double.` }, { page: "t:holds" });
  return (
    <span {...tip} data-region="shell" data-tip-clear="" role="img" aria-label={`Shell ${shell}${v.boundless ? "" : ` of ${v.holds}`}${wakes === null ? "" : `, ${healthLost(wakes)} ${props.wins ? "left" : "as you wake"}`}`} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <span style={{ fontSize: "var(--fs-lg)" }}>{v.soft && shell === 0 ? "Soft" : "Shell"}</span>
        <span className="display" style={{ fontSize: BIG, lineHeight: 0.9, whiteSpace: "nowrap" }}>
          {props.peek === null ? null : <span style={{ opacity: 0.65, fontSize: "var(--fs-lg)" }}><span data-value-of={props.field}>{shell}</span> &rarr; </span>}
          {/* On its way it is this page's to count (`useRolled`), and the field's number when it is there: the shell would count a slow page's once more. */}
          <span {...(props.peek !== null ? { style: { color: "var(--focus)" }, "data-range": props.woken ? ranged(props.wakes) : undefined } : shown === shell ? { "data-value-of": props.field } : {})}>{props.woken && props.wakes !== null ? wakesWith(props.wakes) : shown}</span>
          {wakes !== null && <span data-wakes={wakesWith(wakes)} data-range={ranged(wakes)} style={{ fontSize: props.phone ? 22 : 28 }}><span style={{ opacity: 0.65, fontSize: "var(--fs-lg)" }}> &rarr; </span>{wakesWith(wakes)}</span>}
          {/* The most of a thing is the number under a thin line, as in the margin. There is no room for it beside what is left, and the bar is as long. */}
          {!boundless && wakes === null && <span data-most="" style={{ display: "inline-block", verticalAlign: "baseline", marginLeft: 6, paddingTop: 2, borderTop: "1.5px solid currentcolor", lineHeight: 1, opacity: holds > v.holds ? 1 : 0.65, fontSize: "var(--fs-lg)", ...(holds > v.holds ? { color: "var(--focus)" } : {}) }}>{holds}</span>}
        </span>
      </span>
      <span style={{ position: "relative", display: "flex" }}>
        <ShellBar cut={props.cut} then={props.then} was={props.was} span={spanOf(v, props.cut.end)} wide={props.wide} high={high} left={left} named={after === null ? named : null} unseen={after !== null} />
        {after !== null && <span style={{ position: "absolute", inset: 0, display: "flex" }}><ShellBar cut={after} then={null} was={null} span={spanOf({ holds, boundless }, after.end)} wide={props.wide} high={high} left={left} named={props.woken ? null : named} /></span>}
      </span>
    </span>
  );
}

/** All of it, in one block that stands behind her. */
export function Shelled(props: Omit<Parameters<typeof MoultControl>[0], "pays" | "hurls" | "cord" | "hardened"> & { /** Her turn begins, and it hardens now. */ readonly hardens: boolean; /** A step is told. */ readonly told: boolean; readonly shell: number; readonly field: string; /** Her as she would be: after the moult, while that is pointed at; as she wakes, while End turn is (`woken`). */ readonly peek: MoultView | null; readonly woken: boolean; readonly wakes: Range | null; readonly wins: boolean; /** The limbs that go if the turn ends as things stand. */ readonly limbsGo: number; readonly named: { readonly n: number; readonly off: number } | null; readonly adds: number | null; readonly wide: number; readonly style: CSSProperties }) {
  const { view: v, shell, peek } = props, wakes = props.woken && peek !== null;
  // As she climbs out it runs down with her, and is not gone before her.
  const left = useSyncExternalStore(climbs.subscribe, climbs.get, climbs.get), pace = usePace(), on = useRolled(shell, left === null ? null : Math.max(shell, left), props.told, pace), now = cutOf({ ...v, shell: on });
  const was = useHardened(now, props.hardens), bar = useRef<HTMLDivElement>(null), pad = 8;
  const pays = wakes ? cutOf(peek) : now;
  useFistsFly(bar, left !== null, fistsOn(now), pace, now.gets);
  return (
    <div ref={bar} data-table="" data-region="moult" className="plate" style={{ ...props.style, display: "flex", flexDirection: "column", gap: props.phone ? 4 : 6, padding: pad }}>
      <style>{`${PAYS_CSS} ${BAR_CSS}`}</style>
      <ShellGauge view={v} shell={shell} shown={peek?.shell ?? on} cut={now} then={props.adds === null ? null : cutOf({ ...v, shell: props.adds })} was={was} field={props.field} peek={peek} woken={props.woken} wakes={props.wakes} wins={props.wins} named={props.named} phone={props.phone} low={props.low === true} wide={props.wide - 2 * pad - 2} />
      <Limbs v={wakes ? peek : v} go={props.woken || peek !== null ? 0 : props.limbsGo} />
      {/* As she wakes the bar has other fists, and the button's number is as many. */}
      <MoultControl view={v} pays={fistsOn(pays)} hurls={pays.hurls} cord={(({ cord = 0, back = 0 }) => cord + back)((wakes ? peek : v).moult)} climb={props.climb} legal={props.legal} onPeek={props.onPeek} phone={props.phone} low={props.low === true} hardened={was !== null} />
    </div>
  );
}
