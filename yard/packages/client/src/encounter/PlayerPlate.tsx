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

import { EnemyFace } from "../shared/ui/Face.tsx";
import { HeartTag, Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { useSnap } from "../shared/app/context.tsx";
import type { Heart } from "./plan.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { BlockShield, HpBar, HpNumbers, RowChip, StatusRow, bare } from "./PlateParts.tsx";
import type { PlayAfter } from "./targeting.ts";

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
  // Rules 165, 172 (the third design, BRIEF 5.3): the Drunk now and what the next turn reads, in the observation's words.
  const drunkLine = [drinking.debuff, drinking.next?.text].filter((x): x is string => x !== null && x !== undefined).join(". ");
  const extra = (
    <>
      {/* Rules 80, 165, 172: Drunk, red-rimmed while its chances are above 0; its tooltip the debuff and the next turn's read. */}
      {(pv.drunk > 0 || drink !== null) && (
        <RowChip sym="drunk" n={pv.drunk} kind={drinking.debuff !== null ? "hurt" : "board"} u={u} reduced={props.reduced} tip={{ title: `Drunk ${pv.drunk}`, line: drunkLine === "" ? `Nothing at ${drinking.free} or under.` : `${drunkLine}.` }} attrs={{ "data-region": "drunk", "data-drunk": pv.drunk, "data-next-drunk": drinking.next?.drunk }} />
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
