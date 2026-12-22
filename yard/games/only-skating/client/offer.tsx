// The dark gods' offer between fights (LN262, LN317, LN321, LN324; mechanic synthesis 2.7; T4 r4 unit client,
// 2026-12-20; made more sinister by T7 r5's unit pages, 2026-12-20, LN577 and packet-vigil.md section 7): wherever the
// observation lists it (shape.tsx `offerOf`: Act 1's stash beside the first three parts, each Rest, the pump room),
// each blessing shown is held out of the dark (the look's gift, `relic/gift`, many long hands round it, DON'T scrawled
// on it), under its own god's mark and name, with its name, what it gives and its price as a picture, her board with
// one crack more in that god's sign: no word at rest names a price, which its tooltip says. The whole of it is the
// control that takes it. Walk on stands apart from them, plainly a way past (LN597); another act of theirs (the
// session arm's handing back at a Rest) is a control by the hub's own name; the gods' line for the act is said over
// them in their violet and their lower case, and is never a control. She may take either blessing, both or neither
// (LN317), two an act and eight a run (LN612).
//
// The blessings stand in the arm's own order of them (types.ts `BLESSINGS_OF`), never the menu's: the menu lists first
// what the module's own weighing would take, so a person is shown the offer, not its answer.

import type { CSSProperties } from "react";
import type { HubView } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { gods, story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { blessingsOf } from "../mechanics/debt/blessings.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { Arm, BlessingId } from "../mechanics/types.ts";
import { BLESSINGS_OF } from "../mechanics/types.ts";
import { DebtBoard } from "./bar.tsx";
import type { Answer, Gods, Kind, OfferProps } from "./shape.tsx";
import { ART, TERM, VALUE, godGlyph, readHub } from "./shape.tsx";
import { scrawl } from "./standins.tsx";

/** The gods' own ink (packet 1: ultraviolet is theirs alone), from the look's skin where it gives one: marks and edges. */
export const GODS_INK = "var(--game-gods, var(--focus))";
/** Their words' ink: the look's violet for words, where it gives one that reads on the page; else the page's own. */
export const GODS_SAY_INK = "var(--game-gods-say, currentColor)";

/** Each god's name as the story gives it (story 3.2; LN624). */
export const godName = (k: Kind): string => gods[k].name;

/** What a debt means while she owes it, in the arm's words (synthesis 3): when its Bailiff comes, and what lets it go. */
export function debtMeans(arm: Arm): string {
  // T7 r5 p1 (first-timer 1): a fight won with a debt unpaid took 4 most health, and no word on the page said so but the
  // screen reader's (the debt's `debt.cut` rule, mechanics/debt/run.ts). The cut is said wherever the debt is explained.
  return arm === "session"
    ? `Its god's Bailiff walks into every fight until it is paid, and its blessing sleeps until then. ${CUT_WORDS} Land the feat its god asks while he stands to let it go.`
    : "Its god's Bailiff judges a line of yours before your next fight. Any feat you land lets a debt go.";
}

/** What a fight won with a debt unpaid costs her (session arm; the debt's `debt.cut`, its figure the pack's). */
export const CUT_WORDS = `Every fight you win while it is unpaid takes ${debtTuning(game).cut.maxHp} of your most health.`;

/** What the gods say as they offer, in an act (the bible's `gods/offer/act-<n>`), or null where the bible has no line. */
export function godsLine(act: number): string | null {
  return story.strings?.find((x) => x.path === `gods/offer/act-${act}`)?.text ?? null;
}

/**
 * What the gods say to the step just taken on their offer: a blessing taken is answered by its own god (the bible's
 * `gods/taken/<kind>`, since T2 r4; ask T2-gods-answer), the offer walked past by the act's (`gods/refused/act-<n>`);
 * null where the bible has no line.
 */
export function godsAnswer(act: number, answer: Answer): string | null {
  const path = answer.t === "taken" ? `gods/taken/${answer.god}` : `gods/refused/act-${act}`;
  return story.strings?.find((x) => x.path === path)?.text ?? null;
}

/** A blessing's god and words in an arm (debt/blessings.ts), or null where the arm's data has none. */
export function blessingOf(arm: Arm, id: BlessingId): { readonly god: Kind; readonly name: string; readonly says: string } | null {
  try {
    return blessingsOf(arm).find((b) => b.id === id) ?? null;
  } catch {
    return null;
  }
}

/** Where a blessing stands in the arm's own order (types.ts `BLESSINGS_OF`). */
const orderOf = (arm: Arm, id: BlessingId): number => (BLESSINGS_OF[arm] as readonly string[]).indexOf(id);

/** The offer's blessings, each by its take key, in the arm's order of them; Walk on's key where it is listed; and their other acts. */
export function offerParts(offer: readonly HubView[], arm: Arm): { readonly blessings: readonly { readonly id: BlessingId; readonly view: HubView }[]; readonly walk: ActionKey | null; readonly other: readonly HubView[] } {
  const blessings = offer.flatMap((h) => {
    const r = readHub(h.key as string);
    return r?.t === "take" ? [{ id: r.id, view: h }] : [];
  });
  const walk = offer.find((h) => readHub(h.key as string)?.t === "walk")?.key ?? null;
  const other = offer.filter((h) => readHub(h.key as string)?.t === "other");
  return { blessings: [...blessings].sort((a, b) => orderOf(arm, a.id) - orderOf(arm, b.id)), walk: walk as ActionKey | null, other };
}

/** The offer laid in a row when its place is at least this wide (a band under a reward), else in a column (a page's side). */
const ROW_FROM = 600;
const WALK_W = 132;

/**
 * The gods' offer in its place on a page: the gods' line (`say`, from `godsLine`) over the blessings, each its own
 * control, Walk on apart. Nothing is drawn for an offer with no act legal in it.
 */
export function Offer(props: OfferProps & { readonly say?: string | null; readonly walkApart?: boolean }) {
  const arm = props.gods.arm;
  const parts = offerParts(props.offer, arm);
  const { blessings, other } = parts;
  // A phone's column draws Walk on apart, at its foot, where it is always in sight (`walkApart`; phone/pages.tsx).
  const walk = props.walkApart === true ? null : parts.walk;
  if (blessings.length === 0 && walk === null && other.length === 0) return null;
  const r = props.rect;
  const row = r.w >= ROW_FROM;
  const box: CSSProperties = { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, display: "flex", flexDirection: "column", gap: 10, justifyContent: row ? "flex-end" : "flex-start" };
  return (
    <div data-region="offer" style={box}>
      {props.say !== undefined && props.say !== null && <GodsSay line={props.say} />}
      <div style={{ display: "flex", flexDirection: row ? "row" : "column", gap: 12, alignItems: "stretch", minHeight: 0 }}>
        {blessings.map((g) => (
          <BlessingTile key={g.id} id={g.id} view={g.view} gods={props.gods} row={row} />
        ))}
        {other.map((h) => (
          <OtherAct key={h.key as string} view={h} row={row} />
        ))}
        {walk !== null && <WalkOn k={walk} row={row} />}
      </div>
    </div>
  );
}

/** Who says the offer: the story's name for the dark gods, with its capital. */
const GODS_NAME = ((n: string) => `${n.charAt(0).toUpperCase()}${n.slice(1)}`)(story.cast.find((c) => c.id === "sellers")?.name ?? "the dark gods");

/**
 * The gods' line, said from the dark: story words in their violet under who says them, in their lower case (the bible's
 * `gods/` strings), never a control. T7 r2 (first-timer 4): the line had no speaker, so the first offer came from no one
 * on the screen.
 */
function GodsSay(props: { readonly line: string }) {
  return (
    <p data-words="story" data-gods-say="" style={{ margin: 0, padding: "4px 10px", borderLeft: `var(--stroke) solid ${GODS_INK}`, fontSize: "var(--fs-md)", lineHeight: 1.35 }}>
      <span className="display" style={{ marginRight: 8 }}>
        {GODS_NAME}
      </span>
      {/* In the gods' violet where the look gives an ink for their words that reads on the page (packet 7), else the page's. */}
      <span style={{ fontStyle: "italic", color: GODS_SAY_INK }}>{props.line}</span>
    </p>
  );
}

/** The gods' answer alone in the offer's band once it is closed: a gift taken, or the offer walked past. */
export function GodsAnswer(props: { readonly rect: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly line: string }) {
  const r = props.rect;
  return (
    <div data-region="offer" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, display: "flex", flexDirection: "column", justifyContent: "flex-start" }}>
      <GodsSay line={props.line} />
    </div>
  );
}

/** The gift as the look draws it, held out in long hands from the dark (packet 7; the art run's `relic.gift`). */
export const GIFT_ART = ART.part("gift");

/** The side of a blessing's picture in a row, and in a column (a narrow place: a phone's page). */
const GIFT_PX = { row: 104, col: 64 } as const;

/**
 * One blessing shown: the control that takes it. At rest it is the gift held out of the dark, its god's mark and name,
 * its name, what it gives as the pack words it, and its price as a picture, her board with one crack more cut in its
 * god's sign (packet 7: no word on the page names a price). Its tooltip says its god, its price and what a debt means
 * in this arm, once.
 */
function BlessingTile(props: { readonly id: BlessingId; readonly view: HubView; readonly gods: Gods; readonly row: boolean }) {
  const h = props.view;
  const def = blessingOf(props.gods.arm, props.id);
  const gives = h.gives ?? def?.says ?? "";
  const already = props.gods.owed.length;
  const god = def === null ? null : godName(def.god);
  const owing = already === 0 ? "You owe a debt for it." : `You owe a debt for it, and ${already} already.`;
  // Its god's page on a held explanation's way to the wiki (LN496; T7 r5 p1, looker-screen 6: a held gift had none).
  const tip = useTip({ title: `Take ${h.name}`, line: [god === null ? null : `A blessing of ${god}.`, gives, owing, debtMeans(props.gods.arm)].filter((x) => x !== null && x !== "").join(" ") }, def === null ? {} : { page: `t:${TERM.god[def.god]}` });
  const px = props.row ? GIFT_PX.row : GIFT_PX.col;
  const cracked = [...props.gods.owed.map((d) => d.god), ...(def === null ? [] : [def.god])];
  return (
    <ActionButton
      actionKey={h.key as string}
      tip={tip}
      control={`blessing-${props.id}`}
      attrs={{ "data-blessing": props.id, ...(def === null ? {} : { "data-god": def.god }) }}
      style={{ flex: props.row ? "1 1 0" : "0 0 auto", minWidth: 0, minHeight: 0, display: "flex", flexDirection: "row", alignItems: "center", gap: 12, padding: "8px 12px 8px 8px", textTransform: "none", whiteSpace: "normal", textAlign: "left", background: "var(--game-gods-ground, var(--ink))", color: "var(--game-bone, var(--paper))", border: `var(--stroke) solid ${GODS_INK}` }}
    >
      <Held px={px} />
      <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0, alignItems: "flex-start" }}>
        {def !== null && (
          <span className="row" style={{ gap: 6, alignItems: "center", flexWrap: "nowrap", color: GODS_SAY_INK }}>
            <Glyph name={godGlyph(def.god)} size={20} />
            <span className="display" data-god-name="" style={{ fontSize: "var(--fs-md)" }}>
              {god}
            </span>
          </span>
        )}{" "}
        <span className="display" style={{ fontSize: "var(--fs-lg)", lineHeight: 1.1 }}>
          {h.name}
        </span>{" "}
        <span data-words="rules" style={{ fontSize: "var(--fs-sm)", lineHeight: 1.3 }}>
          <RulesText text={gives} size={14} tips={true} />
        </span>
        {/* Its price as a picture: her board as taking it leaves it, one crack more in its god's sign, which the engine's
            step holds the page to (B5.29-page-says). "+1 debt" said a price in words (packet 7, LN577). */}
        <span {...saysAttrs({ what: "gains", of: VALUE.debts, n: 1, on: [h.key as string] })} role="img" aria-label={god === null ? h.price : `One more debt, to ${god}`} data-price="" style={{ display: "inline-flex", alignItems: "center", marginTop: 2 }}>
          <DebtBoard gods={cracked} w={52} />
        </span>
      </span>
    </ActionButton>
  );
}

/** The gift held out in long hands from the dark: the look's picture, DON'T scrawled across it. A picture, never a control. */
function Held(props: { readonly px: number }) {
  return (
    <span aria-hidden="true" data-gift="" style={{ position: "relative", flex: "none", width: props.px, height: props.px, borderRadius: 6, overflow: "hidden" }}>
      <Art artKey={GIFT_ART} w={props.px} h={props.px} fit="cover" />
      <img alt="" draggable={false} src={svgUrl(scrawl("DON'T", props.px, props.px))} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />
    </span>
  );
}

/** Another act of the gods' (the session arm's handing back a sleeping blessing with its debt at a Rest): its name and price as the hub says them. */
function OtherAct(props: { readonly view: HubView; readonly row: boolean }) {
  const h = props.view;
  const tip = useTip({ title: h.name, line: [h.gives ?? null, h.price].filter((x) => x !== null && x !== "").join(" ") });
  return (
    <ActionButton actionKey={h.key as string} tip={tip} style={{ flex: "none", alignSelf: props.row ? "center" : "stretch", minHeight: 44, textTransform: "none", border: `var(--stroke) solid ${GODS_INK}` }}>
      {h.name}
    </ActionButton>
  );
}

/** Walk on: the way past the offer, apart from the gifts, plainly a way on and no gift. */
export function WalkOn(props: { readonly k: ActionKey; readonly row: boolean }) {
  // T7 r5 p1 (first-timer 9): it said nothing of what else stood on the page, and the stash's Leave stood beside it.
  const tip = useTip({ title: "Walk on", line: "Turn their blessings down. You owe nothing for it, and the rest of this page stays." });
  return (
    <ActionButton actionKey={props.k} tip={tip} control="walk-on" moveOn="walk" style={{ flex: "none", alignSelf: props.row ? "center" : "stretch", marginLeft: props.row ? 12 : 0, marginTop: props.row ? 0 : 6, minWidth: props.row ? WALK_W : 0, textTransform: "none" }}>
      Walk on
    </ActionButton>
  );
}
