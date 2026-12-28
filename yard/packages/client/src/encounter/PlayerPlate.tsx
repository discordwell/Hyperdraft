// Augie's plate under his feet (ui-v2 D6, D7, D18; audit 5.3 C1): Block's
// shield, his HP as numbers and a bar hatched for what the coming enemy turn
// takes past his Block, the heart tag at the bar's end that says it (rule
// 154), and his status row with the Drunk chip and the next turn's marks. No
// words: the old INCOMING sentence, "AUGIE", the NEXT TURN lines and the
// Drunk debuff's sentence are each a chip's tooltip now (hover, long-press, focus),
// in the observation's own words. The tag and the hatch are the plan's number
// (plan.ts, core's endTurnPlan): what ending the turn now with the staged
// spend takes (an arrival it brings in is just in and takes nothing, rule 54);
// where part of it cannot be known, the tag shows the known part and each cause
// (the hidden glyph, the draw pile), and its tooltip says why.

import type { CSSProperties } from "react";
import type { EncounterView } from "@yard/core";
import { noirWords } from "@yard/content-noir";
import { words } from "../shared/theme/symbols.ts";
import { cardName } from "../shared/ui/card/words.ts";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { HeartTag, Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { useSnap } from "../shared/app/context.tsx";
import { blockTip } from "./chips.ts";
import type { Heart } from "./plan.ts";
import type { DrinkChances } from "./plan.ts";
import { and, drinkChances, pct } from "./plan.ts";
import type { EncounterModel } from "./model.ts";
import { at, plateAt } from "./place.ts";
import { BlockShield, HpBar, RowChip, StatusRow, bare } from "./PlateParts.tsx";
import type { PlayAfter } from "./targeting.ts";

/** What the next hand's chances are, in a sentence. */
const nextHand = (c: DrinkChances): string => `As your next turn starts, ${drinkChances(c)}.`;

/**
 * The Drunk chip's glyph, rim, chances and words (rules 81, 165, 172; BRIEF 5.3: "a debuff that says both numbers"):
 * the chances the next turn will roll as it starts if you end now (`drinking.next`, after end-of-turn effects and the
 * Drunk the shown intents add), or none while both are 0; at the cap of 10 the refused glass.
 */
export function drunkChip(drinking: EncounterView["drinking"], drunk: number, hand: readonly Pick<EncounterView["hand"][number], "name" | "tierMark" | "miss" | "deadSymbols">[]): { readonly sym: "drunk" | "refused"; readonly hurt: boolean; readonly chances: { readonly miss: number; readonly dead: number } | null; readonly mayRise: boolean; readonly tip: TipWords } {
  const next = drinking.next;
  const chances = next !== null && (next.miss > 0 || next.dead > 0) ? { miss: next.miss, dead: next.dead } : null;
  const reads = next === null ? "" : next.drunk === drunk ? "" : ` ${next.drunk > drunk ? "An enemy will pour you another drink first" : "Something at the end of your turn lowers it"}, so next turn it will be ${next.drunk}.`;
  // The numbers are the next hand's. What this one got stands on its cards, and is told here first: regression (a player on
  // Hard, 2026-12-24), who read "80% miss" over five Jabs that could not and counted on one of them.
  const named = (which: (h: (typeof hand)[number]) => boolean) => [...new Set(hand.filter(which).map(cardName))];
  const [misses, lost] = [named((h) => h.miss === "misses"), named((h) => h.deadSymbols.length > 0)];
  const now = [...(misses.length > 0 ? [`${and(misses)} ${misses.length === 1 ? "misses" : "miss"} this turn.`] : []), ...(lost.length > 0 ? [`${and(lost)} ${lost.length === 1 ? "has" : "have"} no symbols this turn.`] : [])].join(" ") || (chances === null ? "" : "Nothing in this hand misses.");
  // Regression (Old Tuesday's telling, 2026-12-25): at the 7 it never drops below, the sign said it would drop by 1.
  const { least } = drinking;
  const drops = least === undefined ? "Then it drops by 1." : next !== null && next.drunk > least ? `Then it drops by 1, never below ${least}.` : `It never drops below ${least}.`;
  const later =
    next === null || chances === null
      ? `From ${drinking.free + 1}, the Attacks you draw as your turn starts may miss. It drops by 1 a turn.`
      : `${nextHand(chances)} ${drops}${reads}${next.mayRise ? " Hidden moves may pour you more, so these are the least." : ""}`;
  const line = now === "" ? later : `${now} ${later}`;
  // Ruling 26 (2026-12-04): "Cards drawn during a turn come clean, and the screen says so".
  const math = drinking.refuses ? words("refused").line : chances === null ? undefined : `Cards you draw later in the turn come clean. ${noirWords.refusesAt!.replace("{n}", String(drinking.cap))}`;
  return { sym: drinking.refuses ? "refused" : "drunk", hurt: chances !== null || drinking.refuses, chances, mayRise: next?.mayRise === true, tip: { page: "t:drunk", title: drinking.refuses ? `Drunk ${drunk} · ${words("refused").title}` : `Drunk ${drunk}`, line, ...(math === undefined ? {} : { math }) } };
}

function Tag(props: { readonly heart: Heart; readonly u: number; readonly reduced: boolean }) {
  const { heart, u } = props;
  const tip = useTip(heart.tip, { reduced: props.reduced });
  const causes =
    heart.unknown.length === 0
      ? undefined
      : heart.unknown.map((x, i) => <Sym key={i} name={x.why === "unseenCard" ? "deck" : "hidden"} size={17 * u} style={{ color: "var(--glyph)" }} />);
  return <HeartTag loss={heart.loss} then={heart.then} gold={heart.gold} causes={causes} least={heart.least} label={`${heart.tip.title}. ${heart.tip.line}`} scale={u} attrs={{ ...tip, "data-heart-unknown": heart.unknown.map((x) => x.why).join(" ") || undefined }} />;
}

/** His health as he would write it, on a cream slip: a heart and the number, the largest on the page (frame.md 3). */
function Health(props: { readonly hp: number; readonly max: number; readonly size: number; readonly style?: CSSProperties }) {
  return (
    <span className="enc-health" data-hp={props.hp} style={{ fontSize: props.size, ...props.style }}>
      <Sym name="heart" size={props.size * 0.72} />
      <b>{props.hp}</b>
      <small>/{props.max}</small>
    </span>
  );
}

export function PlayerPlate(props: { readonly m: EncounterModel; readonly heart: Heart | null; readonly after: PlayAfter | null; readonly reduced: boolean }) {
  const snap = useSnap();
  const { m, heart, after } = props;
  const { enc, pv, layout, obs } = m;
  const u = layout.u;
  const hp = snap.view?.hp ?? obs.run.hp;
  const max = obs.run.maxHp;
  // What is coming is not drawn over what is happening.
  const loss = snap.busy ? 0 : (heart?.loss ?? 0);
  // While the turn he ended plays itself out the tag would say the one after it: it is behind the bar till the new hand lies.
  const away = snap.acting?.t === "endTurn";
  const drinking = enc.drinking;
  const drink = after !== null && after.drunk !== pv.drunk ? after : null;
  const guard = after !== null && after.block !== pv.block ? after.block : null;
  const d = drunkChip(drinking, pv.drunk, enc.hand);
  const extra = (
    <>
      {guard !== null && <RowChip sym="shield" n={guard} kind="help" ghost u={u} reduced={props.reduced} tip={{ ...blockTip(guard), title: `Block ${guard} after this card` }} attrs={{ "data-block-preview": guard, "data-preview": "true" }} />}
      {/* Rules 80, 81, 165, 172 (ui-v2 D18): Drunk like any status, its count the drinks in him now; red-rimmed with the
          next turn's two chances on it while either is above 0; the refused glass at the cap. */}
      {(pv.drunk > 0 || drink !== null) && (
        <RowChip sym={d.sym} n={pv.drunk} kind={d.hurt ? "hurt" : "board"} u={u} reduced={props.reduced} tip={d.tip} attrs={{ "data-region": "drunk", "data-drunk": pv.drunk, "data-next-drunk": drinking.next?.drunk, "data-drunk-miss": d.chances?.miss, "data-drunk-dead": d.chances?.dead }}>
          {d.chances !== null && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 1 * u, marginLeft: 3 * u, fontFamily: "var(--font-display)", fontSize: Math.max(12, 16 * u), lineHeight: 1 }}>
              {/* The next hand's, said by the sign of what waits for the next turn. A thing that cannot happen yet is not said. */}
              <Sym name="next" size={Math.max(11, 13 * u)} />
              {d.chances.miss > 0 && <><Sym name="miss" size={Math.max(12, 15 * u)} style={{ color: "var(--glyph)" }} />{pct(d.chances.miss)}</>}
              {d.chances.dead > 0 && <><Sym name="dead" size={Math.max(12, 15 * u)} style={{ color: "var(--glyph)", marginLeft: 2 * u }} />{pct(d.chances.dead)}</>}
              {d.mayRise && <Sym name="hidden" size={Math.max(12, 13 * u)} />}
            </span>
          )}
        </RowChip>
      )}
      {drink !== null && (
        <RowChip
          sym="drunk"
          n={drink.drunk}
          kind={drink.next !== "unknown" && drink.next !== null && (drink.next.miss > 0 || drink.next.dead > 0) ? "hurt" : "board"}
          ghost
          u={u}
          reduced={props.reduced}
          tip={{ page: "t:drunk", title: `Drunk ${drink.drunk} after this card`, line: drink.next === "unknown" ? "Cards you haven't seen yet can change this." : drink.next === null || (drink.next.miss === 0 && drink.next.dead === 0) ? `At ${drinking.free} or under it does nothing.` : nextHand(drink.next) }}
          attrs={{ "data-drink-preview": drink.drunk, "data-preview": "true" }}
        />
      )}
      {/* What blows took and he does not feel yet: what comes off as this turn ends is on the bar and in the tag as well. */}
      {heart?.late !== undefined && heart.late.then > 0 && <RowChip sym="next" n={heart.late.then} kind="hurt" ghost u={u} reduced={props.reduced} tip={{ page: "t:hp", title: `−${heart.late.then} a turn later`, line: "What gets through to you this time comes off as your next turn ends." }} attrs={{ "data-late-then": heart.late.then, "data-preview": "true" }} />}
      {enc.late !== undefined && enc.late.due > 0 && <RowChip sym="heart" n={enc.late.due} kind="hurt" u={u} reduced={props.reduced} tip={{ page: "t:hp", title: `−${enc.late.due} as this turn ends`, line: "It got through to you before, and comes off once your cards are on the case, before anybody moves." }} attrs={{ "data-late": enc.late.due }} />}
      {/* V11: what the next turn starts with, one effect a line in the observation's words. */}
      {enc.nextTurn.length > 0 && <RowChip sym="next" n={enc.nextTurn.length > 1 ? enc.nextTurn.length : null} kind="help" u={u} reduced={props.reduced} tip={{ page: "t:turn", title: "Next turn", line: `${enc.nextTurn.join(". ")}.` }} attrs={{ "data-next-turn": enc.nextTurn.length }} />}
    </>
  );
  const { tabIndex: _, ...tip } = useTip({ title: `HP ${hp} of ${max}`, line: "At 0 the run is over.", page: "t:hp" }, { reduced: props.reduced });
  const phone = layout.phone === true;
  const number = phone ? 38 : 50 * u;
  const slip = phone ? 0 : number * (max >= 100 ? 3.7 : 2.92) + 8 * u;
  const p = layout.playerPlate;
  return (
    <>
    {/* A step's tab hangs down over its upper edge. */}
    {layout.health !== undefined && <span {...tip} data-region="his-health" style={at(layout.health, { zIndex: "calc(var(--z-live) - 1)" })}><Health hp={hp} max={max} size={number} style={{ width: "100%" }} /></span>}
    <div {...tip} data-region="player-plate" className={bare ? undefined : "plate"} style={plateAt(layout, p, { padding: bare ? 0 : "3px 6px", zIndex: "var(--z-live)", display: "flex", alignItems: "flex-start", gap: 8 * u })}>
      {!phone && <Health hp={hp} max={max} size={number} style={{ minWidth: slip - 8 * u }} />}
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 5 * u }}>
      {/* As tall as a shield, so the slip stays where it lies as Block comes and goes. */}
      <span style={{ display: "flex", alignItems: "center", gap: 6 * u, minHeight: 30 * u }}>
        <BlockShield who="augie" m={m} n={pv.block} u={u} attr="data-block" reduced={props.reduced} />
        <HpBar hp={hp} max={max} loss={loss} height={12 * u} label={`HP ${hp} of ${max}${loss > 0 ? `; ending the turn now leaves ${Math.max(0, hp - loss)}` : ""}${heart?.then == null ? "" : `, then ${heart.then.n}`}`} />
        {heart !== null && (
          <span className="enc-heart" data-away={away ? "true" : undefined} aria-hidden={away ? "true" : undefined}>
            <Tag heart={heart} u={u} reduced={props.reduced} />
          </span>
        )}
      </span>
      <StatusRow statuses={pv.statuses} u={u} room={Math.max(p.w, (layout.enemyPlates[0]?.x ?? layout.backdrop.w) - 10 * u - p.x) - slip} reduced={props.reduced} extra={extra} extras={`${guard ?? ""}|${pv.drunk}|${drinking.next?.drunk ?? ""}|${drink?.drunk ?? ""}|${d.chances?.miss ?? 0},${d.chances?.dead ?? 0}|${enc.nextTurn.length}`} />
      </span>
    </div>
    </>
  );
}
