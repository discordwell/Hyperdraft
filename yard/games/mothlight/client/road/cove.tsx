// The cove: rest, or work on the wings; and a warm bed for gold, slept in before either.

import type { ActionKey, DesignBox } from "../../../../packages/shell/src/game.ts";
import type { Action } from "../../../../packages/core/src/index.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { buttons } from "../../content/economy.ts";
import { bedOf } from "../../mechanics/road.ts";
import { NO_REST, UNHURT, restSaid } from "../../mechanics/tells.ts";
import { boatOn } from "../shore.tsx";
import { Plank, Posts } from "../plank.tsx";
import { Money, Sums } from "../token.tsx";
import type { Friend } from "../../content/road.ts";
import type { Sum } from "../../mechanics/road.ts";
import { Company } from "./company.tsx";
import type { MothObs } from "../engine.tsx";
import type { Stands } from "./stands.ts";
import { useStands } from "./stands.ts";
import { HIGH, Place, pictureOf, upgradeWord, wideOf } from "./place.tsx";
import { night, roadStyle } from "./skin/look.ts";
import { grows } from "../skin/grows.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";

/** The bed as the page offers it: what it does, or why it cannot be had now. `slept`: it was, and its board is gone. */
export type Bed = { readonly key: ActionKey | null; readonly slept: boolean; readonly does: string; readonly gold: number; readonly heals: number };
/** Of a cove, with the Anchor Chain. */
const SLEPT = "You have slept";
/** Whether the bed of the cove the run stands in was slept in. */
export const sleptAt = ({ road: { given }, run }: MothObs): boolean => given?.answer === "bed" && given.act === run.act && given.stop === run.map?.at;
export function bedShown(legal: readonly { readonly key: ActionKey; readonly action: Action }[], run: Parameters<typeof bedOf>[0], rest: number, /** Tonight, in this cove. */ paid: boolean): Bed {
  const key = legal.find((l) => l.action.t === "mech" && l.action.payload === "bed")?.key ?? null;
  // What cannot be paid for shows its whole price: "0 buttons, +0" was read as a bed for nothing.
  const { hp, gold } = bedOf(run, rest), whole = hp > 0 ? { hp, gold } : bedOf({ gold: Infinity }, rest), why = key !== null ? null : paid ? SLEPT : rest === 0 ? UNHURT : !legal.some((l) => l.action.t === "offDuty" && l.action.what === "rest") ? NO_REST : hp === 0 ? "You have too few buttons" : SLEPT;
  return { key, slept: why === SLEPT, gold: whole.gold, heals: whole.hp, does: why ?? `Pay ${buttons(gold)} and heal ${hp}. You still rest or practise after it` };
}

/** How far the dark comes up over the foot of its picture: in the last act the light on the water shows through it. */
export const coveShade = (act: number): string => (act === 3 ? `linear-gradient(0deg, ${night(0.7)}, transparent 24%)` : `linear-gradient(0deg, ${night(0.85)}, transparent 42%)`);
export const useCove = (act: number): Stands => useStands(`cove-${act}`, () => pictureOf("cove", act), { painted: coveShade(act), open: `linear-gradient(0deg, ${night(0.6)}, transparent 26%)` });
/** The hole in the last act's cliff (skin/pictures/coves.ts), and the height its bed and its bench are at. */
const HOLE = { left: 545, middle: 830, right: 1096, y: 446 };

type At = { readonly left: number; readonly width: number; readonly top: number };
/** Where the bed, the rest and the bench are asked for. Each stands under its part of the picture; in a narrow window they draw together, clear of Pip's boat. The things in the hole are too near one another for that, so there the bed and the bench are asked for on the cliff, either side of it, where it is wide enough. */
function places(box: DesignBox, act: number): readonly [bed: At, rest: At, study: At] {
  const page = wideOf(box), k = page / 1728, beside = Math.min(420, page - HOLE.right - 48);
  if (act === 3 && beside >= 270) return [{ left: HOLE.left - 24 - beside, width: beside, top: HOLE.y }, { left: HOLE.middle - 210, width: 420, top: 716 }, { left: HOLE.right + 24, width: beside, top: HOLE.y }];
  const wide = Math.min(420, 444 * k - 16), clear = Math.max(0, (boatOn(box) * HIGH) / box.size.h - (436 * k - wide / 2));
  const at = (x: number): At => ({ left: x * k + clear - wide / 2, width: wide, top: 716 });
  return [at(436), at(880), at(1324)];
}

export function Cove(props: { readonly box: DesignBox; readonly act: number; readonly rest: ActionKey | null; readonly study: ActionKey | null; readonly bed: Bed; readonly hp: number; readonly most: number; readonly heals: number; readonly upgrades: number; readonly company: readonly Friend[] }) {
  const [bed, rest, study] = places(props.box, props.act), ground = useCove(props.act);
  return (
    <Place box={props.box} region="cove" {...ground} {...(ground.open ? { under: <Company box={props.box} act={props.act} who={props.company} /> } : {})}>
      <style>{grows(roadStyle)}</style>
      {!props.bed.slept && <ForSale at={bed} bed={props.bed} />}
      <Do n={4} at={rest} actionKey={props.rest} control="rest" name="Rest" does={restSaid(props)} sums={[["health", `+${props.heals}`]]} />
      <Do n={5} at={study} actionKey={props.study} control="study" name="Practise" does={upgradeWord(props.upgrades, "Upgrade")} sums={[["better", `${props.upgrades}`]]} />
    </Place>
  );
}

/**
 * The bed is bought, as things are on the trading boat, and is no third choice beside the two: a small board with a price
 * hangs from its boat (nailed up beside it, in the last act), and is gone once it was slept in. As a third board of
 * their size, "10 buttons, +23" beside "Rest, +23", it was read as the same for more (a stranger, 2026-12-23).
 */
function ForSale({ at, bed }: { readonly at: At; readonly bed: Bed }) {
  const w = Math.min(272, at.width), cliff = at.top === HOLE.y, tip = useTip({ title: BED, line: `${bed.does}.` });
  return (
    <ActionButton actionKey={bed.key} control="bed" tip={tip} className="road-bed planked" short={bed.key === null ? bed.does : null} label={`${BED}. ${bed.does}`} moveOn="bed" style={{ position: "absolute", left: at.left + at.width - (cliff ? w : (at.width + w) / 2), top: at.top + 8, width: w }}>
      <Plank n={3} off={bed.key === null} loose k={0.8} from={[0.5, 0]} />
      {BED}
      <span className="tokens"><Money n={bed.gold} size={27} /><Sums of={[["health", `+${bed.heals}`]]} size={27} /></span>
      {!cliff && [0.12, 0.88].map((x) => <i key={x} aria-hidden="true" className="road-ropes" style={{ left: `${100 * x}%` }} />)}
    </ActionButton>
  );
}
export const BED = "A warm bed";

/** In the last act a board may be nailed to the cliff itself; every other stands in the water. */
function Do(props: { readonly n: number; readonly at: At; readonly actionKey: ActionKey | null; readonly control: string; readonly name: string; readonly does: string; readonly sums: readonly Sum[] }) {
  const tip = useTip({ title: props.name, line: `${props.does}.` }), cliff = props.at.top === HOLE.y;
  return (
    <>
    {!cliff && <Posts w={props.at.width} h={HIGH - props.at.top + 40} style={{ left: props.at.left, top: props.at.top - 16 }} />}
    <ActionButton actionKey={props.actionKey} control={props.control} tip={tip} className="road-answer planked" short={props.actionKey === null ? props.does : null} label={`${props.name}. ${props.does}`} moveOn={props.control} style={{ position: "absolute", ...props.at, textAlign: "center", padding: "24px 24px 26px" }}>
      <Plank n={props.n} off={props.actionKey === null} loose={cliff} from={[0.5, 0]} />
      <strong className="display" style={{ display: "block", fontSize: asText(34), fontWeight: 600 }}>{props.name}</strong>
      <span className="tokens" style={{ justifyContent: "center", gap: 22, fontSize: asText(26), marginTop: 8 }}><Sums of={props.sums} size={30} /></span>
    </ActionButton>
    </>
  );
}
