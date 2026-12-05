// Augie's plate under his feet (ui-v2 D6, D7, D18; audit 5.3 C1): Block's
// shield, his HP as numbers and a bar hatched for what the coming enemy turn
// takes past his Block, the heart tag at the bar's end that says it (rule
// 154), and his status row with the Drunk chip and the next turn's marks. No
// words: the old INCOMING sentence, "AUGIE", the NEXT TURN lines and the
// Drunk debuff's sentence are each a chip's tooltip now (hover, long-press, focus),
// in the observation's own words. The tag and the hatch are the plan's number
// (plan.ts, core's endTurnPlan): what ending the turn now with the staged
// spend takes, an arrival the spend brings in counted; where part of it cannot
// be known, the tag shows the known part and each cause (the arriver's face,
// the hidden glyph, the draw pile), and its tooltip says why.

import type { EncounterView } from "@yard/core";
import { words } from "../shared/theme/symbols.ts";
import { EnemyFace } from "../shared/ui/Face.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { HeartTag, Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { useSnap } from "../shared/app/context.tsx";
import type { Heart } from "./plan.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { BlockShield, HpBar, HpNumbers, RowChip, StatusRow, bare } from "./PlateParts.tsx";
import type { PlayAfter } from "./targeting.ts";

/** Basis points as the chip prints them: "40%". */
const pct = (bps: number): string => `${bps / 100}%`;

/**
 * The Drunk chip's glyph, rim, chances and words (rules 81, 165, 172; BRIEF 5.3: "a debuff that says both numbers"):
 * the chances the next turn will roll as it starts if you end now (`drinking.next`, after end-of-turn effects and the
 * Drunk the shown intents add), or none while both are 0; at the cap of 10 the refused glass.
 */
export function drunkChip(drinking: EncounterView["drinking"], drunk: number): { readonly sym: "drunk" | "refused"; readonly hurt: boolean; readonly chances: { readonly miss: number; readonly dead: number } | null; readonly mayRise: boolean; readonly tip: TipWords } {
  const next = drinking.next;
  const chances = next !== null && (next.miss > 0 || next.dead > 0) ? { miss: next.miss, dead: next.dead } : null;
  const reads = next === null ? "" : next.drunk === drunk ? "" : ` It reads ${next.drunk} then, not ${drunk}: ${next.drunk > drunk ? "a move you can see pours you more first" : "something at the end of your turn takes some off"}.`;
  const line =
    next === null || chances === null
      ? `Nothing happens at ${drinking.free} or under. It drops by 1 as each of your turns starts.`
      : `As your next turn starts, each Attack you draw misses on ${pct(chances.miss)} and each card loses its symbols on ${pct(chances.dead)}. Then it drops by 1.${reads}${next.mayRise ? " Hidden moves may pour you more, so these are the least." : ""}`;
  // Ruling 26 (2026-12-04: "Cards drawn during a turn come clean, and the screen says so"): the debuff's own words from
  // the observation, which end with it.
  const math = drinking.refuses ? words("refused").line : `${drinking.tip === null ? "" : `${drinking.tip} `}At ${drinking.cap} he refuses another drink.`;
  return { sym: drinking.refuses ? "refused" : "drunk", hurt: chances !== null || drinking.refuses, chances, mayRise: next?.mayRise === true, tip: { title: drinking.refuses ? `Drunk ${drunk} · ${words("refused").title}` : `Drunk ${drunk}`, line, math } };
}

function Tag(props: { readonly heart: Heart; readonly u: number; readonly act: number; readonly reduced: boolean }) {
  const { heart, u } = props;
  const tip = useTip(heart.tip, { reduced: props.reduced });
  const causes =
    heart.unknown.length === 0
      ? undefined
      : heart.unknown.map((x, i) =>
          x.why === "hiddenPick" ? (
            <EnemyFace key={i} enemy={x.enemy} act={props.act} size={22 * u} ring="var(--paper)" />
          ) : (
            <Sym key={i} name={x.why === "hiddenIntents" ? "hidden" : "deck"} size={17 * u} style={{ color: "var(--glyph)" }} />
          ),
        );
  return <HeartTag loss={heart.loss} causes={causes} label={`${heart.tip.title}. ${heart.tip.line}`} scale={u} attrs={{ ...tip, "data-heart-unknown": heart.unknown.map((x) => x.why).join(" ") || undefined }} />;
}

export function PlayerPlate(props: { readonly m: EncounterModel; readonly heart: Heart | null; readonly after: PlayAfter | null; readonly reduced: boolean }) {
  const snap = useSnap();
  const { m, heart, after } = props;
  const { enc, pv, layout, obs } = m;
  const u = layout.u;
  const hp = snap.view?.hp ?? obs.run.hp;
  const max = obs.run.maxHp;
  const loss = heart?.loss ?? 0;
  const drinking = enc.drinking;
  const drink = after !== null && after.drunk !== pv.drunk ? after : null;
  const d = drunkChip(drinking, pv.drunk);
  const extra = (
    <>
      {/* Rules 80, 81, 165, 172 (ui-v2 D18): Drunk like any status, its count the drinks in him now; red-rimmed with the
          next turn's two chances on it while either is above 0; the refused glass at the cap. */}
      {(pv.drunk > 0 || drink !== null) && (
        <RowChip sym={d.sym} n={pv.drunk} kind={d.hurt ? "hurt" : "board"} u={u} reduced={props.reduced} tip={d.tip} attrs={{ "data-region": "drunk", "data-drunk": pv.drunk, "data-next-drunk": drinking.next?.drunk, "data-drunk-miss": d.chances?.miss, "data-drunk-dead": d.chances?.dead }}>
          {d.chances !== null && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 1 * u, marginLeft: 3 * u, fontFamily: "var(--font-display)", fontSize: Math.max(12, 16 * u), lineHeight: 1 }}>
              <Sym name="miss" size={Math.max(12, 15 * u)} style={{ color: "var(--glyph)" }} />
              {pct(d.chances.miss)}
              <Sym name="dead" size={Math.max(12, 15 * u)} style={{ color: "var(--glyph)", marginLeft: 2 * u }} />
              {pct(d.chances.dead)}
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
          tip={{ title: `Drunk ${drink.drunk} after this card`, line: drink.next === "unknown" ? "The next turn's read depends on what you have not seen." : drink.next === null ? `Nothing at ${drinking.free} or under.` : `${drink.next.text}.` }}
          attrs={{ "data-drink-preview": drink.drunk, "data-preview": "true" }}
        />
      )}
      {/* V11: what the next turn starts with, one effect a line in the observation's words. */}
      {enc.nextTurn.length > 0 && <RowChip sym="next" n={enc.nextTurn.length > 1 ? enc.nextTurn.length : null} kind="help" u={u} reduced={props.reduced} tip={{ title: "Next turn", line: `${enc.nextTurn.join(". ")}.` }} attrs={{ "data-next-turn": enc.nextTurn.length }} />}
    </>
  );
  return (
    <div data-region="player-plate" className={bare ? undefined : "plate"} style={at(layout.playerPlate, { height: undefined, minHeight: layout.playerPlate.h, padding: bare ? 0 : "3px 6px", zIndex: "var(--z-live)", display: "flex", flexDirection: "column", gap: 5 * u })}>
      <span style={{ display: "flex", alignItems: "center", gap: 6 * u }}>
        {pv.block > 0 && <BlockShield n={pv.block} u={u} attr="data-block" reduced={props.reduced} />}
        <HpNumbers hp={hp} max={max} u={u} attr="data-hp" />
        <HpBar hp={hp} max={max} loss={loss} height={12 * u} label={`HP ${hp} of ${max}${loss > 0 ? `; ending the turn now leaves ${Math.max(0, hp - loss)}` : ""}`} />
        {heart !== null && <Tag heart={heart} u={u} act={m.act} reduced={props.reduced} />}
      </span>
      <StatusRow statuses={pv.statuses} u={u} reduced={props.reduced} extra={extra} />
    </div>
  );
}
