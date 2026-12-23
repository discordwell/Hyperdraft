// The lantern a run carries from fight to fight (mechanics/wick.ts): on the string of lights, by the end of the turn, and standing
// on the quay between fights (shore.tsx), where the reward's page says what the fight just won did to it.

import type { CSSProperties } from "react";
import { buttons } from "../content/economy.ts";
import { game } from "../content/index.ts";
import { KEEP_IT_LIT } from "../deals/keep-it-lit.ts";
import { beaconRule, carryRule, darkBrief, darkRule, darkShort, flameOf, neverRule, stakeRule } from "../mechanics/wick.ts";
import type { Lantern, WickView } from "../mechanics/wick.ts";
import { svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import type { MothObs } from "./engine.tsx";
import { lanternArt, lanternFire, plainLantern } from "./relic-art/lanterns.ts";


const lights = (n: number): string => `Your lantern: ${n} ${n === 1 ? "light" : "lights"}`;

/** What Pip's lantern on the string says of itself (string.tsx), and the Flame the next fight starts with. */
export function useLanternSaid({ lantern, road }: MothObs): { readonly title: string; readonly line: string; readonly flame: number } {
  const flame = flameOf(lantern.lit);
  return { title: flame === 0 ? "Your lantern is out" : lights(lantern.lit), line: useCarryRule(road.never), flame };
}

/** How the lantern stays lit in this run, which a deal may change, and what the dark costs. */
const useCarryRule = (never: boolean): string => {
  const deal = useStore().deal()?.name;
  return never ? neverRule : `${deal === KEEP_IT_LIT.name ? KEEP_IT_LIT.face : carryRule} ${darkRule}`;
};

/** "1", "1 or 2", "0, 1 or 2". */
export const numbers = (ns: readonly number[]): string => (ns.length < 2 ? ns.join("") : `${ns.slice(0, -1).join(", ")} or ${ns.at(-1)}`);

type Won = NonNullable<WickView["won"]>;
export const keeps = (won: Won): boolean => won.last === "lit" || won.last === "kept" || won.last === "given";

/** `act`: what the dark costs is said from the act on in which it costs something. */
export function stakeTip(wick: WickView | null, act: number): { readonly title: string; readonly line: string } {
  const won = wick?.won ?? null, beacon = (wick?.beacon ?? 0) > 0;
  const pays = won !== null && won.pays > 0 ? ` You pay ${buttons(won.pays)}.` : "";
  return { title: "Win with exactly 1 energy left", line: `${beacon ? beaconRule : `${wick?.everyWin === true ? KEEP_IT_LIT.face : stakeRule}${act > 1 ? ` ${darkBrief}` : ""}`}${pays}` };
}

/**
 * What a win would do, a line for each way it can go, and whether it is the way it would go now: Flame for the next fight
 * on the right energy (at a beacon, the most health it gives for the lights), or the health the lights give as they go out.
 * In one order always, so only the light on them moves. The words stay as well: "Win now" stood there on 1 energy, and a
 * card that costs 1 would have won on none (a stranger, 2026-12-23).
 */
export function stakes({ beacon, warms }: WickView, won: Won, lantern: Lantern): readonly { readonly says: string; readonly glyph?: string; readonly now: boolean }[] {
  const now = keeps(won), most = now ? won.gave : beacon * (lantern.lit + 1), flame = flameOf(now ? won.lit : lantern.lit + 1);
  if (warms === 0) return [{ says: "Win on 1 energy", now }, { says: beacon > 0 ? `+${most} max health` : `+${flame} next fight`, now }];
  // A beacon's line says "max" as well, and with "Win" before it stands wider than its column.
  const win = beacon > 0 ? "On 1" : "Win on 1";
  return [beacon > 0 ? { says: `${win}: +${most} max`, glyph: "health", now } : { says: `${win}: +${flame}`, glyph: "grit", now }, { says: `If not: heal ${warms}`, now: !now }];
}

type Line = { readonly says: string; readonly glyph?: string; readonly now: boolean };

/** The same place while a card is held that would win the fight: what that win does, and nothing of what another would. */
const outcome = (won: Won, lantern: Lantern): readonly Line[] => {
  if (won.last === "given") return [{ says: "Lights given", now: true }, { says: `+${won.gave} max health`, now: true }];
  if (keeps(won)) return [{ says: lantern.lit === 0 ? "Lantern lit" : "Light stays", now: true }, { says: `+${flameOf(won.lit)} next fight`, now: true }];
  return [{ says: lantern.lit === 0 ? "Stays dark" : "Light goes out", now: true }, ...(won.heals > 0 ? [{ says: `Heals ${won.heals}`, now: true }] : [])];
};

/**
 * What stands by the lantern while a card is held that would win the fight (`would`): what that win leaves, ringed like a
 * foe's changed move where it is not what a win now would leave.
 */
export function stakeOf(wick: WickView | null, would: Won | null, lantern: Lantern): { readonly kept: boolean; readonly turns: boolean; readonly lines: readonly Line[] } | null {
  const now = wick?.won ?? null;
  if (wick === null || now === null) return null;
  if (would === null) return { kept: keeps(now), turns: false, lines: stakes(wick, now, lantern) };
  return { kept: keeps(would), turns: keeps(would) !== keeps(now), lines: outcome(would, lantern) };
}

/** By the end of the turn: what winning now, or by the card held, would do to the lantern. Nothing for one that is never lit. */
export function LanternStake({ lantern, wick, would, act }: { readonly lantern: Lantern; readonly act: number; readonly wick: WickView | null; readonly would: Won | null }) {
  const stake = stakeOf(wick, would, lantern), tip = useTip(stakeTip(wick, act));
  if (stake === null) return null;
  const { kept, turns, lines } = stake;
  return (
    <span {...tip} data-region="lantern" data-lit={kept ? "" : undefined} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 16, lineHeight: 1.2, whiteSpace: "nowrap", color: kept ? "var(--focus)" : "var(--line)", ...(turns ? { outline: "3px solid var(--focus)", outlineOffset: 4, borderRadius: 8 } : {}) }}>
      <Glyph name={kept ? "lantern" : "lantern-out"} size={30} />
      <span>
        {lines.map(({ says, glyph, now }) => (
          <span key={says} style={{ display: "flex", alignItems: "center", gap: 3, color: now ? "var(--focus)" : "var(--line)" }}>
            {says}
            {glyph !== undefined && <Glyph name={glyph} size={15} />}
          </span>
        ))}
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

/** Said over a hand that can hold no more: a guest made four Fireflies, got three, and was not told (2026-12-22). */
export function HandFull({ hand, x, y, small = false }: { readonly hand: number; readonly x: number; readonly y: number; readonly small?: boolean }) {
  const cap = game.content.economy.handCap;
  const tip = useTip({ title: "Your hand is full", line: `It holds ${cap} cards. No more are drawn or made.` });
  if (hand < cap) return null;
  return (
    <div {...tip} data-region="hand-full" className="display" style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -100%)", padding: small ? "1px 9px" : "2px 14px", borderRadius: 999, background: "var(--ink)", color: "var(--focus)", fontSize: small ? 12 : 17, lineHeight: 1.3, whiteSpace: "nowrap" }}>
      {small ? "Hand full" : "Your hand is full"}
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
};

const urls = new Map<string, string>();
/** A lantern's picture, lit or dark: its own, or the plain one. */
function lanternUrl(id: string | null, lit: boolean): string {
  const key = `${id} ${lit}`;
  const known = urls.get(key);
  if (known !== undefined) return known;
  const url = svgUrl((lanternArt[id ?? ""] ?? plainLantern)(lit));
  urls.set(key, url);
  return url;
}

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

type Said = { readonly title: string; readonly line: string };

/** What the reward's page says the fight did to it, and what that brings in the next one. */
function after({ lit, last, gave = 0, healed = 0 }: Lantern, act: number, short: boolean): Said | null {
  if (last === null) return null;
  if (last === "given") return { title: "The beacon took your lights", line: `+${gave} max health. One stays lit` };
  if (last === "lit" || (last === "kept" && lit > 0)) return { title: lit === 1 && last === "lit" ? "Your lantern is lit" : "Still lit", line: `+${flameOf(lit)} Flame next fight` };
  return { title: last === "out" ? "Your lantern went out" : "Your lantern is dark", line: healed > 0 ? `Its light healed you ${healed}` : act > 1 ? darkShort(short) : "Win with exactly 1 energy left to light it" };
}

/**
 * The run's own lantern as it stands now. `told`: over a reward, with what the last fight did to it. `inHand`: Pip stands
 * there on the sea with it, its lights on the water round him, so only the words are said, at his feet.
 */
export function LanternStand({ o, told = false, inHand = false }: { readonly o: MothObs; readonly told?: boolean; readonly inHand?: boolean }) {
  const { lantern } = o;
  const own = o.run.relics.find((r) => lanternArt[r.relic] !== undefined)?.relic ?? null;
  const lit = lantern.lit > 0;
  const said: Said | null = o.road.never ? null : told ? after(lantern, o.run.act, o.road.short) : lit ? { title: `+${flameOf(lantern.lit)} Flame`, line: "next fight" } : o.run.act > 1 ? { title: "Your lantern is dark", line: darkShort(o.road.short) } : null;
  const tip = useTip({ title: lit ? lights(lantern.lit) : "Your lantern is dark", line: useCarryRule(o.road.never) });
  return (
    <div className="stand" data-region={told ? "lantern-after" : "lantern-stand"} role="status" data-fire={lanternFire[own ?? ""] ?? "warm"} style={{ "--lit": Math.min(6, lantern.lit) } as CSSProperties}>
      {!inHand && <div className="stand-thing" {...tip}>
        {lit && <i className="stand-glow" />}
        {lit && <i className="stand-pool" />}
        <img src={lanternUrl(own, lit)} alt={lit ? "Your lantern, lit" : "Your lantern, dark"} draggable={false} />
        <Moths lit={lantern.lit} />
      </div>}
      <div className="stand-words" {...(inHand ? tip : {})}>
        {said !== null && <b className={lit ? "lit" : undefined}>{said.title}</b>}
        {said !== null && <span><Words text={said.line} /></span>}
      </div>
    </div>
  );
}
