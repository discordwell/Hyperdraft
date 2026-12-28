// The lantern a run carries from fight to fight (mechanics/wick.ts): on the string of lights, by the end of the turn, and standing
// on the quay between fights (shore.tsx), where the reward's page says what the fight just won did to it.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import { buttons } from "../content/economy.ts";
import { game } from "../content/index.ts";
import { lanterns } from "../content/relics.ts";
import { KEEP_IT_LIT } from "../deals/keep-it-lit.ts";
import { WICK_TUNING, beaconRule, carryRule, darkBrief, darkRule, darkShort, flameOf, neverRule, oneRule, stakeRule } from "../mechanics/wick.ts";
import type { Lantern, WickView } from "../mechanics/wick.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Sum } from "../mechanics/road.ts";
import type { Said } from "../mechanics/tells.ts";
import { costs, dueSaid, keeps, leaves } from "../mechanics/tells.ts";
import { art } from "./art.tsx";
import type { MothObs } from "./engine.tsx";
import { AIMED_LOOK } from "./phone/plays.tsx";
import type { Fire } from "./relic-art/kit.ts";
import { Sign, Sums, Token } from "./token.tsx";

const lights = (n: number): string => `Your lantern: ${n} ${n === 1 ? "light" : "lights"}`;

/** What Pip's lantern on the string says of itself (string.tsx), and the Flame the next fight starts with. */
export function useLanternSaid({ lantern, road }: MothObs): { readonly title: string; readonly line: string; readonly flame: number } {
  const flame = flameOf(lantern.lit);
  return { title: flame === 0 ? "Your lantern is out" : lights(lantern.lit), line: useCarryRule(road), flame };
}

/** How the lantern stays lit in this run, which a deal may change, and what the dark costs. */
const useCarryRule = ({ never, one }: MothObs["road"]): string => {
  const deal = useStore().deal()?.name;
  return never ? neverRule : `${deal === KEEP_IT_LIT.name ? KEEP_IT_LIT.face : one ? `Win a fight with exactly 1 energy left. ${oneRule}` : carryRule} ${darkRule}`;
};

/** "1", "1 or 2", "0, 1 or 2". */
export const numbers = (ns: readonly number[]): string => (ns.length < 2 ? ns.join("") : `${ns.slice(0, -1).join(", ")} or ${ns.at(-1)}`);
/** The same for a sign, as short as it goes: "1–2". */
export const numbersShort = (ns: readonly number[]): string => (ns.length > 1 && ns.every((n, i) => n === ns[0]! + i) ? `${ns[0]}–${ns.at(-1)}` : ns.join(", "));

type Won = NonNullable<WickView["won"]>;

/** `act`: what the dark costs is said from the act on in which it costs something. */
export function onOneTip(wick: WickView | null, act: number): { readonly title: string; readonly line: string } {
  const won = wick?.won ?? null, beacon = (wick?.beacon ?? 0) > 0, flame = wick?.spark ?? WICK_TUNING.spark;
  const pays = won !== null && won.pays > 0 ? ` You pay ${buttons(won.pays)}.` : "";
  // Its lights spent at this beacon (on trial, spend.tsx), no win lights it.
  const wins = won === null ? "" : (wick?.spent ?? 0) > 0 ? " Your lights are spent: your lantern is dark after this fight, however you win." : ` Win with it: ${beacon ? beaconRule : `${wick?.everyWin === true ? KEEP_IT_LIT.face : wick?.one === true ? oneRule : stakeRule}${act > 1 ? ` ${darkBrief}` : ""}`}${pays}`;
  return { title: "Exactly 1 energy left", line: `End your turn with it: gain ${flame} Flame, and every hit does ${flame} more for the rest of the fight.${wins}` };
}

/**
 * What a win leaves, in words, and on what energy: whether it counts as one with exactly 1 was not to be known before the
 * press (a stranger, 2026-12-24, whose first boss bled out). A card held that wins is paid for by then.
 */
export function winSaid(won: Won | null): string {
  if (won === null) return "You win.";
  if (won.on === undefined) return `You win: ${leaves(won)}.`;
  return `You win with ${won.on === 1 ? "exactly 1 energy" : `${won.on} energy${keeps(won) ? "" : ", not exactly 1"}`}: ${leaves(won)}.`;
}

/** `on`: which way it goes, for the lesson, which shows no win before its last water (lesson/page.tsx). `sums`: what it is worth there. */
type Line = { readonly on: "end" | "win"; readonly sums: readonly Sum[]; readonly now: boolean };

/**
 * What 1 energy is worth, in one sign: on the turn's end, and on a win (at a beacon, the most health it gives for the
 * lights). In one order always, so only the light on the lines moves. What a win on any other energy heals stands in its
 * note, and here only while a card is held that would win so: beside the 1 it read as "win with 1 and heal" (a stranger,
 * 2026-12-23, who won two hard fights for it). They were two small lines in two places: "That this is the whole game I learnt from two hovers" (a
 * stranger, 2026-12-23); and then words, which the owner asked to have as signs and numbers on every page (2026-12-23).
 */
function onOne(wick: WickView | null, energy: number): readonly Line[] {
  const ones = wick?.ones ?? [1], won = wick?.won ?? null;
  const end: Line = { on: "end", sums: [["turn"], ["flame", `+${wick?.spark ?? WICK_TUNING.spark}`]], now: ones.includes(energy) };
  if (wick === null || won === null || wick.spent > 0) return [end];
  const { beacon, wins } = wick, now = keeps(won), { gave, lit } = now ? won : (wins?.one ?? won);
  const win: Line = { on: "win", sums: [["win"], ...(beacon > 0 ? [["most", `+${gave}`] as const] : starts(flameOf(lit)))], now };
  return [end, win];
}

/** The Flame the next fight starts with. */
const starts = (n: number): readonly Sum[] => (n > 0 ? [["flame", `+${n}`]] : []);

/** The same place while a card is held that would win the fight: what that win leaves, and nothing of what another would. */
const outcome = (won: Won): readonly Line[] => [{ on: "win", now: true, sums: won.last === "given" ? [["lantern"], ["most", `+${won.gave}`]] : keeps(won) ? [["lantern"], ...starts(flameOf(won.lit))] : [["dark"], ...(won.heals > 0 ? [["health", `+${won.heals}`] as const] : [])] }];

/**
 * What stands over End turn. While a card is held that would win the fight (`would`): what that win leaves, ringed like a
 * foe's changed move where it is not what a win now would leave.
 */
export function signOf(wick: WickView | null, would: Won | null, energy: number): { readonly kept: boolean; readonly turns: boolean; readonly lines: readonly Line[] } {
  const now = wick?.won ?? null;
  if (would !== null && now !== null) return { kept: keeps(would), turns: keeps(would) !== keeps(now), lines: outcome(would) };
  const lines = onOne(wick, energy);
  return { kept: lines.some((l) => l.now), turns: false, lines };
}

/** The sign itself: the energy it is about, and what the turn's end and a win give with it; of a win held in the hand, only what that does. */
export function OnOne({ wick, would, energy, act, small = false }: { readonly act: number; readonly wick: WickView | null; readonly would: Won | null; readonly energy: number; readonly small?: boolean }) {
  const { kept, turns, lines } = signOf(wick, would, energy), { title, line } = onOneTip(wick, act), tip = useTip({ title, line }), size = small ? 14 : 20;
  // Double Wick counts 2 as 1 as a turn ends, and not on a win: "1–2" stood before both (a new player, 2026-12-28).
  const ones = wick?.ones ?? [1], apart = would === null && ones.length > 1 && lines.length > 1;
  return (
    <span {...tip} role="img" aria-label={`${title}. ${line}`} data-region="lantern" data-lit={kept ? "" : undefined} data-turns={turns ? "" : undefined} className={small ? "on-one ph-on-one" : "on-one"} style={turns ? AIMED_LOOK : undefined}>
      <b className="display" data-more={would === null && !apart && ones.length > 1 ? "" : undefined}>{would !== null ? <Sign of="win" size={size * 1.4} /> : <><Sign of="energy" size={size * 1.4} />{!apart && numbersShort(ones)}</>}</b>
      <span className="on-one-gives">
        {lines.map(({ on, sums, now }) => <span key={on} data-on={on} data-now={now ? "" : undefined}>{apart && <i className="display">{numbersShort(on === "end" ? ones : [1])}</i>}<Sums of={sums} size={size} /></span>)}
      </span>
    </span>
  );
}

/** The first hand of a fight begun in the dark is a card short (`dark` in mechanics/wick.ts): so until a card is played. */
export const lostToDark = (enc: { readonly turn: number }, wick: WickView | null): boolean => enc.turn === 1 && wick?.dark === true && wick.played === 0;

/** The empty place it leaves at the end of the hand. `over`: how many lie under it in a hand that is a fan, as they lie over each other. */
export function LostCard({ rect, over, small = false }: { readonly rect: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly over?: number; readonly small?: boolean }) {
  const tip = useTip({ title: "Your lantern is dark", line: darkRule });
  return (
    <div {...tip} data-region="lost-to-dark" className="display" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, boxSizing: "border-box", display: "grid", placeContent: "center", justifyItems: "center", gap: 8, border: "2px dashed var(--line)", borderRadius: 10, color: "var(--line)", fontSize: small ? 12 : 16, lineHeight: 1.2, textAlign: "center", ...(over === undefined ? { opacity: 0.75 } : { zIndex: over, background: "var(--ink)" }) }}>
      <Glyph name="lantern-out" size={small ? 22 : 34} />
      <span>Lost to the dark</span>
    </div>
  );
}

/** Over the hand and between Pip's marks and the first foe's: in the middle of the hand it lay over a foe's marks. */
export const handFullAt = ({ figures: [pip, foe], stage }: { readonly figures: readonly { readonly plate: { readonly x: number; readonly w: number } }[]; readonly stage: { readonly w: number } }): number => (pip!.plate.x + pip!.plate.w + (foe?.plate.x ?? stage.w / 2)) / 2;

/** Said over a hand that can hold no more: a guest made four Fireflies, got three, and was not told (2026-12-22). It starts up at each card there was no room for (`crowded`, of the step shown). */
export function HandFull({ hand, due, crowded, x, y, pace, small = false }: { readonly hand: number; /** Cards of a spent light that come as it has room. */ readonly due: number; readonly crowded: number; readonly x: number; readonly y: number; readonly pace: number; readonly small?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (crowded > 0 && pace > 0) ref.current?.animate?.([{ scale: 1, boxShadow: "0 0 0 0 var(--focus)" }, { scale: 1.7, boxShadow: "0 0 0 3px var(--focus)", offset: 0.25, easing: "ease-out" }, { scale: 1.6, boxShadow: "0 0 0 3px var(--focus)", offset: 0.6 }, { scale: 1, boxShadow: "0 0 0 0 var(--focus)" }], { duration: 900 * pace, easing: "ease-out" });
  }, [crowded]);
  const cap = game.content.economy.handCap;
  const tip = useTip({ title: "Your hand is full", line: `It holds ${cap} cards. ${due > 0 ? dueSaid(due) : "No more are drawn or made."}` });
  if (hand < cap) return null;
  return (
    <div {...tip} ref={ref} data-table="" data-region="hand-full" data-crowded={crowded > 0 ? crowded : undefined} className="display" style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -100%)", padding: small ? "1px 9px" : "2px 14px", borderRadius: 999, background: "var(--ink)", color: "var(--focus)", fontSize: small ? 12 : 17, lineHeight: 1.3, whiteSpace: "nowrap" }}>
      <Glyph name="deck" size={small ? 14 : 20} /> {cap}/{cap}{due > 0 && ` +${due}`}
    </div>
  );
}

/** What each lantern will ask of whoever carries it, in a few words. One with none here is offered without. */
export const ASKS: Readonly<Record<string, string>> = {
  moth_jar: "Save up, then spend it all at once.",
  moth_flint: "Strike first, and strike hard.",
  moth_coal: "Burn your own cards.",
  moth_storm: "Wait, and end your turns on 1.",
  moth_paper: "Play many small cards.",
  moth_port: "Come to 1 energy often, and let them bleed.",
  moth_turning: "Hold out for every third turn.",
  moth_bullseye: "Grow Flame, and strike with 1 left.",
};

/** What each burns. */
export const lanternFire: Readonly<Record<string, Fire>> = { moth_jar: "warm", moth_flint: "cold", moth_coal: "coal", moth_storm: "warm", moth_dark: "blue", moth_paper: "warm", moth_port: "coal", moth_turning: "warm", moth_bullseye: "warm" };
/** A lantern's picture, lit or dark: its own, or the one Pip has of its own. */
const lanternUrl = (id: string | null, lit: boolean): string => art.picture(`relic/${id ?? "moth_own"}${lit ? "" : "-out"}`) ?? "";

const MOTH = "M0 0C-5 -11 -17 -13 -18 -6C-19 0 -9 3 -2 2C-10 4 -12 11 -7 12C-3 12 0 7 0 3C0 7 3 12 7 12C12 11 10 4 2 2C9 3 19 0 18 -6C17 -13 5 -11 0 0Z";

/** A moth for every fight in a row the lantern has stayed lit: six are a crowd, and stand for more. */
function Moths({ lit }: { readonly lit: number }) {
  return Array.from({ length: Math.min(6, lit) }, (_, i) => (
    <i key={i} className="moth" aria-hidden="true" style={{ "--r": `calc(${74 + ((i * 37) % 60)} * var(--u))`, "--t": `${(2.6 + ((i * 0.83) % 1.9)).toFixed(2)}s`, "--lag": `${(-1.7 * i - 0.4).toFixed(1)}s` } as CSSProperties}>
      <i>
        <svg viewBox="-20 -14 40 28"><path d={MOTH} /></svg>
      </i>
    </i>
  ));
}

/** What the reward's page says the fight did to it, and what that brings in the next one. */
function after(lantern: Lantern, act: number, { short, one }: MothObs["road"]): Said | null {
  const { lit, last, gave = 0, healed = 0 } = lantern;
  if (last === null) return null;
  if (last === "given") return { sums: [["lantern"], ["most", `+${gave}`]], title: "The beacon took your lights", line: `+${gave} max health. One stays lit.` };
  if (last === "lit" || (last === "kept" && lit > 0)) return { sums: [["lantern"], ["flame", `+${flameOf(lit)}`]], title: lit === 1 && last === "lit" ? "Your lantern is lit" : "Still lit", line: `It gives you ${flameOf(lit)} Flame as the next fight starts.${one ? " The North Star keeps it at 1 light." : ""}` };
  return { sums: [["dark"], ...(healed > 0 ? [["health", `+${healed}`] as const] : []), ...(act > 1 ? costs(short) : [])], title: last === "out" ? "Your lantern went out" : "Your lantern is dark", line: `${healed > 0 ? `Its light healed you ${healed}. ` : ""}${act > 1 ? `${darkShort(short)}. ` : ""}Win with exactly 1 energy left to light it.` };
}

/**
 * The run's own lantern as it stands now. `told`: over a reward, with what the last fight did to it. `inHand`: Pip stands
 * there on the sea with it, its lights on the water round him, so only the words are said, at his feet.
 */
export function LanternStand({ o, told = false, inHand = false }: { readonly o: MothObs; readonly told?: boolean; readonly inHand?: boolean }) {
  const { lantern } = o;
  const own = o.run.relics.find((r) => lanterns.some((l) => l.id === r.relic))?.relic ?? null;
  const lit = lantern.lit > 0;
  const said: Said | null = o.road.never ? null : told ? after(lantern, o.run.act, o.road) : lit ? { sums: [["lantern"], ["flame", `+${flameOf(lantern.lit)}`]], title: lights(lantern.lit), line: `Your lantern gives you ${flameOf(lantern.lit)} Flame as the next fight starts.` } : o.run.act > 1 ? { sums: [["dark"], ...costs(o.road.short)], title: "Your lantern is dark", line: `${darkShort(o.road.short)}. Win with exactly 1 energy left to light it.` } : null;
  const tip = useTip({ title: lit ? lights(lantern.lit) : "Your lantern is dark", line: useCarryRule(o.road) });
  return (
    <div className="stand" data-region={told ? "lantern-after" : "lantern-stand"} role="status" data-fire={lanternFire[own ?? ""] ?? "warm"} style={{ "--lit": Math.min(6, lantern.lit) } as CSSProperties}>
      {!inHand && <div className="stand-thing" {...tip}>
        {lit && <i className="stand-glow" />}
        {lit && <i className="stand-pool" />}
        <img src={lanternUrl(own, lit)} alt={lit ? "Your lantern, lit" : "Your lantern, dark"} draggable={false} />
        <Moths lit={lantern.lit} />
      </div>}
      <div className="stand-words">{said !== null && <Token said={said} size={useForm() === "phone" ? 18 : 26} lit={lit} />}</div>
    </div>
  );
}
