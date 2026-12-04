// Augie's plate under his feet (ui-v2 D6, D7, D18; audit 5.3 C1): Block's
// shield, his HP as numbers and a bar hatched for what the coming enemy turn
// takes past his Block, the heart tag at the bar's end that says it (rule
// 154), and his status row with the Drunk chip, Reeling, and the next turn's
// marks. No words: the old INCOMING sentence, "AUGIE", the NEXT TURN lines and
// the bill's sentence are each a chip's tooltip now (hover, long-press, focus),
// in the observation's own words. The tag is the engine's number: rule 154's
// `incoming` when nothing is staged, else the spend preview's, the core's own
// step run on a public sample (a staged spend can close the case, or send
// someone out before he acts).

import type { CardUid } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import { HeartTag } from "../shared/ui/Sym.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { Forecast } from "./forecast.ts";
import { heartOf } from "./chips.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { BlockShield, HpBar, HpNumbers, RowChip, StatusRow, bare } from "./PlateParts.tsx";
import type { PlayAfter } from "./targeting.ts";

/** The heart tag's number and words: what ending the turn now costs, with the staged spend if there is one; null for nothing coming. */
export type Heart = { readonly loss: number; readonly unknown: boolean; readonly tip: TipWords; readonly from: "incoming" | "forecast" };

export function heartNow(m: Pick<EncounterModel, "enc" | "enemyName">, staged: readonly CardUid[], ahead: Forecast | null): Heart | null {
  const base = heartOf(m.enc, m.enemyName);
  if (staged.length === 0 || ahead === null) return base === null ? null : { ...base, from: "incoming" };
  const s = ahead.summary;
  // The spend closes the case: nothing acts after it (rule 39).
  if (s.closes) return null;
  if (s.hpLoss === null) return base === null ? null : { ...base, unknown: true, from: "incoming" };
  const blocked = ahead.blocked > 0 ? `; your Block takes ${ahead.blocked}` : "";
  if (s.hpLoss === 0) return base === null && ahead.blocked === 0 ? null : { loss: 0, unknown: false, tip: { title: "All blocked", line: `With what you staged${blocked}.` }, from: "forecast" };
  return { loss: s.hpLoss, unknown: false, tip: { title: `−${s.hpLoss} if you end now`, line: `With what you staged${blocked}.` }, from: "forecast" };
}

function Tag(props: { readonly heart: Heart; readonly u: number; readonly reduced: boolean }) {
  const tip = useTip(props.heart.tip, { reduced: props.reduced });
  return <HeartTag loss={props.heart.loss} unknown={props.heart.unknown} label={`${props.heart.tip.title}. ${props.heart.tip.line}`} scale={props.u} attrs={{ ...tip, "data-heart-from": props.heart.from }} />;
}

export function PlayerPlate(props: { readonly m: EncounterModel; readonly heart: Heart | null; readonly after: PlayAfter | null; readonly reduced: boolean }) {
  const snap = useSnap();
  const { m, heart, after } = props;
  const { enc, pv, layout, obs } = m;
  const u = layout.u;
  const hp = snap.view?.hp ?? obs.run.hp;
  const max = obs.run.maxHp;
  const loss = heart?.loss ?? 0;
  const bill = enc.bill;
  const billed = bill.next !== null && bill.next.bill > 0;
  const drink = after !== null && after.drunk !== pv.drunk ? after : null;
  const extra = (
    <>
      {/* Rules 80, 165, 172: Drunk and the bill the next turn starts with, in the observation's words. */}
      {(pv.drunk > 0 || drink !== null) && (
        <RowChip sym="drunk" n={pv.drunk} kind={billed ? "hurt" : "board"} u={u} reduced={props.reduced} tip={{ title: `Drunk ${pv.drunk}`, line: bill.next === null ? `No bill at ${bill.free} or under.` : `${bill.next.text}.` }} attrs={{ "data-region": "drunk", "data-drunk": pv.drunk, "data-next-bill": bill.next?.bill }} />
      )}
      {drink !== null && (
        <RowChip
          sym="drunk"
          n={drink.drunk}
          kind={drink.nextBill !== "unknown" && drink.nextBill !== null && drink.nextBill.bill > 0 ? "hurt" : "board"}
          ghost
          u={u}
          reduced={props.reduced}
          tip={{ title: `Drunk ${drink.drunk} after this card`, line: drink.nextBill === "unknown" ? "The next bill depends on what you have not seen." : drink.nextBill === null ? `No bill at ${bill.free} or under.` : `${drink.nextBill.text}.` }}
          attrs={{ "data-drink-preview": drink.drunk, "data-preview": "true" }}
        />
      )}
      {/* Rules 169, 170: Reeling is no status (rule 78), so it is its own chip. */}
      {bill.reeling && <RowChip sym="miss" n={null} kind="hurt" u={u} reduced={props.reduced} tip={{ title: "Reeling", line: "The first Attack card you play this turn misses." }} attrs={{ "data-reeling": "true" }} />}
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
        {heart !== null && <Tag heart={heart} u={u} reduced={props.reduced} />}
      </span>
      <StatusRow statuses={pv.statuses} u={u} reduced={props.reduced} extra={extra} />
    </div>
  );
}
