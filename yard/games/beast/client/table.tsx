// What the fight page and the stage read off the model (the T7 fight unit; round 10 on the cage, 2026-12-15): the
// figures by id (`hero`, `e<uid>`, `fallen:<n>`), where each stands in the design box, the open cage and its plate, a
// thing's intent as chips, the hand as the replay folds it, and a card's face with its Loud number.
// One layout for the stage, the page, the cage's parts and the facts (shape.tsx `Layout`), so a line always stands where
// its figure's place is. Section numbers are docs/yard/beast/mechanic/synthesis.md's; "the packet" is
// docs/yard/beast/style/packet-gloss.md.
//
// Where things stand (synthesis 2.4; decisions 6 and 7 of the architect, run/results/T7/r10/p0/architect.md). Each thing
// of the fight has a home on the room's side of the stage, the same all fight. A loose thing stands at its home. A thing
// that reaches its nerve is laid inside the one open cage, which stands on the floor between him and the room, and the
// stage walks it there (a re-laid figure moves; packages/shell/src/stage/director.ts). A shut thing stands at its home
// again, down in its own cell for the rest of the fight (the shell's `kind: "down"`), read from
// `observation.screen.caged` so a save shows the cells (LN40). Each thing's line (its nerve, its push, its marks) stays
// under its home all fight, so a player finds a thing's numbers in one place whatever it does; the cage's own plate
// (bars over push) stands under the cage.

import type { CSSProperties } from "react";
import type { CardFaceView, CardUid, EncounterView, EnemyDef, EnemyView, Game, IntentView, Observation, Op, PartView, Statuses, View } from "../../../packages/core/src/index.ts";
import { GREY_MAN, HIS_SIGN, WIPE_IT_CLEAN, unlit } from "./all-along.ts";
import { doorNow, nameOver } from "./quiet.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { CardFace, DesignBox, FigureId, Intent, IntentChip, PlateModel, Point, Rect, StageFigure, StageScene, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import type { HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import { layHand } from "../../../packages/shell/src/ui/hand/lay.ts";

import { GATES, RISEN } from "../content/act3/index.ts";
import { LAST_TURN } from "../content/act3/script.ts";
import { ownStage } from "../../../packages/shell/src/cinema/available.ts";
import { actThreeThingId } from "../content/act3/things.ts";
import { game } from "../content/index.ts";
import { BAG, CORNERED, COUNTED } from "../content/keys.ts";
import { cageOps, thingDataOf } from "../mechanics/cage/data.ts";
import { fieldCosts, fieldDraws, fieldGives } from "../mechanics/cage/field-words.ts";
import { keyOf, staysIn } from "../mechanics/cage/foes/index.ts";
import { LEARNS } from "../mechanics/cage/foes/copy.ts";
import { FETCH } from "../mechanics/cage/foes/corgi.ts";
import { SWELL } from "../mechanics/cage/foes/rats.ts";
import { allOut, COPIES, EVEN } from "../mechanics/cage/foes/scp_914.ts";
import { HARDER } from "../mechanics/cage/foes/director.ts";
import { GROWS as GROWS_BACK } from "../mechanics/cage/foes/scp_682.ts";
import { EACH_LOUD, breathIn } from "../mechanics/cage/foes/scp_939.ts";
import { BEHIND, FAR } from "../mechanics/cage/foes/scp_1471.ts";
import { SCP_1471, blowOn, stepsOf, stoodAt } from "./from-far.ts";
import { neared, watches } from "./its-eye.ts";
import { aheadLine, lostTip, orderLine } from "../mechanics/cage/moves.ts";
import { LEAST_BACK } from "../mechanics/cage/ops/picks.ts";
import { cardPrinted, firstSentence, holdsNoise, loudSaid, nameList, numberWord, risesOf, savesUp, shownFace } from "../mechanics/cage/words.ts";
import { madeCard, madeFace } from "../mechanics/cage/made.ts";
import { DARE } from "../mechanics/types.ts";
import type { AmountNow } from "../mechanics/cage/now.ts";
import { SCENE_ART, figureAir, figureFeet, figureReach, figureRight, figureScale, look } from "./art.tsx";
import { BOSSES_LATER, gameAt, isRisen } from "./acts.ts";
import { asWho } from "./who.ts";
import type { OfCard } from "./card-now.ts";
import { aboutThis, cageOf, defOf, encounterOf, heldBy, madeHere, wordsNow } from "./card-now.ts";
import { cardPicture } from "./pictured.tsx";
import { besideWide, signsLaid, sleeps } from "./one-hand.tsx";
import type { Feet, RoomNow } from "./one-hand.tsx";
import { SIDE_DOOR_HALF, atSideDoor, doorNeeds, sideDoor } from "./side-door.ts";
import { BURNING, IN_THE_FURNACE, PIZZA_BOX, SIDE_DOOR } from "./skin/names.ts";
import { type Fire457, eaten, firesFor } from "./skin/fire-now.ts";
import { bodyKind, isPenned } from "./skin/foe-bodies.ts";
import { DOORMAN_READY, eyesShut, halvedWeight, inWall, keysOn, memoryOn, readyFor, shutAs, stanced, teethOn } from "./skin/foe-acts.ts";
import { SEAT_LOW, isSeated } from "./seat.ts";
import { AT_ROOF, CAST_LIES } from "./skin/reach.ts";
import type { Stance } from "./skin/foe-acts.ts";
import { lastDoor, wonAct } from "./last-door.ts";
import type { LastDoor } from "./last-door.ts";
import type { InDeck } from "./in-deck.ts";
import { ruthIsThere, ruthStand } from "./ruth-there.ts";
import { AT_LAPTOP, ENTER_KEY, closing, cutOf, enterStands, scriptNow } from "./script-shots.ts";
import type { Cut } from "./script-shots.ts";
import type { CagedScene } from "./skin/theatre.tsx";
import type { Dress } from "./dress.tsx";
import type { Arrival, BeastObs, CageThing, CageTold, CageTurn, CageView, CardPick, Fallen, FoeSign, GlyphName, Layout, LayoutOf, LostBy, Model, SceneOf, ThingAfter, ThingStand, PlayPreview } from "./shape.tsx";
import { ART, HERO, RUTH_FIGURE, SCENE_FIGURE, dueOf, handUp, lostBy, thingFigure } from "./shape.tsx";
import { fallenColumn, fallenFigures, fallenLaid } from "./fallen.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { opensShot } from "./last-opens.ts";
import { CAGE_BODY, HAND_ON, HUDDLE, LOCKS_OVER, atFurnace, backFirst, behindThem, cageLeast, cagedLines, halfIn, barsRound, cellReach, closesUp, gapStand, inRanks, lastRoom, rowRoom, sharesOf, standsBehind } from "./shares.ts";
import type { PhoneFightLayout } from "./phone/fight.tsx";
import { INTENT_H as PHONE_INTENT_H, GAP as PHONE_GAP, heldFace, phoneFightLayout } from "./phone/fight.tsx";
import { BAR_H as PHONE_BAR, wrap } from "./phone/rect.tsx";
import { cageBow, chainedNow, comesUp, huge, lockHangs } from "./chained.tsx";
import { fromHim } from "./skin/lock-throw.ts";
import { UNDER_RAIL } from "./hang.ts";
import { HEAD, corners, handSides } from "./corners.ts";
import { PLATE_FOOT } from "./enamel.tsx";
import { TAG_ABOVE } from "./skin.tsx";

export { HERO };
/** A thing's figure id: the template's name for `thingFigure`, kept for the files that read it (beats, facts, views). */
export const enemyId = thingFigure;

// ---- what the page reads ----------------------------------------------------------------------------------------------

/** The page's observation: the one presented (a step's first, until a cut). */
export const pageObs = (m: Pick<Model, "obs" | "shown">): BeastObs | null => m.shown ?? m.obs;

/** How SCP-914 stands for the move it makes next: its dial at that setting (skin/big/scp_914.ts), by the moves' names (content/act2/things.ts). */
const DIAL: Readonly<Record<string, Stance>> = { [EVEN]: "ajar", [COPIES]: "gapes", Fine: "fine", "Very Fine": "veryFine", Rough: "rough", Coarse: "coarse" };
/** The setting SCP-914 stands on, null with its move lost; undefined for any other thing. */
export const dialOf = (e: Pick<EnemyView, "enemy" | "intent">): string | null | undefined => {
  if (keyOf(e.enemy) !== "scp_914") return undefined;
  const name = e.intent?.name ?? "";
  return DIAL[name] === undefined ? null : name === COPIES ? EVEN : name;
};

export { cageOf, encounterOf, madeHere } from "./card-now.ts";

/** The game a run plays: the pack under the run's named tuning (Hard's own numbers, where a tuning changes them; acts.ts `gameAt`). */
export const playedGame = (o: Pick<Observation, "run">): Game => gameAt(o);

/** The fight's turn the page draws: the presented observation's, else the newest's (a step's first observation is a moment of the replay). */
export const turnShown = (m: Pick<Model, "obs" | "shown">): CageTurn | null => m.shown?.turn ?? m.obs?.turn ?? null;

/** What the card comes to, once a boss's name has gone dark over the door while it is told (name-sign.tsx); null before that, and where the step ends the turn. */
const pastTheName = (m: Pick<Model, "obs" | "shown" | "told">): BeastObs | null => (m.told?.air?.off === true && encounterOf(m.obs)?.turn === encounterOf(pageObs(m))?.turn ? m.obs : null);

/** The turn whose ends stand on END TURN: what they cost goes with the last letter of a boss's name, as the blow over his head does (as asked, 2026-12-28). */
export const turnToEnd = (m: Pick<Model, "obs" | "shown" | "told">): CageTurn | null => pastTheName(m)?.turn ?? turnShown(m);

/**
 * Whether the end he pressed has been paid for: its first blow has landed on him, and the number that said so goes with it
 * (as asked, 2026-12-24). Regression (filmed that day): "-5 HEALTH" stood on under END TURN for half a second after it had
 * come off him, through the walk home and into his next hand. A blow that answers a card of his ends no turn.
 */
export const endPaid = (m: Pick<Model, "obs" | "shown" | "told">): boolean =>
  (m.told?.struck?.length ?? 0) > 0 && m.shown !== null && encounterOf(m.shown)?.turn !== encounterOf(m.obs)?.turn;

/** The cards the things on the board took from him, by uid (mechanics/cage/foes `holds`; 2026-12-22). */
export const heldNow = (o: BeastObs | null): readonly number[] => cageOf(o)?.things.flatMap((x) => x.foe?.holds ?? []) ?? [];

/** A thing's line in the cage's view, by uid. */
export const lineOf = (cage: CageTurn["cage"] | null, uid: number): CageThing | null => cage?.things.find((x) => x.uid === uid) ?? null;

/**
 * A thing's line `x` as the replay has told SCP-3199's brood so far (2026-12-24), `then` its line in the newest cage: one
 * that has laid is half of what it was from the moment its egg stands there, and one that has hatched is no egg any more.
 */
export function broodLine(told: CageTold | null | undefined, x: CageThing, then: CageThing | null): CageThing {
  if (x.foe === undefined || then?.foe === undefined) return x;
  const { egg, ...foe } = x.foe;
  const out = told?.hatched?.includes(x.uid) === true ? { ...x, foe } : x;
  return told?.laid?.includes(x.uid) === true ? { ...out, nerve: then.nerve, push: then.push, foe: { ...out.foe!, halved: then.foe.halved ?? 0 } } : out;
}

/** A thing's line as the page shows it now, by uid: the page's own cage's, or the newest's for one that has come in since the step began. */
export function lineNow(m: Pick<Model, "obs" | "shown"> & Partial<Pick<Model, "told">>, uid: number): CageThing | null {
  const then = lineOf(cageOf(m.obs), uid);
  const x = lineOf(turnShown(m)?.cage ?? cageOf(pageObs(m)), uid) ?? then;
  return x === null ? null : broodLine(m.told, x, then);
}

/**
 * The things the presented view holds, in board order: until the replay folds a fight's start in, none. Ruth, who came in
 * for the last fight's script, sits at her laptop until the page turns: she goes only as the fight itself ends. Regression
 * (seen on film, 2026-12-23): she and her desk faded out of the still room before the ending.
 */
export function standing(m: Pick<Model, "obs" | "shown" | "view">): readonly EnemyView[] {
  const enc = encounterOf(pageObs(m));
  const v = m.view?.encounter ?? null;
  if (enc === null || v === null) return [];
  const woke = wokeNow(m);
  // Those who sleep sit there from the first picture, before the replay has told of anybody (as asked, 2026-12-25).
  const sits = v.turn === 0 ? (cageOf(pageObs(m))?.oneHand?.asleep ?? []) : [];
  return [...enc.enemies.filter((e) => v.enemies.some((x) => x.uid === e.uid) || sits.includes(e.uid as unknown as number) || (e.enemy as string) === BOSSES_LATER.enemies.terminal).map((e) => woke.get(e.uid as unknown as number) ?? e), ...cameIn(m)];
}

/**
 * How the Grey Man has the lamps of the block (his-lights.tsx; 2026-12-23): `lays`, his first blow is on; `sunk`, Wipe It Clean
 * is what he does next and he is loose to do it, all of that turn; `out`, it is on. `snaps`, `blinks`: they blink for SCP-173, which
 * moves only in the dark, to him and back, or into the cage (2026-12-25). Null: they are as they were.
 */
export type HisLamps = "lays" | "sunk" | "out" | "snaps" | "blinks";
export function hisLamps(m: Pick<Model, "obs" | "shown" | "view" | "told">): HisLamps | null {
  if (m.told?.wipes === true) return "out";
  if (m.told?.lays === true) return "lays";
  if (m.told?.snaps === true) return "snaps";
  if (m.told?.ran?.some((uid) => lineNow(m, uid)?.foe?.lets !== undefined) === true) return "blinks";
  const him = standing(m).find((e) => (e.enemy as string) === GREY_MAN);
  if (him === undefined || him.intentHidden === true || him.intent?.name !== WIPE_IT_CLEAN || him.intent.hesitate) return null;
  const uid = him.uid as unknown as number;
  return m.told?.struck?.includes(thingFigure(uid)) === true || standOf(m, uid) !== "loose" ? null : "sunk";
}
/**
 * How high whoever strikes and the Grey Man's dark lie over the cage (1), what stands in it (2) and what hangs on it (up
 * to 3). His dark always lies over whoever strikes. In his first blow, which is over in a moment, it takes the tags with
 * it; where it stays for a turn they are lit, for he reads them (as asked, 2026-12-23), and nobody is seen to pass them.
 */
export const overCage = (lamps: HisLamps | null): { readonly striker: number; readonly dark: number } => {
  const stays = lamps === "sunk" || lamps === "out";
  return { striker: stays ? 1 : 4, dark: lamps === "lays" || lamps === "snaps" || lamps === "blinks" ? 4 : 1 };
};
/** What has a thing's sign go with it as it steps out to hit him (page.ts `stepsWith`). Not in the Grey Man's Wipe It Clean: it lands in the dark, and nobody sees him come or go, only his hand (as asked, 2026-12-23 and 24). */
export const signGoes = (m: Pick<Model, "obs" | "shown" | "view" | "told">, figure: FigureId): Readonly<Record<string, string>> => (hisLamps(m) === "out" ? {} : { [ATTR.stepsWith]: figure });
/** How much nearer he stands while they are down for it, in his heights: his place on the page, his plate and what is said over him stay. */
export const hisStep = (m: Pick<Model, "obs" | "shown" | "view" | "told">): number => (["sunk", "out"].includes(hisLamps(m) ?? "") ? 0.3 : 0);

/**
 * The sleepers of a one-hand room (mechanics/cage/one-hand.ts) that the card being played has woken so far, by uid, each as
 * the step leaves it. They wake on the beat its Fright lands on them and not as the step ends: that is the moment worth
 * seeing (asked for 2026-12-22). Its noise lands on sleepers too and wakes none, so who wakes is the newest observation's to say.
 */
function wokeNow(m: Pick<Model, "obs" | "shown" | "view">): ReadonlyMap<number, EnemyView> {
  const page = pageObs(m);
  const [enc, now] = [encounterOf(page), encounterOf(m.obs)];
  const asleep = cageOf(page)?.oneHand?.asleep ?? [];
  if (enc === null || now === null || now === enc || now.case.id !== enc.case.id || asleep.length === 0) return new Map();
  const still = cageOf(m.obs)?.oneHand?.asleep ?? [];
  return new Map(
    enc.enemies.flatMap((e) => {
      const uid = e.uid as unknown as number;
      const left = m.view?.encounter?.enemies.find((x) => x.uid === e.uid)?.hp ?? e.hp;
      const then = now.enemies.find((x) => x.uid === e.uid);
      return asleep.includes(uid) && !still.includes(uid) && left < e.hp && then !== undefined ? [[uid, then] as const] : [];
    }),
  );
}

/** The one-hand room as the replay has it: the page's own, and those the card has woken so far as the step leaves them. */
export function roomNow(m: Pick<Model, "obs" | "shown" | "view">): RoomNow | undefined {
  const room = cageOf(pageObs(m))?.oneHand;
  const woke = [...wokeNow(m).keys()];
  if (room === undefined || woke.length === 0) return room;
  const now = cageOf(m.obs)!;
  const is = (uids: readonly number[] | undefined): number[] => woke.filter((uid) => uids?.includes(uid) === true);
  return { ...room, asleep: room.asleep.filter((uid) => !woke.includes(uid)), behind: [...room.behind, ...is(now.oneHand?.behind)], going: is(now.things.filter((x) => x.inCage).map((x) => x.uid)) };
}

/**
 * The things the step being replayed has brought in so far, as the newest observation gives them: the page's own, the
 * step's first, has none of them until the step is over. Regression (the browser's rest check, 2026-12-22): each thing
 * that came in as the room was cleared was drawn only once the whole turn had played, so nothing was seen through its
 * beat and then it stood there, its next move and its nerve a moment after it.
 */
export function cameIn(m: Pick<Model, "obs" | "shown" | "view">): readonly EnemyView[] {
  const enc = encounterOf(pageObs(m));
  const now = encounterOf(m.obs);
  const v = m.view?.encounter ?? null;
  if (enc === null || now === null || v === null || now === enc || now.case.id !== enc.case.id) return [];
  return now.enemies.filter((e) => v.enemies.some((x) => x.uid === e.uid) && !enc.enemies.some((x) => x.uid === e.uid));
}

/**
 * The things shut in this fight, by uid, in the order shut: the presented view's while it holds the fight (so a cell
 * shuts as its cue folds), else the observation's (LN40: a save shows the cells).
 */
export function cagedOf(m: Pick<Model, "obs" | "shown" | "view">): readonly { readonly uid: number; readonly enemy: string; readonly name: string }[] {
  const enc = encounterOf(pageObs(m));
  if (enc === null) return [];
  const seen = (enc.caged ?? []).map((c) => ({ uid: c.uid as unknown as number, enemy: c.enemy as string, name: c.name }));
  const v = m.view?.encounter ?? null;
  if (v === null || v.caged === undefined) return v === null ? seen : [];
  // The view folds a cell before the observation of the page shows it (a step's first observation): the enemy's view
  // still names it, so a thing shut mid-replay is found by its uid among the page's enemies or cells.
  return v.caged.flatMap((u) => {
    const uid = u as unknown as number;
    const was = seen.find((c) => c.uid === uid) ?? enc.enemies.find((e) => (e.uid as unknown as number) === uid);
    return was === undefined ? [] : [{ uid, enemy: was.enemy as string, name: was.name }];
  });
}

/**
 * How a thing stands now (shape.tsx `ThingStand`): shut in a cell, in the open cage, or loose. In the cage is the page's
 * cage view's, with what the replay has told since the step began over it (`Model.told`: a run-in, a burst), so the stage
 * walks a thing into the cage at its cue, while the page is still busy. Off the cage's view (a replay's moment the view
 * has not reached), a thing on the board is loose.
 */
export function standOf(m: AsHeld & Pick<Model, "told">, uid: number): ThingStand {
  const inCage = inTheCage(m, uid);
  if (uid >= COMING_UID || expectedOf(m).some((x) => x.uid === uid) || onTheirWay(m).some((x) => x.uid === uid)) return "coming";
  if (cagedOf(m).some((c) => c.uid === uid)) return inCage && ((wonByThisStep(m) && !carriedOff(m) && !someRan(m)) || ownWayOut(m)?.out === false || inForGood(m) === "still") ? "cage" : "shut";
  return inCage ? "cage" : "loose";
}

/** Whether a thing holds a prize, as the page shows it or the step has told by now. */
export const holdsPrize = (m: Pick<Model, "obs" | "shown" | "told">, uid: number): boolean => m.told?.prized?.includes(uid) === true || (pageObs(m)?.turn?.cage ?? cageOf(pageObs(m)))?.things.find((x) => x.uid === uid)?.marks.some((x) => x.id === "prize") === true;

/** Whether a thing stands in the open cage as the replay has told it, or stood in it as the door shut. */
function inTheCage(m: Pick<Model, "obs" | "shown" | "view" | "told">, uid: number): boolean {
  const told = m.told ?? null;
  if (told?.ran.includes(uid) === true) return true;
  return told?.burst !== true && told?.out?.includes(uid) !== true && lineOf(cageOf(pageObs(m)), uid)?.inCage === true;
}

/**
 * The Doorman's first form once he is shut in, by its uid, and whether he is `out` of that cell again (mechanics/cage/gate.ts):
 * until he changes, the cell stands where the door shut on him, with him in it; from then on it is open and empty. Null before he is caught.
 * `loose`: his own door shut on him where he stood (rules.ts `shutByItsDoor`), and not the cage's with him in it.
 */
export function ownWayOut(m: Pick<Model, "obs" | "shown" | "view" | "told">): { readonly uid: number; readonly out: boolean; readonly loose: boolean } | null {
  const him = cagedOf(m).find((c) => c.enemy === BOSSES_LATER.enemies.doorman);
  return him === undefined ? null : { uid: him.uid, loose: !inTheCage(m, him.uid), out: m.told?.gate === undefined ? cageOf(pageObs(m))?.gate?.stage !== "one" : m.told.gate !== "open" };
}

/** That cell while he is still in it, as the page draws it where the door shut on him (door.tsx `Slammed`); null in any other fight and at any other time. */
export const hisCell = (m: Pick<Model, "obs" | "shown" | "view" | "told">): "shut" | "open" | null => (ownWayOut(m)?.out !== false ? null : m.told?.gate === "open" ? "open" : "shut");

/**
 * The Doorman's furnace where it stands in the room (furnace.tsx), from when he comes back by it: whose it is while he is out of a cell, and no one's once he is shut in, for its door falls shut with him.
 */
export function furnaceNow(m: Pick<Model, "obs" | "shown" | "view" | "told">): { readonly of: number | null } | null {
  const o = pageObs(m);
  if (o === null || encounterOf(o) === null || m.told?.gate === "open") return null;
  const he = risen(m), is = he === null ? cagedOf(m).find((c) => c.enemy === RISEN.fire)?.enemy : standing(m).find((e) => (e.uid as unknown as number) === he)?.enemy;
  return is !== RISEN.fire ? null : { of: he };
}

/**
 * The seven locks of SCP-2317's chains as the Doorman is shut in with it for good (`inForGood`): they spring open on that
 * cage's rail while it is `still`, and go with his cell once it is `over` (chained.tsx). Null at any other time.
 */
export const sprungNow = (m: Pick<Model, "obs" | "shown" | "view">): "still" | "over" | null => (cagedOf(m).some((c) => c.enemy === RISEN.chains) ? inForGood(m) : null);

/** The Doorman's second form while it stands up in the cell, by its uid: no sign is over it yet. */
export function changing(m: Pick<Model, "obs" | "shown" | "view" | "told">): number | null {
  return m.told?.gate === "changes" ? risen(m) : null;
}

export const stood = (m: Pick<Model, "obs" | "shown" | "view">, enemy: string): number | null => (standing(m).find((e) => (e.enemy as string) === enemy)?.uid as unknown as number | undefined) ?? null;

/** The Doorman's second form on the board, by its uid. */
const risen = (m: Pick<Model, "obs" | "shown" | "view">): number | null => (standing(m).find((e) => isRisen(e.enemy as string))?.uid as unknown as number | undefined) ?? null;

/** The Doorman's second form, which has come by the rules and is not seen till the first gives way to it. */
const unseen = (m: Pick<Model, "obs" | "shown" | "view" | "told">): number | null => (m.told?.gate === "open" ? risen(m) : null);

/**
 * Whether the step being replayed wins the fight: the page still draws the fight, and the newest observation is past it
 * and not the run lost. The door that wins then shuts on what is in the cage where it stands, and the page draws the
 * cage shut round it (fight.tsx), until the page cuts. Regression (T7 r10 p1, the three lookers, 2026-12-15): on the
 * press that shut the room's last thing, it walked out of the cage to its home and the page cut to the reward with no
 * door seen.
 */
export function wonByThisStep(m: Pick<Model, "obs" | "shown">): boolean {
  const now = m.obs?.screen ?? null;
  return encounterOf(pageObs(m)) !== null && now !== null && now.view !== "encounter" && !(now.view === "over" && now.result === "lost");
}

/** Whether the blow that ends the run has landed on him, in the step that is told and on the page it comes to (`Local.lost`). */
export const fell = (m: Pick<Model, "obs" | "view" | "lost">): boolean => m.lost != null && (m.view?.hp ?? m.obs?.run.hp ?? 1) <= 0;

/** The door that wins the fight (last-door.ts), from its slam until the stillness after it is over; null at any other time. */
export const lastShut = (m: Pick<Model, "obs" | "shown" | "view" | "told">): LastDoor | null =>
  wonByThisStep(m) && m.told?.won !== true && cagedOf(m).length > (encounterOf(pageObs(m))?.caged?.length ?? 0) ? lastDoor(pageObs(m)) : null;
/** Whether the door that wins the fight has just shut on SCP-1471, which is only there while he films (filming.tsx; 2026-12-24). */
export const fallsUnfilmed = (m: Pick<Model, "obs" | "shown" | "view" | "told">): boolean => lastShut(m) === "boss" && cagedOf(m).some((c) => c.enemy === SCP_1471);
/** Whether his camera is off, as SCP-1471 falls: the red light and the picture's corners are out, and it is not there. */
export const offFilm = (m: Pick<Model, "obs" | "shown" | "view" | "told">): boolean => m.told?.film === "off" && fallsUnfilmed(m);
/** Whether the door that wins the fight has slammed, until the page turns: there is nothing left to play. */
export const fightWon = (m: Pick<Model, "obs" | "shown" | "view" | "told">): boolean => lastShut(m) !== null || (wonByThisStep(m) && m.told?.won === true);
/** Whether a boss's fight is won and still, so that the cell the last door shut is on its way to its place. */
export const carriedOff = (m: Pick<Model, "obs" | "shown" | "told">): boolean => m.told?.won === true && lastDoor(pageObs(m)) === "boss";

/**
 * The Doorman's second form shut in by the step being told (unlocks.ts `HIS_STILL`): it is `still`, with him in the cage
 * where the door shut on him, until whoever is loose runs or the fight is over; then it is `over`, and
 * his cell is carried off. Null at any other time.
 */
export function inForGood(m: Pick<Model, "obs" | "shown" | "view" | "told">): "still" | "over" | null {
  const enc = encounterOf(pageObs(m)), caged = cagedOf(m);
  if (!caged.some((c) => isRisen(c.enemy) && !(enc?.caged ?? []).some((x) => (x.uid as unknown as number) === c.uid))) return null;
  const there = standing(m).map((e) => e.uid);
  const ran = enc!.enemies.some((e) => !staysIn(e.enemy as string) && !there.includes(e.uid) && !caged.some((c) => c.uid === (e.uid as unknown as number)));
  return ran || m.told?.won === true ? "over" : "still";
}
/** Whether he is in for good and somebody has run since, so that his cell is carried off before the fight is won. */
const someRan = (m: Pick<Model, "obs" | "shown" | "view" | "told">): boolean => inForGood({ ...m, told: null }) === "over";

/**
 * The cells shut this fight, each by the uids of the things in it, in the order shut: the caught (`cagedOf`, in the order
 * shut) cut by how many each cell holds (`BeastObs.cellSizes`); what the replay has shut past the page's observation is one
 * cell, the door the step shuts. Regression (G2 r1 p1, the first-timer, 2026-12-17): a door shut on two moths drew two
 * cells, each moth back at its own home, while the engine made one cell of two, which pays four where two cells of one
 * pay two; the drawing hid the reason to shut two in one door. Regression (G2 r2 p0, the first-timer 1, 2026-12-17): on
 * a fight's first door the page's observation holds no cell yet, and the rest were cut one a cell, so a door on two drew
 * two cells through its beat. Only an observation that says nothing of cells (no `cellSizes`) stands each alone.
 */
export function cellGroups(m: Pick<Model, "obs" | "shown" | "view">): readonly (readonly number[])[] {
  const o = pageObs(m), sizes = o?.cellSizes, now = new Set(cagedOf(m).map((c) => c.uid));
  // As the page's observation has them, then what the replay has shut since: one that a cell lets out in between leaves its
  // cell in its place, however few are still in it (Group Photo, 2026-12-24: the last cell of two was drawn as two).
  const seen = ((o === null ? null : encounterOf(o))?.caged ?? []).map((c) => c.uid as unknown as number), old = new Set(seen);
  const caged = [...seen, ...[...now].filter((uid) => !old.has(uid))];
  const out: number[][] = [];
  let at = 0;
  for (const n of sizes ?? []) {
    if (at >= caged.length) break;
    out.push(caged.slice(at, at + n).filter((uid) => now.has(uid) || sizes === undefined));
    at += n;
  }
  if (at < caged.length) out.push(...(sizes === undefined ? caged.slice(at).map((u) => [u]) : [caged.slice(at)]));
  while (out.at(-1)?.length === 0) out.pop();
  return out;
}

/** The uids the things still to come stand under (`comingOf`): past every thing in the fight, so their homes are the row's last. */
const COMING_UID = 1_000_000;

/**
 * The things that come in once everything here is shut in (core `ifCleared`, rule 180): each stands dark at the far end of
 * the row, at the home it will take. Not at the front gate, where who waits is on the Doorman's plate (`doorsMark`).
 * Regression (a first-time player, 2026-12-22): "The room is cleared: more come in" was the first word of a third moth,
 * after the door had shut on the last two, and the bar over the hand grew from two parts to three.
 */
export function comingOf(m: Pick<Model, "obs" | "shown" | "view">): readonly Coming[] {
  const here = new Set(outOfTheDark(m).values());
  return toCome(m).filter((x) => !here.has(x.uid));
}
type Coming = { readonly uid: number; readonly enemy: string; readonly name: string };

/** Each thing the step has brought in that stood dark in its place until then, by its uid: the uid it stood there under. */
export function outOfTheDark(m: Pick<Model, "obs" | "shown" | "view">): ReadonlyMap<number, number> {
  const left = [...toCome(m)];
  const out = new Map<number, number>();
  for (const e of cameIn(m)) {
    // One who came for a pizza is none of those who stood there.
    if (lineOf(cageOf(m.obs), e.uid as unknown as number)?.letIn === true) continue;
    const i = left.findIndex((x) => x.enemy === (e.enemy as string));
    if (i >= 0) out.set(e.uid as unknown as number, left.splice(i, 1)[0]!.uid);
  }
  return out;
}

/** One still to come, or on its way in by the door it waited at (`into`: the uid it has in the fight). */
export type Comer = Coming & { readonly into: number | null; readonly door: boolean };

/**
 * The things still to come, and who steps in by the side door as the step plays. Whoever comes in as his next turn starts
 * waits at that door (mechanics/cage/words.ts `CageView.coming`); any other waits dark where it will stand.
 */
export function comersOf(m: Pick<Model, "obs" | "shown" | "view">): readonly Comer[] {
  const due = [...(cageOf(pageObs(m))?.coming ?? [])].map((x) => x.enemy as string);
  const into = new Map([...outOfTheDark(m)].map(([now, was]) => [was, now]));
  return toCome(m).flatMap((x) => {
    const i = due.indexOf(x.enemy);
    if (i >= 0) due.splice(i, 1);
    const c: Comer = { ...x, into: into.get(x.uid) ?? null, door: i >= 0 };
    return c.into === null || c.door ? [c] : [];
  });
}

/** Each of them as it will stand there (turn.tsx `comesIn`), its nerve and its push, by the uid it stands in the dark under. */
export function comersStand(comers: readonly Comer[], turn: Pick<CageTurn, "comes"> | null): ReadonlyMap<number, CageThing> {
  const left = [...(turn?.comes ?? [])];
  return new Map(comers.flatMap((c) => ((i) => (i < 0 ? [] : [[c.uid, left.splice(i, 1)[0]!.x] as const]))(left.findIndex((x) => x.enemy === c.enemy))));
}

/** Whether they come in as this turn ends, all there is here being shut in then: as it stands, or as the card held would have it. */
export function comesNow(cage: Pick<CageView, "door" | "things"> | null, preview: Pick<PlayPreview, "door" | "things"> | null): boolean {
  if (cage === null) return false;
  const { press, slips, then } = (preview ?? cage).door;
  const inside = preview === null ? cage.things.map((x) => x.inCage || then?.inside.includes(x.uid) === true) : Object.entries(preview.things).map(([uid, x]) => x.inCage || then?.inside.includes(Number(uid)) === true);
  return press === "shut" && (slips ?? []).length === 0 && inside.every((x) => x);
}

/** The things to come as the page's observation says them, those already in with them. */
function toCome(m: Pick<Model, "obs" | "shown">): readonly Coming[] {
  const o = pageObs(m);
  const next = encounterOf(o)?.ifCleared ?? null;
  const cage = cageOf(o);
  if (next === null || next.then !== "next" || cage?.gate !== undefined || cage?.waiting !== undefined) return [];
  return next.comes.flatMap((c) => Array.from({ length: c.count }, () => ({ enemy: c.enemy as string, name: c.name }))).map((c, i) => ({ uid: COMING_UID + i, ...c }));
}

/** The model with the play a card held would make, where the page knows one (shape.tsx `Local.play`). */
type AsHeld = Pick<Model, "obs" | "shown" | "view"> & Partial<Pick<Model, "play">>;

/**
 * Whom the card held would let into the room (FREE PIZZA!), by the uid each has once it is played. As asked, 2026-12-24:
 * the places where they will stand are lit while it is held, so each has its home in the row from then on, and nothing in
 * the row moves as it is played.
 */
export const expectedOf = (m: AsHeld): readonly Arrival[] => (m.play == null ? [] : (turnShown(m)?.previews[m.play]?.arrives ?? []));

/** Whom a card of his has let in and who is not in the room yet, as the step plays: their homes are kept for them. Those Group Photo has back stand in the cage. */
function onTheirWay(m: Pick<Model, "obs" | "shown" | "view">): readonly { readonly uid: number; readonly enemy: string }[] {
  const now = encounterOf(m.obs), page = encounterOf(pageObs(m));
  if (now === null || page === null || now === page || now.case.id !== page.case.id) return [];
  const here = new Set([...page.enemies, ...standing(m)].map((e) => e.uid as unknown as number));
  const comes = (uid: number): boolean => ((x) => x?.letIn === true && !x.inCage)(lineOf(cageOf(m.obs), uid));
  return now.enemies.flatMap((e) => ((uid) => (here.has(uid) || !comes(uid) ? [] : [{ uid, enemy: e.enemy as string }]))(e.uid as unknown as number));
}

/**
 * Which of its kind each thing of the fight is, from 0, by its figure and by the dark one that stands there until it comes in: the same number the cage writes
 * on its cell (mechanics/types.ts `Cell.came`). Regression (played, 2026-12-25): a log hut waited in the dark and a cathedral came out of it.
 */
function nthsOf(m: AsHeld): ReadonlyMap<FigureId, number> {
  const all = [...new Map(placesOf(m).map((x) => [x.uid, x.enemy]))];
  return new Map(all.flatMap(([uid, enemy]) => ((n) => [[thingFigure(uid), n], [expectedFigure(uid), n]] as const)(all.filter(([u, e]) => e === enemy && u < uid).length)));
}

/** Every thing of the page's fight the stage has a home for: the page's things, those the view has folded in, the shut, those a card of his lets in, and those still to come. */
function placesOf(m: AsHeld): readonly { readonly uid: number; readonly enemy: string }[] {
  const enc = encounterOf(pageObs(m)), v = m.view?.encounter ?? null;
  // Who is let out of a cell comes back as another (its uid is new), and has that one's home alone. Regression (filmed, 2026-12-25): the page's own list
  // still had the one who was shut in, so for a second and a half the row was laid for one more, and SCP-8647, who had opened the cell, stood there half as large.
  const again = v === null ? [] : cameIn(m).map((e) => e.enemy as string);
  const back = (e: { readonly uid: unknown; readonly enemy: unknown }): boolean => again.includes(e.enemy as string) && !v!.enemies.some((x) => x.uid === e.uid) && v!.caged?.some((u) => (u as unknown) === e.uid) !== true;
  const all = [...(enc?.enemies ?? []).filter((e) => !back(e)), ...standing(m)].map((e) => ({ uid: e.uid as unknown as number, enemy: e.enemy as string }));
  return [...all, ...cagedOf(m), ...expectedOf(m), ...onTheirWay(m), ...comingOf(m)];
}

/**
 * Every home on the stage, in the order the things came in: every thing of the page's fight, loose, in the cage and shut,
 * by uid (a fight's things are dealt in board order, and one that comes in later stands to their right). The homes are
 * the page's whole fight from its first frame, so a figure stands where it ends from the moment it is drawn (the input
 * loop's start spec at motion off, round 1, 2026-12-11: the first thing stood in a roster of one, then moved). What is in
 * the cage for good has none: it stands where the cage does (chained.tsx). Who stayed in the cage from an earlier room has the
 * home beside it, before every other (2026-12-28): it is in there from the start.
 */
export function rosterOf(m: AsHeld): readonly number[] {
  const { sits } = pageObs(m)?.video ?? {}, first = sits !== undefined && sits.rooms > 0 ? sits.uid : undefined;
  return [...new Set<number>(placesOf(m).flatMap((x) => (staysIn(x.enemy) ? [] : [x.uid])))].sort((a, b) => Number(b === first) - Number(a === first) || a - b);
}

// ---- where things stand ------------------------------------------------------------------------------------------------

/** The band at the page's foot: its height, and the ends' column at its right. */
export const BAND_H = 214;
export const END_COLUMN = 312;
/** UNDO's column at the band's right edge, beside the ends of the turn. */
export const UNDO_W = 60;

/** Room under an end of the turn for two rows of its forecast's chips, which no press acts on (cage.tsx `EndUnder`): DONE stands there. */
export const ENDS_UNDER = 44;

/** An end's label under its disc, and the gap between an end's parts. */
export const ENDS = { labelH: 34, gap: 6 } as const;
/** How wide END TURN's column is, at the right of the ends' box; the held door's is what is left of it. */
export const endTurnColumn = (b: Rect): number => Math.round((b.w - ENDS.gap) * 0.54);
/** END TURN's disc in the ends' box: UNDO stands at its right hand, on its middle line. */
export function endDisc(b: Rect): Rect {
  const w = endTurnColumn(b);
  const d = Math.max(32, Math.min(88, w - 8, b.h - ENDS.labelH - ENDS_UNDER - 2 * ENDS.gap));
  return { x: Math.round(b.x + b.w - (w + d) / 2), y: Math.round(b.y + b.h - ENDS_UNDER - ENDS.labelH - 2 * ENDS.gap - d), w: d, h: d };
}
/** What the turn's end keeps free under it: the tape's running line goes along there. */
const UNDER_ENDS = 14;
/** How far the page's foot is under the top of what stands under an end of the turn: nothing there is taller (cage.tsx `priceLetters`). */
export const UNDER_ROOM = ENDS_UNDER + UNDER_ENDS;
/** UNDO, across, design px. */
const UNDO = 56;

/** A slot's size: a card's. As wide as the wordiest card of the game needs to keep its picture. Regression (three players, 2026-12-28): at 120 one in twelve faces had none in the hand. */
export const SLOT = { w: 128, h: 170, gap: 10 } as const;
/** A card's size in a hand's row, and the gap between two. */
export type SlotSize = { readonly w: number; readonly h: number; readonly gap: number };
/** What a window wider than 1440 design px gives a hand card, at the most, and how fast: seven stand side by side at every width. */
const SLOT_GROWS = { from: 120, w: 50, h: 48, perPx: 0.25 } as const;
/**
 * A hand card's size in a box: `SLOT` up to 1440 wide, and larger in the room a wider box has (game.ts
 * `GameClient.fillsWindow`), taller too where the box is as tall as 900, so the picture keeps its height in a low window.
 * Regression (the owner's window, 2026-12-22): at 1728 by 934 a hand of five stood as cards 120 px wide with words of 11
 * px, a third of its row empty.
 */
export function slotOf(size: { readonly w: number; readonly h: number }): SlotSize {
  const grown = Math.min(SLOT_GROWS.w, Math.max(0, size.w - 1440) * SLOT_GROWS.perPx) / SLOT_GROWS.w;
  const high = Math.min(1, Math.max(0, (size.h - 768) / 132));
  return { w: Math.max(SLOT.w, Math.round(SLOT_GROWS.from + SLOT_GROWS.w * grown)), h: Math.round(SLOT.h + SLOT_GROWS.h * grown * high), gap: SLOT.gap };
}
/**
 * A card out this turn, face up in the piles' column, drawn by its spine: wide enough for its Loud chip whole (the
 * chip's one digit is 38 px at its size, in a spine's room of its width less 5 px each side). Regression (T7 r10 p1,
 * looker-screen 10, 2026-12-15): at 44 px wide the Loud number was cut by 3 px at every size.
 */
export const OUT_CARD = { w: 50, h: 62 } as const;
/** The key of a pile, as wide with one figure on it as with two. Regression (seen 2026-12-24): as wide as its count, "19" ran in under the cards played beside it. */
export const PILE_W = 64;

/**
 * A line under a figure: at most this wide, and its height (the pill of its nerve, then the row of its class and chips;
 * cage.tsx `ThingLine`). As low as the two rows stand: what the page draws under the figures' feet is what lifts the
 * figure band of `art.screens` over its line (round 8's premise, run/results/T7/r8/p0/premise.md; LN185 (1)), so the
 * row under the feet is the lines alone, each a pill as the kept style drew it, and the feet stand as low as that leaves.
 */
export const PLATE_W = 220;
export const PLATE_H = 56;
/** A plate of one row (his health, the cage's bars over push), drawn as a pill on the lines' first row: it grows down with a row of statuses. */
export const PILL_H = 34;
/** The narrowest a line stands: its Fright, its nerve bar and its push still read. */
const PLATE_LEAST = 160;
/** Between the feet and a line's top, and between the line and the band. */
const UNDER_FEET = 4;
/** Between the ground and the band: a line and its margins. */
const PLATE_ROOM = UNDER_FEET + PLATE_H + 6;
/** Between two homes, and between the last and the window's edge. */
const GAP = 12;
const EDGE = 16;
/** Between the picture's edge and the furthest anybody is drawn. */
const PICTURE_EDGE = 5;
/** What an intent's chips stand in over a head. */
export const INTENT_H = 34;
/** An intent's chips, as far as they reach each side of its centre and above its foot (the captions and the fallen keep clear of them). */
export const INTENT_REACH = 70;
export const INTENT_ROOM = 40;
/** The Beast's height at most, in design px, so that beside three things the fallen still have their floor; and a thing's beside his where the style gives none. */
const HERO_TALLEST = 404;
/** How far left of his feet the hand he waves with goes, as a share of his height: it stays in the picture. */
const WAVES = 0.44;
const THING_SCALE = 0.9;
/**
 * Where the stage's parts stand across the window, as shares of its width: his feet; the open cage, between him and the
 * room; the room's side, where every thing has its home.
 */
export const ACROSS = { hero: 0.13, cageFrom: 0.235, cageTo: 0.415, things: 0.43 } as const;
const CAGE_MOST = 1.08;
/** The cage's bars and its frame round what stands in it, in design px. */
const CAGE_PAD = 10;
/**
 * A figure's box is at least this far each side of its feet, as a share of its height: a standing figure's, however
 * narrow it is drawn. Regression (G2 r1, 2026-12-17): at the front gate at 1024 by 768, SCP-3125 and two narrow things
 * of Hard rooms walked past each stood at their style's height in a share narrower than that box, and two boxes met.
 */
const BOX_HALF = 0.3;

/** The run bar's height on a page with no dress. */
export const BAR_H = 36;

/** The layout a page of the run stands in: its window, and the height of a bar over it, which the dress has not; or none. */
export function framedOf(dress: Dress | null, box: DesignBox): { readonly window: Rect; readonly bar: number } | null {
  return dress === null ? null : { window: dress.frame.window(box), bar: 0 };
}

/** A figure's place on the stage: its feet, its height, and where its intent's chips stand. */
export type Stand = { readonly id: FigureId; readonly feet: Point; readonly height: number; readonly intent: Point };

/**
 * The fight's layout (shape.tsx `Layout`) with what only the page draws beside it: the bar, the window, the band, the
 * hand's slots, each figure's feet and intent, each line's rect, and the spots by his plate and in the band.
 */
export type FightLayout = Layout & {
  /** The cell the Doorman was shut in, where the door shut on him, until he is out of it (`ownWayOut`): the cage, or his own round him. Or the cage as it stood with a boss, as his cell is carried off. */
  readonly stood?: Rect;
  /** The Doorman's furnace, by its arch (furnace.tsx); absent, there is none. */
  readonly furnace?: Rect;
  /** Over the gap SCP-3125 comes through in its second fight, and over its place once it has closed: where the sign of the room's field stands (last-signs.tsx). Absent in any other room. */
  readonly gapAt?: Point;
  readonly size: { readonly w: number; readonly h: number };
  readonly bar: Rect;
  /** Where the page's parts stand: the frame's window, or the whole page under the bar. */
  readonly window: Rect;
  /** Where the hand's band starts. */
  readonly bandTop: number;
  /** The floor line every figure's feet stand on. */
  readonly ground: number;
  /** His plate (health, Block, statuses) under his feet. */
  readonly heroPlate: Rect;
  /** Where what a card held would leave him stands, by the battery at the picture's top right (corners.ts). */
  readonly after: Rect;
  /** Each figure's feet, height and intent point, by figure id: the hero and every thing. */
  readonly stands: ReadonlyMap<FigureId, Stand>;
  /** Each thing's line under its home, by uid: the same all fight. */
  readonly lines: ReadonlyMap<number, Rect>;
  /** The side door, where somebody waits at it or steps in by it (`comersOf`). */
  readonly doors: readonly Stand[];
  /** The floor before each thing's home in a one-hand room, where its sign stands (one-hand.tsx `Mores`), by uid; empty in any other. */
  readonly signs: ReadonlyMap<number, Feet>;
  /** The cells shut this fight, each the figures standing in it (`cellGroups`): one door's things stand in one cell. */
  readonly cells: readonly (readonly FigureId[])[];
  /** By his plate, from the plate up: the counts a card brings (Hype, the turn's Loud, the chalk), his dares, a note. */
  readonly counts: Rect;
  readonly dares: Rect;
  readonly notes: Rect;
  /** UNDO at the band's right, the pending choice's prompt and DONE. */
  readonly undo: Rect;
  readonly choice: Rect;
  readonly done: Rect;
  readonly exhausted: Rect;
  /** His camera, set down on the floor at his left and pointed at him (LN18, LN26; packet section 2). */
  readonly camera: Rect;
  /** The table's card slots for a hand of `n`, inside `hand`: side by side while they fit, else fanned (ui/hand.ts). */
  slots(n: number): readonly HandSpot[];
};

/** A figure's height beside the Beast's, and how far it reaches either side of its feet for each unit of its height. */
export type FigureSize = { readonly scale: number; readonly reach: number; /** In the cage with a part of it out over the top: how wide its body is to either side of its place, and how high it is without that part (skin/reach.ts `CAST_LIES`). */ readonly lies?: { readonly reach: number; readonly low: number; readonly least: number; readonly whole?: true; readonly out?: number }; /** How far right of its feet it is drawn at the most, leaning back for its blow (skin/reach.ts `CAST_RIGHT`); absent, as far as it reaches. */ readonly right?: number; /** How much room over its head its next move is given, in its heights (skin/reach.ts `CAST_AIR`). */ readonly air?: number; /** In a cage it hangs from the roof (skin/reach.ts `AT_ROOF`). */ readonly roof?: true; readonly keep?: boolean; /** How many like it stand side by side in the cage, more of them behind those (shares.ts `cagedLines`). */ readonly heaps?: number; /** How many signs its next move has at the most, where it is more than one (its peck and its egg). */ readonly marks?: number; readonly place?: "front" | "back" | "alone" };

/** How heavy a thing moves, by its role in the game the run plays (`g`, default the pack). */
export function weightOf(def: string, g: Game = game): Weight {
  const role = (g.content.enemies as Readonly<Record<string, { readonly role?: string } | undefined>>)[def]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/**
 * A thing's figure's size, by its content id: its height beside the Beast's as the style stood it, and its reach (art.tsx).
 * It keeps its size (`keep`) as a boss, an elite or an old thing (a Keter: packet section 9, "never an old thing").
 * Regression (the cast-3d looker, 2026-12-20): SCP-2662, the biggest and oldest thing, kept by its role
 * alone, gave way to two Angle Grinders and stood the smallest in the room, at 0.27 of the Beast.
 */
export function sizeOf(enemy: string, g: Game = game): FigureSize {
  const key = look.figureArt(enemy), data = thingDataOf(g, enemy);
  const size = { scale: figureScale(key), reach: figureReach(key), right: figureRight(key), air: figureAir(key), keep: weightOf(enemy, g) !== "medium" || data?.cls === "keter", ...(AT_ROOF.has(key) ? { roof: true as const } : {}), ...(CAST_LIES[key] === undefined ? {} : { lies: CAST_LIES[key] }) };
  if (data?.aside) return { ...size, place: enemy === "beast_a3_portal" ? "back" : "front" };
  // The Doorman's second form and SCP-3125's part each stand alone, the cells shut before them small at the side (shares.ts).
  return enemy === BOSSES_LATER.enemies.scp3125 || isRisen(enemy) ? { ...size, place: "alone" } : size;
}

/**
 * How wide a thing's figure takes the pointer, a click and a card dropped on it: as wide as it reaches (`sizeOf`), never narrower than a standing figure. Regression (round 1's first-timer, 2026-12-12): SCP-610's heap
 * is drawn some 430 px wide at 1440 by 900 and took an aimed card on its middle 100 px alone.
 */
export const figureWidth = (h: number, enemy: string, g: Game = game): number => Math.max(Math.round(h * 0.6), enemy === "" ? 0 : Math.round(2 * sizeOf(enemy, g).reach * h));

/** The box a shut cell takes round what stands in it. */
export function cellBox(props: { readonly stands: readonly Stand[]; readonly enemies: readonly string[]; readonly g: Game }): Rect {
  const first = props.stands[0]!;
  const tall = Math.max(...props.stands.map((s) => s.height));
  const h = Math.round(tall * 1.1);
  const half = (k: number): number => figureWidth(props.stands[k]!.height, props.enemies[k] ?? "", props.g) / 2;
  const from = Math.min(...props.stands.map((s, k) => s.feet.x - half(k)));
  const to = Math.max(...props.stands.map((s, k) => s.feet.x + half(k)));
  // One thing: as before, a little wider than it reaches. A cell of more: round all of them, one cell (`cellGroups`).
  const most = props.stands.length === 1 ? Math.round(tall * 1.4) : Number.POSITIVE_INFINITY;
  const w = Math.round(Math.max(tall * 0.8, Math.min(most, to - from + tall * 0.1)));
  // SCP-1471, carried off as tall as it stood, stands in its cell as in the cage: a bar between its eyes, none over them (2026-12-24).
  const aside = props.stands.length === 1 && props.enemies[0] !== "" && sizeOf(props.enemies[0]!, props.g).lies?.whole === true ? (1 - CAGE_BODY) / 2 : 0;
  const x = (from + to) / 2 + aside * w;
  return { x: x - w / 2, y: first.feet.y - h, w, h };
}

/**
 * The front loose Site Security, whose hand is on the cage's door (mechanics/cage/foes/guard.ts; asked for 2026-12-23, "seen, not read"), by uid; null with none.
 * `m`: the step that is playing. He takes his pole with him: he has let go once he goes to strike, runs in or is shut in, until the page has settled (2026-12-23).
 */
export const atTheDoor = (cage: Pick<CageView, "things"> | null, m: Pick<Model, "obs" | "shown" | "view" | "told"> | null = null): number | null => {
  const told = m?.told ?? null;
  // Once a door is told, who was in the cage is not in it any more (fight.tsx `shutOn`).
  const wasIn = m === null || told?.shut === undefined ? [] : (cageOf(pageObs(m))?.things.filter((x) => x.inCage).map((x) => x.uid) ?? []);
  const him = cage?.things.find((x) => !x.inCage && x.foe?.ask === "guard" && !wasIn.includes(x.uid))?.uid ?? null;
  if (him === null || told === null) return him;
  return told.strikes === thingFigure(him) || told.struck?.includes(thingFigure(him)) === true || told.ran.includes(him) ? null : him;
};
/** How much nearer the cage he stands for it, in his own heights: his feet still over his plate. */
const DOOR_STEP = 0.2;

/** How tall a spider in front stands beside him at the most (shares.ts `inRanks`). */
const RANKED_TALL = 0.64;

/** How a row's room is shared (shares.ts), read here and by the phone's layout. */
export { sharesOf };

/** Those that hang from a cage's roof (`FigureSize.roof`) stand with their upper edge under its top rail, and their boxes with them. */
export function underRoof(uids: readonly number[], cage: Rect, stands: Map<FigureId, Stand>, things: { uid: number; box: Rect }[]): void {
  for (const uid of uids) {
    const s = stands.get(thingFigure(uid))!, y = Math.min(s.feet.y, Math.round(cage.y + 0.07 * cage.h + s.height)), up = s.feet.y - y;
    stands.set(s.id, { ...s, feet: { ...s.feet, y }, intent: { ...s.intent, y: s.intent.y - up } });
    const at = things.findIndex((t) => t.uid === uid);
    if (at >= 0) things[at] = { ...things[at]!, box: { ...things[at]!.box, y: things[at]!.box.y - up } };
  }
}

/** What the layout is laid from: the window, the things of the fight by uid with their sizes and stands, and the fallen. */
export type LayoutInput = {
  readonly box: Pick<DesignBox, "size" | "form">;
  readonly framed: { readonly window: Rect; readonly bar: number } | null;
  /** Every thing with a home, by uid in board order (`rosterOf`). */
  readonly roster: readonly number[];
  readonly sizes: ReadonlyMap<number, FigureSize>;
  /** How each thing stands now; a thing left out is loose. */
  readonly stands: ReadonlyMap<number, ThingStand>;
  /** Who stands at the side door or steps in by it (`comersOf`), by the uid it stands under now; absent, nobody. */
  readonly sideDoor?: ReadonlyMap<number, "waits" | "in">;
  /** Somebody comes in by the side door in this room, or has: the last of the row keeps the room that door takes, all fight. */
  readonly hasSideDoor?: boolean;
  /** The Doorman's furnace stands in the room (`furnaceNow`): he stands past it, and his next move hangs over its arch, for the fire is what hits. Nobody else's does. */
  readonly furnace?: boolean;
  /** The room where SCP-2317 comes to stand in the cage (`HAND_ON`). */
  readonly chains?: boolean;
  /** The Doorman where he comes with SCP-2317, by uid: in the cage he stands in front of all he let in (shares.ts `led`). */
  readonly leads?: number | undefined;
  /** The Site Security whose hand is on the cage's door (`atTheDoor`): he stands nearer it where his is the first home. */
  readonly atDoor?: number | null;
  /** The D-Class that hangs in the gap of the cage's open door (`CageView.gap`; asked for 2026-12-23, "seen, not read"). */
  readonly gap?: number | undefined;
  /** The door that wins the fight has shut (`lastShut`). */
  readonly shut?: boolean;
  /** Who stays in the cage all the time (`CageThing.sits`): the others in there stand behind it. Absent: nobody. */
  readonly front?: number | undefined;
  /** The things in the cage as they pair off (`CageView.pairs`); absent, they stand in one huddle. */
  readonly pairs?: CageView["pairs"];
  /** The room as one hand long, whose signs stand before its things (one-hand.tsx `signsLaid`); absent in any other. */
  readonly oneHand?: CageView["oneHand"];
  /** The cells shut this fight, each by its things' uids (`cellGroups`); absent, each shut thing is a cell of its own. */
  readonly cells?: readonly (readonly number[])[];
  readonly fallen: readonly Fallen[];
  /** The case's Scene that acts, standing in the picture and not in the fight (`sceneAsideOf`); absent, none. */
  readonly aside?: AsideSize | null;
};

/**
 * The fight's layout. His feet at `ACROSS.hero` of the window; the open cage from `ACROSS.cageFrom` to `ACROSS.cageTo`;
 * every thing's home shared across the room's side from `ACROSS.things`, each share as wide as its figure stands at the
 * style's height, shrunk by one measure for all when they do not fit, so no figure covers its neighbour or runs off the
 * window (round 1's fixer, 2026-12-11: three moths at 1024 by 768). A thing in the cage stands inside it, its share of
 * the cage as wide as it reaches, as tall as its share holds it whole. The cage is as tall as what stands in it, between
 * half his height and a little over his whole.
 */
export function layoutFrom(i: LayoutInput, closed = 0): FightLayout {
  const { w: W, h: H } = i.box.size;
  const bar: Rect = { x: 0, y: 0, w: W, h: i.framed?.bar ?? BAR_H };
  const win: Rect = i.framed?.window ?? { x: 0, y: bar.h, w: W, h: H - bar.h };
  const { w } = win;
  const slot = slotOf(i.box.size);
  // What stands in the picture's four corners has its own room (corners.ts).
  const head = HEAD;
  const sides = handSides(i.box.size);
  const endColumn = END_COLUMN - sides.right;
  const corner = corners(i.box.size);
  // The band grows with its cards: they hang from its rail, and what is under them stays under them. Regression
  // (2026-12-23): the taller cards hung over the window's foot.
  const bandH = BAND_H + slot.h - SLOT.h;
  const bandTop = win.y + win.h - bandH;
  // Below the usual minimum width the bar and chips wrap. Keep up to two extra rows clear of
  // the figures and the hand. Use all the homes, so aiming or catching a thing never moves the floor.
  // `closed`: how much the row closes up, known once it is laid.
  const rowsMore = (by: number): number => Math.round(Math.min(48, Math.max(0, PLATE_LEAST + GAP - ((w * (1 - ACROSS.things) - EDGE) * rowRoom(i).share + GAP - by) / Math.max(1, rowRoom(i).most))));
  const extra = rowsMore(closed);
  const stage: Rect = { x: win.x, y: win.y, w, h: bandTop - win.y - PLATE_ROOM - extra };
  const ground = stage.y + stage.h - UNDER_FEET;
  // A figure's head and its intent stay under the line said over the stage.
  const tallest = Math.max(80, ground - (stage.y + head + INTENT_H + 12));
  const heroH = Math.min(HERO_TALLEST, stage.h * 0.78, tallest, (w * ACROSS.hero) / WAVES);
  // The next move of one that hops stands over its head in the air (`FigureSize.air`), on the floor too, so it stays put.
  const stand = (id: FigureId, x: number, height: number, air = 0, y = ground): Stand => ({ id, feet: { x, y }, height, intent: { x, y: y - height * (1 + air) - 12 } });
  const further = i.chains === true ? HAND_ON * heroH : 0;
  const cageFrom = win.x + w * ACROSS.cageFrom + further;
  const cageTo = win.x + w * ACROSS.cageTo + further;
  // The Scene that acts (the gate's Porter until A4 r3; none since, LN696) stands in a room of its own at the start of
  // the room's side, at the back: its feet lifted toward the back by `lift` of the stage's height and smaller for it
  // (`BACK_SHRINK`), the things' homes beyond it. Regression (the cast-3d looker, 2026-12-20): the Porter stood on SCP-3125's place, over its plate
  // and under its intent, in front of its oval, so the boss's numbers and blows read as his.
  // It takes only the room the things' lines leave over, each at least `PLATE_LEAST`, and stands smaller in less.
  const edge = win.x + w - EDGE;
  const asideHalf = Math.max(i.aside?.reach ?? 0, BOX_HALF);
  const asideWant = i.aside ? 2 * asideHalf * heroH * i.aside.scale * (1 - BACK_SHRINK * i.aside.lift) + GAP : 0;
  const asideW = Math.max(0, Math.min(asideWant, edge - (win.x + w * ACROSS.things) + GAP - i.roster.length * (PLATE_LEAST + GAP)));
  const asideH = asideW > GAP ? (asideW - GAP) / 2 / asideHalf : 0;
  // Reserve each limb's 86 px minimum plate and its gap before fitting Ruth's desk.
  const { from, to, row, spots, ceiling, furnace, gapAt } = lastRoom(i, win.x + w * ACROSS.things + further + asideW, edge, stage.y + head, ground, heroH, 86 + GAP, 0, stage);
  const heroX = win.x + w * ACROSS.hero;
  const hero = stand(HERO, heroX, heroH);
  const heroPlateW = Math.max(PLATE_LEAST, Math.min(PLATE_W + 10, w * 0.24, Math.floor(2 * (cageFrom - GAP / 2 - heroX))));
  const heroPlate: Rect = { x: Math.round(heroX - heroPlateW / 2), y: ground + UNDER_FEET, w: heroPlateW, h: PILL_H };
  const size = (uid: number): FigureSize => i.sizes.get(uid) ?? { scale: THING_SCALE, reach: PLATE_W / 2 / (heroH * THING_SCALE) };
  const styled = (uid: number): number => Math.min(tallest, heroH * size(uid).scale);
  // Every home on the room's side, in roster order, each as wide as its box at its style's height, the measure its share
  // holds it by (`whole`). Regression (the cast-3d looker, 2026-12-20): a home wanted only as wide as its figure, so a
  // figure narrower than its box (`BOX_HALF`) was held under its height in a share it was given whole: the Tall Thing,
  // "as tall as the floodlight poles", stood at 0.72 of the Beast and SCP-076-2 at 0.72.
  const wants = row.map((uid) => 2 * Math.max(size(uid).reach, BOX_HALF) * styled(uid) + GAP + besideWide(i.oneHand, uid));
  // The fallen lie past the last home (`fallenColumn`); none in the last rooms, whose far end is the desk's (`lastRoom`).
  const rowW = to - from + GAP;
  const last = row[row.length - 1];
  const doorOf = (uid: number): boolean => i.sideDoor?.has(uid) === true || (i.hasSideDoor === true && uid === last);
  // How far right of its feet each is drawn at the most, in its heights, and the door it waits at.
  const rightOf = (uid: number): number => Math.max(size(uid).right ?? size(uid).reach, doorOf(uid) ? doorNeeds(size(uid).reach) : 0);
  const pastIt = (uid: number | undefined): number => (uid === undefined ? 0 : Math.max(0, Math.max(cellReach(size(uid).reach), rightOf(uid)) - Math.max(size(uid).reach, BOX_HALF)) * styled(uid));
  const column = i.fallen.length === 0 || spots.size > 0 ? 0 : fallenColumn(heroH, rowW, row.length * (PLATE_LEAST + GAP), wants.reduce((a, x) => a + x, 0), pastIt(row[row.length - 1]));
  // What the limbs come through is the gap in the wall: one points at it there (2026-12-25).
  const gapUid = i.roster.find((uid) => i.sizes.get(uid)?.place === "back");
  if (gapUid !== undefined) spots.set(gapUid, ((h) => ({ ...spots.get(gapUid)!, feet: { x: stage.x + stage.w / 2, y: overItsEye(stage).y + h }, height: h, intent: overItsEye(stage) }))(stage.h * 0.36));
  // The limbs' two ranks (shares.ts `inRanks`), as large as the floor under the captions holds them.
  const ranks = rowRoom(i).last !== "script" ? null : inRanks(i, row, { from: from - GAP / 2, to: to + GAP / 2, tall: Math.min(heroH * RANKED_TALL, tallest, ...row.map(styled)), under: ground - ceiling - INTENT_H - 12 });
  const laid = (by: number) => {
    const widths = ranks === null ? sharesOf(rowW - column - by, wants, PLATE_LEAST + GAP, row.map((uid) => size(uid).keep === true)) : row.map((uid) => ranks.get(uid)!.share);
    const starts = widths.map((_, k) => ranks?.get(row[k]!)!.start ?? from - GAP / 2 + widths.slice(0, k).reduce((a, b) => a + b, 0));
    // The share of a home its thing has: all but what a card beside it takes.
    const shares = widths.map((x, k) => x - besideWide(i.oneHand, row[k]!));
    const middles = row.map((uid, k) => ({ uid, x: starts[k]! + shares[k]! / 2 }));
    const signed = signsLaid(i.oneHand, middles, to + GAP / 2 - column - by, false);
    const back = ground - signed.deep;
    // As tall as its share holds its box whole: a thing narrower than its box (`BOX_HALF`) is held by its box. The Doorman
    // Unlocked has the whole row (shares.ts `behindThem`), and where that ends sooner he stands further left and is no smaller.
    const holds = (uid: number, k: number): number => (behindThem(row, furnace, size(uid)) ? rowW - column : shares[k]!);
    // And as low as lets its next move, which stands over what it reaches above its height (`FigureSize.air`), stay under the corners. Regression (a player,
    // 2026-12-28): The Hider's lay on the trophies.
    const talls = row.map((uid, k) => Math.min(styled(uid), holds(uid, k) / 2 / Math.max(size(uid).reach, BOX_HALF), (back - ceiling - INTENT_H - 12) / (1 + Math.max(0, size(uid).air ?? 0))));
    return { widths, starts, shares, middles, signed, back, talls };
  };
  // The row ends sooner by as much as keeps all of its last inside the picture (asked for, 2026-12-23). Regression: a thing
  // leans back to the right before its blow, which its box does not say, and in every full fight the last one was cut by the edge.
  const limit = win.x + w - PICTURE_EDGE;
  const by = ranks !== null ? 0 : closesUp((b) => { const r = laid(b); return Math.max(0, ...row.map((uid, k) => r.middles[k]!.x + rightOf(uid) * r.talls[k]! - limit)); });
  if (closed === 0 && rowsMore(by) > extra) return layoutFrom(i, by);
  const { widths, starts, shares, middles, signed, back, talls } = laid(by);
  const signs = new Map<number, Feet>(i.oneHand === undefined ? [] : middles.map(({ uid, x }, k) => [uid, { x: signed.x.get(uid) ?? x, y: ground, beside: starts[k]! + shares[k]! }]));
  const stands = new Map<FigureId, Stand>([[HERO, hero]]);
  const lines = new Map<number, Rect>();
  const things: FightLayout["things"][number][] = [];
  const boxOf = (s: Stand, reach: number): Rect => {
    const half = Math.max(s.height * BOX_HALF, reach * s.height);
    return { x: Math.round(s.feet.x - half), y: Math.round(s.feet.y - s.height), w: Math.round(2 * half), h: Math.round(s.height) };
  };
  // What stands on the floor at some point of the fight, whoever is loose, in the cage or shut now: every home with its
  // figure and its intent over it. The fallen are laid clear of it, so they lie still all fight.
  const homes: Rect[] = [];
  for (const [uid, s] of spots) {
    const box = boxOf(s, size(uid).reach);
    stands.set(s.id, s);
    homes.push(box);
    // The computer stands where its room's photograph has it (skin/machine.ts), near the picture's edge.
    lines.set(uid, { x: box.x, y: Math.round(s.feet.y), w: Math.min(box.w, win.x + win.w - box.x), h: PLATE_H });
    things.push({ figure: s.id, box, uid, stand: i.stands.get(uid) ?? "loose" });
  }
  const doors: Stand[] = [];
  row.forEach((uid, k) => {
    const share = shares[k]!;
    const x = middles[k]!.x;
    const lineW = Math.min(PLATE_W, share - (share < 118 ? 3 : GAP));
    lines.set(uid, { x: Math.round(x - lineW / 2), y: ground + UNDER_FEET, w: Math.round(lineW), h: PLATE_H + extra });
    const at = ranks?.get(uid), behind = behindThem(row, furnace, size(uid));
    const own = at === undefined ? stand(thingFigure(uid), behind ? standsBehind(x, size(uid).reach * talls[k]!, from, furnace) : x, talls[k]!, size(uid).air, back) : stand(thingFigure(uid), at.x, at.height, Math.min(0, size(uid).air ?? 0), ground - at.lift);
    const s: Stand = !atFurnace(furnace, size(uid)) ? own : { ...own, intent: { x: furnace!.x + furnace!.w / 2, y: furnace!.y + 4 } };
    homes.push(boxOf(s, size(uid).reach), boxOf(s, Math.max(cellReach(size(uid).reach), rightOf(uid))), { x: Math.round(s.intent.x - INTENT_REACH), y: Math.round(s.intent.y - INTENT_ROOM), w: 2 * INTENT_REACH, h: INTENT_ROOM });
    if (i.stands.get(uid) === "cage") return;
    const near = uid === i.atDoor && k === 0 ? s.height * DOOR_STEP : 0;
    const waits = i.sideDoor?.has(uid) === true ? atSideDoor(s, limit, size(uid).reach) : null;
    if (waits !== null) {
      doors.push(sideDoor(waits, waits.feet.y - win.y));
      homes.push(boxOf(waits, Math.max(size(uid).reach, SIDE_DOOR_HALF)));
    }
    const stood: Stand = waits !== null && i.sideDoor?.get(uid) === "waits" ? waits : { ...s, feet: { ...s.feet, x: s.feet.x - near }, intent: { ...s.intent, x: s.intent.x - near } };
    stands.set(s.id, stood);
    things.push({ figure: s.id, box: boxOf(stood, size(uid).reach), uid, stand: i.stands.get(uid) ?? "loose", ...(at?.back === true || behind ? { back: true as const } : {}) });
  });
  backFirst(things);
  // A cell of more than one thing stands together where its things' homes are: across their homes where they stand side
  // by side, else at the first one's home, huddled as the cage huddles them and shrunk to fit (`cellGroups`).
  const cells: FigureId[][] = [];
  for (const group of i.cells ?? i.roster.filter((uid) => i.stands.get(uid) === "shut").map((uid) => [uid])) {
    const members = i.roster.filter((uid) => group.includes(uid) && i.stands.get(uid) === "shut");
    if (members.length === 0) continue;
    cells.push(members.map(thingFigure));
    if (members.length < 2 || spots.has(members[0]!)) continue;
    const ks = members.map((uid) => i.roster.indexOf(uid));
    const side = ks.every((k, n) => n === 0 || k === ks[n - 1]! + 1);
    const first = ks[0]!;
    const last = side ? ks[ks.length - 1]! : first;
    const left = starts[first]! + GAP / 2;
    const roomW = starts[last]! + widths[last]! - GAP / 2 - left;
    const tallOf = (uid: number): number => Math.min(styled(uid), roomW / 2 / Math.max(size(uid).reach, BOX_HALF));
    const wideOf = members.map((uid) => 2 * Math.max(size(uid).reach, BOX_HALF) * tallOf(uid));
    const span = wideOf.reduce((a, x, k) => a + x - (k === 0 ? 0 : HUDDLE * Math.min(x, wideOf[k - 1]!)), 0);
    const fit = span <= roomW ? 1 : roomW / span;
    let x0 = left + (roomW - span * fit) / 2;
    members.forEach((uid, k) => {
      const w = wideOf[k]! * fit;
      if (k > 0) x0 -= HUDDLE * Math.min(w, wideOf[k - 1]! * fit);
      const st = stand(thingFigure(uid), x0 + w / 2, tallOf(uid) * fit, size(uid).air, back);
      x0 += w;
      stands.set(st.id, st);
      const t = things.findIndex((x) => x.uid === uid);
      if (t >= 0) things[t] = { ...things[t]!, box: boxOf(st, size(uid).reach) };
    });
  }
  if (i.aside && asideH > 0) {
    const y = ground - i.aside.lift * stage.h;
    const s: Stand = { id: SCENE_FIGURE, feet: { x: from - GAP / 2 - asideW / 2, y }, height: asideH, intent: { x: from - GAP / 2 - asideW / 2, y: y - asideH - 12 } };
    stands.set(s.id, s);
    homes.push(boxOf(s, i.aside.reach));
  }
  // The things in the cage, huddled inside its bars: each at its style's height, neighbours overlapping by `HUDDLE` of
  // the narrower, all shrunk by one measure where the huddle is wider than the cage, the outer two inside its bars. A
  // crowd in a cage stands close; two moths each held to half the cage stood a third of their size (the fight unit's
  // own screenshots, T7 r10, 2026-12-15).
  const room = (cageTo - cageFrom) * CAGE_BODY - 2 * CAGE_PAD;
  const tall = (uid: number): number => (size(uid).lies?.whole === true ? styled(uid) : Math.min(styled(uid), heroH * CAGE_MOST - 2 * CAGE_PAD));
  // Each as wide as the box it stands in, so a figure drawn narrower than that is not huddled past the bars.
  const alone = i.roster.filter((uid) => i.stands.get(uid) === "cage").length === 1;
  const inCage = cagedLines(i, room, (uid) => 2 * halfIn(size(uid), BOX_HALF, alone) * tall(uid), (uid) => size(uid).heaps, tall, heroH * CAGE_MOST - 2 * CAGE_PAD);
  let high = heroH * cageLeast(i.roster, size);
  inCage.forEach(({ uid, fit, x, up, line }) => {
    const s = stand(thingFigure(uid), cageFrom + CAGE_PAD + x, tall(uid) * fit, size(uid).air, ground - up * tall(uid) * fit);
    high = Math.max(high, s.height * barsRound(size(uid), up, i.shut === true) * (uid === i.leads ? LOCKS_OVER : 1) + 2 * CAGE_PAD);
    stands.set(s.id, s);
    things.push({ figure: s.id, box: boxOf(s, size(uid).lies?.reach ?? size(uid).reach), uid, stand: "cage", line });
  });
  // Shut in, one that looked out over the top is in it whole. Regression (2026-12-24, SCP-1471): the shut cell ended at its chest, and grew round it on its way to its place.
  const cageH = Math.round(i.shut === true && inCage.some(({ uid }) => size(uid).lies?.whole === true) ? high : Math.min(heroH * CAGE_MOST, high));
  // Its base stands on the floor under the feet of what is in it.
  const cage: Rect = { x: Math.round(cageFrom), y: Math.round(ground + 2 - cageH), w: Math.round(cageTo - cageFrom), h: cageH };
  underRoof(inCage.filter(({ uid }) => size(uid).roof === true).map(({ uid }) => uid), cage, stands, things);
  // In-cage figures' intents stand over the cage's top, clear of its bars.
  for (const { uid } of inCage) {
    const s = stands.get(thingFigure(uid))!;
    stands.set(s.id, { ...s, intent: { x: s.feet.x, y: Math.min(s.intent.y - ((size(uid).lies?.out ?? 1) - 1) * s.height, cage.y - 6) } });
  }
  const inGap = gapStand(i, cage, tall);
  if (inGap !== null) {
    stands.set(inGap.stand.id, inGap.stand);
    things.push({ figure: inGap.stand.id, box: boxOf(inGap.stand, size(inGap.uid).reach), uid: inGap.uid, stand: "cage" });
  }
  const plateW = Math.min(cage.w - 8, PLATE_W);
  // Its foot on one line with the things' own.
  const plate: Rect = { x: Math.round(cage.x + (cage.w - plateW) / 2), y: ground + UNDER_FEET + PLATE_H + extra - PLATE_FOOT - PILL_H, w: Math.round(plateW), h: PILL_H };
  // By his plate, right of his camera on the floor (a count never stands over the dress's drawing).
  const camera = cameraSpot(win, ground, hero);
  const fallen = column === 0 ? [] : fallenLaid(i.fallen, { ground, tall: heroH, right: to + GAP / 2, standing: [cage, ...homes] });
  const handW = w - sides.left - endColumn;
  const endsX = win.x + w - endColumn;
  const countsX = Math.max(heroPlate.x, camera.w > 24 ? camera.x + camera.w + 6 : heroPlate.x);
  const counts: Rect = { x: countsX, y: heroPlate.y - 34, w: Math.max(PLATE_LEAST, heroPlate.x + heroPlate.w - countsX), h: 30 };
  const ends: Rect = { x: endsX, y: bandTop + 34, w: endColumn - 8 - UNDO_W, h: bandH - 34 - UNDER_ENDS };
  const disc = endDisc(ends);
  return {
    size: { w: W, h: H },
    bar,
    window: win,
    stage,
    bandTop,
    ground,
    ...(furnace === null ? {} : { furnace }),
    ...(gapAt === undefined ? {} : { gapAt: overItsEye(stage) }),
    hero: { figure: HERO, box: boxOf(hero, 0.32) },
    heroPlate,
    cage,
    plate,
    things,
    fallen,
    stands,
    lines,
    doors,
    signs,
    cells,
    counts,
    dares: { ...counts, y: counts.y - 34 },
    notes: { ...counts, y: counts.y - 68 },
    hand: { x: win.x + sides.left, y: bandTop + UNDER_RAIL, w: handW, h: slot.h + 8 },
    ends,
    undo: { x: ends.x + ends.w + 1, y: disc.y + (disc.h - UNDO) / 2, w: UNDO, h: UNDO },
    choice: { x: endsX + 8, y: bandTop + 30, w: endColumn - 16 - UNDO_W, h: 40 },
    // Under where END TURN and HOLD DOOR stand, never over either. Regression (a fresh player, 2026-12-22): DONE stood on
    // END TURN's own place, the last pick closed the choice by itself, and the click he meant for DONE ended his turn.
    done: { x: endsX + 24, y: ends.y + ends.h - ENDS_UNDER, w: endColumn - 48 - UNDO_W, h: ENDS_UNDER },
    after: corner.after,
    ...pilesOver(corner.money, bandTop),
    camera,
    // On the rail every card hangs from its upper edge, however tall it is.
    slots: (count) => handSlots(count, handW, slot),
  };
}

/**
 * The piles between the rail and the tape's counter: the draw pile, the discard pile and the cards used up one under the
 * other, and beside them the cards out this turn, face up (2.2). Those stand a tag's height lower, so a card's tag never
 * covers a pile's name under NAMES (T7 r10 p1, looker-screen 10, 2026-12-15: the top card's tag covered the "A" of
 * DISCARD at 1280).
 */
function pilesOver(money: Rect, bandTop: number): Pick<FightLayout, "piles" | "exhausted"> {
  const top = bandTop + 12, h = Math.min(38, Math.floor((money.y - 4 - top) / 3));
  const row = (k: number): Rect => ({ x: money.x, y: top + k * h, w: PILE_W, h });
  return {
    piles: { draw: row(0), discard: row(1), played: { x: money.x + PILE_W + 4, y: top + TAG_ABOVE, w: OUT_CARD.w + 4, h: OUT_CARD.h + 2 } },
    exhausted: row(2),
  };
}

/** How far his sneakers and the paw beside them reach from his middle, a share of his height. */
const SHOE_OUT = 0.34;
/**
 * His camera's place: on the floor at the window's left, its foot on the ground line, at most a quarter of his height and
 * no nearer the middle of him than his own sneakers reach (`SHOE_OUT`), so it stands clear of his legs and his plate.
 */
function cameraSpot(win: Rect, ground: number, hero: Stand): Rect {
  const room = hero.feet.x - hero.height * SHOE_OUT - (win.x + 12);
  const w = Math.max(0, Math.round(Math.min(hero.height * 0.26, room)));
  const h = Math.round((w * 88) / 120);
  return { x: win.x + 12, y: ground - h, w, h };
}

/** How tall SCP-3199 stands by the times it has halved (mechanics/cage/foes/scp_3199.ts), of the first one's height. */
const HALVED = [1, 0.78, 0.6, 0.46] as const;

/** Each place's figure's size: its height beside the Beast's as the style stood it, and its reach (art.tsx). */
/** `low`: the next move of one that sits on the floor hangs lower with it (seat.ts); on a phone what is said by the cage would lie on it there. */
function sizesOf(m: AsHeld & Partial<Pick<Model, "told">>, low = true): ReadonlyMap<number, FigureSize> {
  const g = gameAt(pageObs(m));
  return new Map([
    ...(deskWaits(m) ? [[DESK, sizeOf(BOSSES_LATER.enemies.terminal, g)] as const] : []),
    ...placesOf(m).map((x) => {
      const line = lineNow(m, x.uid), halved = line?.foe?.halved ?? 0;
      const own = sizeOf(x.enemy, g), whole = low && isSeated(x.enemy, line) ? { ...own, air: -SEAT_LOW } : own, size = halved === 0 ? whole : { ...whole, scale: whole.scale * HALVED[halved]!, keep: false, ...(halved === HALVED.length - 1 ? { heaps: 3 } : { heaps: 2, marks: 2 }) };
      const grows = GROWS[keyOf(x.enemy)], k = grown(line, x.enemy, g);
      // As wide in the row as it was, and the room at its right for the largest it gets, so no other moves over for it.
      return [x.uid, grows === undefined ? size : { ...size, scale: size.scale * k, reach: size.reach / k, right: ((size.right ?? size.reach) * grows.most) / k }] as const;
    }),
  ]);
}

/**
 * Ruth's desk in SCP-3125's room, by the uid it has in the layout: the computer stands on it with nobody there from the
 * first fight's beginning (2026-12-23, and 25, as asked), and it is hers once she has run in (skin/scp_3125.ts `terminal`).
 * Regression: she, her desk, her stool and her laptop were all there in the same moment, out of nothing.
 */
export const DESK = -1;
export const RUTH_ART = "enemy/beast_a3_ruth";
const deskWaits = (m: Pick<Model, "obs" | "shown" | "view">): boolean => cageOf(pageObs(m))?.gate?.computer !== undefined && !placesOf(m).some((x) => x.enemy === BOSSES_LATER.enemies.terminal);

/**
 * What stands bigger as his cards make it push harder (2026-12-22): `by` of its height for each `push` more, over `from`,
 * up to `most`. SCP-610's heap; and the Wrong Copy, a head under him as it walks out, a clear step up for each
 * card it has copied, and as tall as he is with three.
 */
const GROWS: Readonly<Record<string, { readonly push: number; readonly by: number; readonly from: number; readonly most: number }>> = { rats: { push: SWELL, by: 0.08, from: 1, most: 1.4 }, copy: { push: LEARNS, by: 0.1, from: 0.8, most: 1.1 } };
const grown = (x: CageThing | null, enemy: string, g: Game): number => {
  const grows = GROWS[keyOf(enemy)];
  if (x === null || grows === undefined) return grows?.from ?? 1;
  return Math.min(grows.most, grows.from + (grows.by * Math.max(0, x.push - x.panic - (thingDataOf(g, enemy)?.push ?? x.push))) / grows.push);
};

/** The fallen on the page's floor (shape.tsx `BeastObs.fallen`): the presented observation's, the room the page draws. */
export const fallenOf = (m: Pick<Model, "obs" | "shown">): readonly Fallen[] => pageObs(m)?.fallen ?? [];

/**
 * Who has run into the cage once the step is over, as soon as the first of them runs; null while none does. The plates take
 * the row they end in then and stand still in it while the bodies run (2026-12-23, asked for so). Regression (filmed): with
 * several running at once the plates slid over each other for 1.6 s and none could be read.
 */
function runsTo(m: Pick<Model, "obs" | "shown" | "told">): readonly number[] | null {
  const ran = m.told?.ran ?? [];
  if (ran.length === 0) return null;
  const now = encounterOf(m.obs), here = now !== null && now.case.id === encounterOf(pageObs(m))?.case.id;
  return [...new Set([...ran, ...(here ? cageOf(m.obs)!.things.filter((x) => x.inCage).map((x) => x.uid) : [])])];
}
const onPhone = (l: FightLayout): l is PhoneFightLayout => "phone" in l;
/**
 * The fight `now` with its plates, its cage and whoever is in that already in the places they have once all have run in
 * (`last`). Regression (filmed, 2026-12-23): each that ran in had those in the cage laid out again, closer and smaller, and
 * they were moved before they had shrunk, so a spider's leg stood out through the left of the cage for the whole run-in.
 */
function inAtLast(now: FightLayout, last: FightLayout): FightLayout {
  const there = new Map(last.things.flatMap((t) => (t.stand === "cage" ? [[t.uid, t] as const] : [])));
  const things = now.things.map((t) => (t.stand === "cage" ? (there.get(t.uid) ?? t) : t));
  const settled = things.filter((t) => t.stand === "cage" && there.has(t.uid));
  const l = { ...now, lines: last.lines, cage: last.cage, things, stands: new Map([...now.stands, ...settled.map((t) => [t.figure, last.stands.get(t.figure)!] as const)]) };
  if (!onPhone(l) || !onPhone(last)) return l;
  return { ...l, phone: { ...l.phone, intents: new Map([...l.phone.intents, ...settled.map((t) => [t.uid, last.phone.intents.get(t.uid)!] as const)]) } } as FightLayout;
}
/**
 * What the plates do that is not in their places: they do not ride along with whoever runs in (the shell's `carryParts`).
 * Null most of the time.
 */
export function platesRule(m: Pick<Model, "told">): string | null {
  return (m.told?.ran.length ?? 0) === 0 ? null : '[data-plate-owner="enemy"]{translate:none!important}';
}

/**
 * The fight with whoever comes from the far end of the room as near as its steps have it (from-far.ts; 2026-12-24): its
 * figure and the signs over its head. Its plate stays at its home, as every plate does.
 */
function comesNearer(m: Model, l: FightLayout): FightLayout {
  const cage = turnShown(m)?.cage ?? cageOf(pageObs(m)), hero = l.stands.get(HERO)!;
  // It looks over his shoulder. On a phone his counts stand close over his head, so it stands under them, and its sign keeps clear of the card he holds.
  const room = { clear: hero.feet.x + 0.14 * hero.height, past: l.cage.x + l.cage.w, ...(onPhone(l) ? { top: l.counts.y + l.counts.h + 1, left: heldFace(l).x + heldFace(l).w + PHONE_GAP, sign: { w: 92, h: PHONE_INTENT_H } } : { top: l.stage.y + HEAD, left: 0, sign: { w: 112, h: INTENT_H } }) };
  let to = l;
  for (const t of l.things) {
    const x = lineOf(cage, t.uid), steps = t.stand !== "loose" ? null : blowOn(x, m.told) === "over" ? FAR : stepsOf(x);
    const home = to.stands.get(t.figure)!, near = t.stand === "loose" ? neared(x, m.told) * home.height : 0;
    // SCP-173's sign goes with it; what it stands on is the scene's (`nearer`).
    if (near > 0) {
      to = { ...to, stands: new Map(to.stands).set(t.figure, { ...home, intent: { ...home.intent, x: home.intent.x - near } }) };
      const sign = onPhone(to) ? to.phone.intents.get(t.uid) : undefined;
      if (sign !== undefined && onPhone(to)) to = { ...to, phone: { ...to.phone, intents: new Map(to.phone.intents).set(t.uid, { ...sign, x: Math.round(sign.x - near) }) } } as FightLayout;
    }
    if (steps === null) continue;
    const s = stoodAt(steps, home, hero, room);
    to = { ...to, stands: new Map(to.stands).set(t.figure, s), things: to.things.map((x) => (x === t ? { ...x, box: { ...x.box, x: Math.round(s.feet.x - s.height * BOX_HALF), y: Math.round(s.feet.y - s.height), w: Math.round(2 * s.height * BOX_HALF), h: Math.round(s.height) } } : x)) };
    if (!onPhone(to)) continue;
    const at = to.phone.intents.get(t.uid)!;
    to = { ...to, phone: { ...to.phone, intents: new Map(to.phone.intents).set(t.uid, { ...at, x: Math.round(s.intent.x - at.w / 2), y: Math.round(s.intent.y - at.h) }) } } as FightLayout;
  }
  return to;
}

/** The layout of the model's fight in a dress (none: the whole page under a plain bar), or null off a fight. */
export function layoutWith(dress: Dress | null): LayoutOf {
  const lay = laidIn(dress);
  return (m, box) => {
    const home = lay(m, box) as FightLayout | null, stand = home && comesNearer(m, home);
    const he = changing(m), ends = runsTo(m);
    const l = stand === null || ends === null ? stand : inAtLast(stand, lay({ ...m, told: { ...m.told!, ran: ends } }, box) as FightLayout);
    // The cage is as tall as what is in it, and a boss's cell sets out as tall as it stood (`carriedOff`).
    if (l !== null && someRan(m)) return { ...l, stood: (lay({ ...m, view: null }, box) as FightLayout).cage };
    if (l !== null && carriedOff(m)) return { ...l, stood: (lay({ ...m, told: { ...m.told!, won: undefined } }, box) as FightLayout).cage };
    const own = ownWayOut(m);
    if (l !== null && own?.out === false) {
      if (!own.loose) return { ...l, stood: l.cage };
      const f = thingFigure(own.uid);
      const stood = cellBox({ stands: [l.stands.get(f)!], enemies: [BOSSES_LATER.enemies.doorman], g: gameAt(pageObs(m)) });
      return { ...l, stood, cells: [...l.cells, [f]], things: l.things.map((t) => (t.uid === own.uid ? { ...t, stand: "shut" as const } : t)) };
    }
    if (l === null || he === null) return l;
    // He changes where he stood, in the cell as it stood with him in it: it is as tall as what is in it.
    const stood = (layoutWith(dress)({ ...m, told: { ...m.told!, gate: "open" } }, box) as FightLayout).stood!;
    const f = thingFigure(he);
    const s = l.stands.get(f)!, line = l.lines.get(he);
    const by = stood.x + stood.w / 2 - s.feet.x;
    return { ...l, stood, stands: new Map(l.stands).set(f, { ...s, feet: { ...s.feet, x: s.feet.x + by }, intent: { ...s.intent, x: s.intent.x + by } }), lines: line === undefined ? l.lines : new Map(l.lines).set(he, { ...line, x: Math.max(l.stage.x, line.x + by) }) };
  };
}

/** Whether somebody comes in by the side door in this fight (content/hard.ts), whoever is in already. */
const doorRoom = (o: BeastObs): boolean => o.run.difficulty === "hard" && gameAt(o).content.cases[encounterOf(o)!.case.id]!.hardWaves !== undefined;

const laidIn = (dress: Dress | null): LayoutOf => {
  return (m, box) => {
    const o = pageObs(m);
    if (o === null || encounterOf(o) === null) return null;
    const roster = [...rosterOf(m).filter((uid) => uid !== unseen(m)), ...(deskWaits(m) ? [DESK] : [])];
    const aside = sceneAsideOf(gameAt(o), encounterOf(o)!.case.id as string);
    // His own door shuts on the Doorman where he stands, and nothing on the floor moves for it till he is out of that cell (`layoutWith`).
    const own = ownWayOut(m);
    const stays = own !== null && own.loose && !own.out ? own.uid : null;
    const input: LayoutInput = { box, framed: framedOf(dress, box), roster, sizes: sizesOf(m, box.form !== "phone"), stands: new Map(roster.map((uid) => [uid, uid === stays ? "loose" : standOf(m, uid)])), atDoor: atTheDoor(turnShown(m)?.cage ?? cageOf(o)), gap: (turnShown(m)?.cage ?? cageOf(o))?.gap, shut: lastShut(m) !== null, hasSideDoor: doorRoom(o), sideDoor: new Map(comersOf(m).flatMap((c) => (c.door ? [[c.into ?? c.uid, c.into === null ? "waits" : "in"] as const] : []))), cells: cellGroups(m).filter((c) => c.length > 0 && (stays === null || !c.includes(stays))), front: cageOf(o)?.things.find((x) => x.sits === true)?.uid, pairs: cageOf(o)?.pairs, oneHand: cageOf(o)?.oneHand, fallen: fallenOf(m), aside, ...(furnaceNow(m) === null ? {} : { furnace: true }), ...(encounterOf(o)!.case.id === GATES.chains ? { chains: true, leads: placesOf(m).find((x) => x.enemy === RISEN.chains)?.uid } : {}) };
    // A phone's box lays the same parts out for a finger (phone/fight.tsx).
    return box.form === "phone" ? phoneFightLayout(input) : layoutFrom(input);
  };
};

/**
 * The dress the game's pages stand in, for the stage and the layout. dress.tsx reads this file (the bar's height), so
 * this file cannot import the dress without a cycle that breaks whichever of the two loads second: fight.tsx, which
 * draws the page in that dress, hands it here as it loads (`stageDress`). Until then, none.
 */
let dressed: Dress | null = null;
export function stageDress(dress: Dress | null): void {
  dressed = dress;
}

/** How many blows a move over a thing's head is, for one whose count goes up as he plays (SCP-939). */
const bitesOf = (i: Pick<IntentView, "parts"> | null | undefined): number => (i?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.hits : 0), 0);

/** The contract's `layoutOf`: the layout in the game's own dress (handed in by fight.tsx), or null off a fight. */
export const layoutOf: LayoutOf = (m, box) => layoutWith(dressed)(m, box);

/** The layout the page and the stage draw: the contract's, as the fight's own type with the page's spots. */
export const fightLayout = (dress: Dress | null, m: Model, box: DesignBox): FightLayout | null => layoutWith(dress)(m, box) as FightLayout | null;

/**
 * What the stage stands now (Views.stage): the Beast facing right; each loose thing at its home and each thing in the
 * cage inside it, as fighters; each shut thing down in its cell at its home; the fallen lying on the floor as
 * bystanders. The backdrop is the case's. Null off a fight. `dress` is the window the page stands in, so the stage and
 * the page share one layout.
 */
export function sceneWith(dress: Dress | null): SceneOf {
  return (m, box): CagedScene | null => {
    const o = pageObs(m);
    const enc = encounterOf(o);
    const l = fightLayout(dress, m, box);
    if (o === null || enc === null || l === null) return null;
    const local = (p: Point): Point => ({ x: p.x - l.stage.x, y: p.y - l.stage.y });
    const enemyOf = new Map(placesOf(m).map((x) => [thingFigure(x.uid), x.enemy] as const));
    const hero = l.stands.get(HERO)!;
    const g = gameAt(o);
    const turn = turnShown(m);
    const held = m.play == null ? null : (turn?.previews[m.play] ?? null);
    // The Extra Dog sits as long as it will (its sign, mechanics/cage/foes/extra_dog.ts), and is on its feet once it will
    // not, and while a card is held that leaves it nobody (2026-12-23). Its home is as tall as it stands, so its next move
    // is over its head either way.
    const gotUp = (uid: number, enemy: string): boolean => keyOf(enemy) === "extra_dog" && turn !== null && !(held ?? turn).signs.some((x) => x.kind === "sits" && x.foe === uid);
    const now = (uid: number): CageThing | null => lineNow(m, uid);
    const room = roomNow(m);
    const bursting = (turn?.cage ?? cageOf(o))?.door.press === "burst" && m.told?.burst !== true && m.told?.shut === undefined;
    // Whom the Fox Shield hold: the next loose one behind them (mechanics/cage/foes/hands.ts). They let go while a card is held
    // that sends them in (2026-12-23).
    const heldBy = (uid: number): number | null => {
      const row = (turn?.cage ?? cageOf(o))?.things ?? [], at = row.findIndex((x) => x.uid === uid);
      const goes = m.play != null && m.obs?.turn?.previews[m.play]?.things[String(uid)]?.inCage === true;
      return at < 0 || goes || row[at]!.inCage || row[at]!.plain === true ? null : (row.slice(at + 1).find((x) => !x.inCage)?.uid ?? null);
    };
    // SCP-173 while his last card was aimed at it, or the card held is: his eyes stay on it (its-eye.ts `watches`; 2026-12-23).
    const looksAt = (x: CageThing): boolean => watches(x, held?.things[String(x.uid)], o?.out?.length ?? 0);
    const watched = (turn?.cage ?? cageOf(o))?.things.some(looksAt) === true;
    // What SCP-058 sees him with: an eye for each card of this turn that still reaches it, and the card held shuts one.
    const eyesOf = (uid: number): readonly Stance[] => {
      const finds = now(uid)?.foe?.finds;
      return finds === undefined ? [] : eyesShut(finds - Number(held !== null));
    };
    // How a thing stands for as long as its rule or its next move holds it so (skin/foe-acts.ts `STANCES`; 2026-12-22).
    const stanceOf = (uid: number, enemy: string): Stance | null => {
      const x = now(uid);
      if (x === null) return null;
      if (sleeps(room, uid)) return "sleeps";
      if (x.leans === true) return "leans";
      if (x.foe?.lostBy !== undefined) return x.inCage || x.foe.lostBy === "asked" ? null : x.foe.lostBy;
      const cage = (turn?.cage ?? cageOf(o))!;
      const row = cage.things;
      switch (keyOf(enemy)) {
        // The next card costs one of the hand, and his field takes it into his palm (palm.tsx).
        case "scp_173":
          return looksAt(x) ? "watched" : null;
        case "grey":
          return turn?.field?.by === uid && turn.field.next ? "asks" : null;
        // The script's last turn, from its close on: they are hardly there any more, and make no move.
        case "spider":
          return ((cage.gate?.stage === "script" && cage.gate.turn === LAST_TURN) || scriptNow(m)?.turn === LAST_TURN) && !inTheCage(m, uid) ? "thins" : !x.inCage ? null : bursting ? "shoves" : "penned";
        case "patient":
          return inTheCage(m, uid) ? "lies" : null;
        case "scp_3199":
          return x.foe?.egg === true ? "egg" : inTheCage(m, uid) ? "peers" : null;
        // He may aim no card now: Dr. Gears has a hand up, and SCP-9404 stands behind somebody else.
        case "head":
        case "hider":
          return x.foe?.shutsAim === true ? "order" : null;
        case "vents":
          return x.foe?.misses === true ? "hides" : null;
        case "kennel_dog":
          return dueOf(x) === null ? null : "listens";
        // It is a puddle from the card that breaks it until the one it runs in with.
        case "squonk":
          return dueOf(x) !== null ? "puddle" : !x.inCage ? null : bursting ? "shoves" : bodyKind("squonk") === "small" ? "penned" : null;
        case "scp_096":
          return x.inCage ? (bursting ? "shoves" : "huddles") : x.foe?.spent === true ? "seen" : "sobs";
        // The card held or being played is one it has seen before, so it scares it only half (mechanics/cage/foes/scp_2006.ts).
        case "scp_2006": {
          const card = m.aim ?? m.told?.plays;
          return x.inCage ? (bursting ? "shoves" : "huddles") : card != null && cage.seen?.includes(card) === true ? "seen_it" : null;
        }
        case "scp_914": {
          const move = enc.enemies.find((e) => e.uid === uid)?.intent;
          if (move == null || move.hesitate) return null;
          return move.name === EVEN && allOut(x.foe ?? {}) ? "even" : (DIAL[move.name] ?? null);
        }
        // It lies in the cage with its ears out over the top, and outside it a paw comes up and both ears go to him while a
        // card is held that it would hear (scp_939.ts).
        case "scp_939":
          return inTheCage(m, uid) ? "curls" : bitesOf(held?.things[String(uid)]?.move?.intent) > bitesOf(standing(m).find((e) => (e.uid as unknown as number) === uid)?.intent) ? "hears" : null;
        // It lies with its tail round it in there; and it is seen to grow back before he ends the turn (big/scp_682.ts).
        case "scp_682":
          return x.inCage ? (bursting ? "shoves" : "coiled") : standing(m).find((e) => (e.uid as unknown as number) === uid)?.intent?.name === GROWS_BACK.move ? "knits" : null;
        // They hold the next loose one behind them, and the bear whoever pushes hardest in there with it.
        case "hands":
          return heldBy(uid) !== null ? "holds" : null;
        case "bear":
          return x.inCage && row.some((y) => y !== x && y.inCage && y.marks.some((k) => k.id === "halved")) ? "hugs" : null;
        // It counts what is in the hand now.
        case "clerk":
        case "grub":
          return turn?.signs.some((s) => s.kind === "cuts" && s.foe === uid) === true ? "snaps" : null;
        // It has an eye on his hand while there is a card in it to copy.
        case "copy":
          return Object.values(turn?.previews ?? {}).some((p) => p.does.some((s) => s.kind === "copies" && s.foe === uid)) ? "apes" : null;
        // One more card, and the bars up are too few for it.
        case "rats":
          return x.inCage && cage.push + SWELL > cage.bars ? "strains" : null;
        // What he does next, on his body as well as over his head.
        case "gate_one":
        case "gate_two":
        case "gate_chains":
        case "gate_fire": {
          const next = standing(m).find((e) => (e.uid as unknown as number) === uid)?.intent;
          return x.inCage ? (bursting ? "shoves" : "penned") : next == null || next.hesitate ? null : (DOORMAN_READY[next.name] ?? null);
        }
        default:
          return !x.inCage ? null : bursting ? "shoves" : isPenned(bodyKind(keyOf(enemy))) ? "penned" : null;
      }
    };
    // What it wears of its rule beside how it stands, as a number or a thing on it (2026-12-24): your cards in the net, how loud
    // the dish will play you back, two fingers up, the line on whom it will pull out, the hammer up, no gas left.
    const wearsOf = (uid: number, enemy: string): readonly Stance[] => {
      const x = now(uid), signs = (held ?? turn)?.signs ?? [], ends = turn?.signs ?? [];
      if (x === null) return [];
      switch (keyOf(enemy)) {
        case "shoes":
          return x.foe?.misses === true ? ["unseen"] : [];
        // Another pose each turn, and nobody sees it move.
        case "tapper": {
          const n = (enc.turn - 1 + uid) % 4;
          return n === 0 ? [] : [`pose_${n as 1 | 2 | 3}`];
        }
        case "rats": {
          const n = Math.min(6, Math.round((x.pushed?.find((p) => p.by === null)?.n ?? 0) / SWELL));
          return ([1, 2, 3, 4, 5, 6] as const).filter((k) => k <= n).map((k) => `arm_${k}` as const);
        }
        case "gold":
          return x.inCage ? [] : ["has_card"];
        case "vents": {
          const n = Math.min(4, enc.turn);
          return n < 2 ? [] : [`sting_${n as 2 | 3 | 4}`];
        }
        case "white":
          return dueOf(x) === null ? [] : ["back_turned"];
        // A ring of sound before its ears for each bite of its next move, the one of the card held with them (big/scp_939.ts).
        case "scp_939": {
          const n = Math.min(5, bitesOf(held?.things[String(uid)]?.move?.intent ?? standing(m).find((e) => (e.uid as unknown as number) === uid)?.intent));
          return x.inCage ? [] : ([1, 2, 3, 4, 5] as const).filter((k) => k <= n).map((k) => `loud_${k}` as const);
        }
        case "security":
          return ([1, 2, 3, 4] as const).filter((n) => n <= (x.foe?.holds?.length ?? 0)).map((n) => `net_${n}` as const);
        case "typewriter":
        case "hawk": {
          const n = Math.min(5, ends.find((s) => s.kind === "types" && s.foe === uid)?.n ?? 0);
          return n < 1 ? [] : [`loud_${Math.max(1, Math.round(n)) as 1 | 2 | 3 | 4 | 5}`];
        }
        case "specimen":
        case "brass":
          return handUp(x) ? ["counts_two"] : [];
        case "storm_arm":
          return ends.some((s) => s.kind === "pulled" && s.foe === uid) ? ["has_line"] : [];
        // Its claw is between the bars, on whoever it will take back.
        case "crab":
          return ends.some((s) => s.kind === "pulled" && s.foe === uid) ? ["claw_in"] : [];
        // A size bigger for each throw it has brought back, with the card held as well.
        case "corgi": {
          const n = Math.min(4, (x.foe?.gathered ?? 0) + (held?.does.filter((s) => s.kind === "fetches" && s.foe === uid).length ?? 0) * FETCH.push);
          return n < 1 ? [] : [`grown_${n as 1 | 2 | 3 | 4}`];
        }
        // It holds your cage's door beside its own while the bars up would let it out in it.
        case "squid":
          return (held ?? turn)?.signs.some((s) => s.kind === "wearsDoor" && s.foe === uid) === true ? ["measures"] : [];
        // Its weapon is up for the next one in, while anybody else is loose who might be it.
        case "goat":
          return !x.inCage && (turn?.cage ?? cageOf(o))?.things.some((y) => y.uid !== uid && !y.inCage) === true ? ["shoulders"] : [];
        case "gate_guard":
          return !x.inCage && ((turn?.cage ?? cageOf(o))?.things.some((y) => y.inCage) === true || signs.some((s) => s.kind === "noBars")) ? ["shoulders"] : [];
        case "masked":
        case "snake":
          return x.foe?.spent === true ? ["spent_gas"] : [];
        // SCP-1779 is fatter after each meal, and only the first SCP-3586 has a tag round its ankle.
        case "lizard":
          return ([1, 2, 3] as const).filter((n) => n <= (x.foe?.ate?.push ?? 0) / 2).map((n) => `fed_${n}` as const);
        case "gull":
          return x.foe?.spent === true ? ["no_tag"] : [];
        // SCP-4743 is thinner once it has broken: in the cage by that, or out of it again.
        case "balloons":
          return x.out > 0 || (x.inCage && x.fright >= x.nerve) ? ["popped"] : [];
        default:
          return [];
      }
    };
    // How it stands while the move over its head will hit him as he ends the turn (skin/foe-acts.ts `READY`; 2026-12-22):
    // not one it hides, has lost or is shut in before, and not once its blow has landed.
    const readyOf = (uid: number, enemy: string, stand: ThingStand): Stance | null => {
      const move = standing(m).find((y) => (y.uid as unknown as number) === uid);
      if (move === undefined || move.intentHidden === true || move.intent === null || !strikesNow(move.intent) || move.justIn || room?.going?.includes(uid) === true) return null;
      if (m.told?.struck?.includes(thingFigure(uid)) === true || (stand === "cage" && caughtByEvery(m.obs?.turn ?? turn, uid))) return null;
      const ready = readyFor(keyOf(enemy), move.intent.name);
      // It is no taller than he is on a phone (`comesNearer`), so his shoulders are further up it and further to its left.
      return ready === "lays" && onPhone(l) ? "lays_by" : ready;
    };
    // How much harder O5's hits are by now: her lever is down by it.
    const harderBy = (uid: number): number => Number(standing(m).find((e) => (e.uid as unknown as number) === uid)?.statuses[COUNTED] ?? 0);
    // SCP-173 has come a step nearer to him for each move it made, as far as the room lets it (mechanics/cage/foes/scp_173.ts).
    const nearer = (uid: number, height: number): number => (uid === stood(m, GREY_MAN) ? hisStep(m) : neared(now(uid), m.told)) * height;
    // Its feet over its plate, where all it is drawn with is wider to one side of them (skin/reach.ts `CAST_FEET`).
    const onItsFeet = (p: Point, enemy: string, height: number): Point => ({ ...p, x: p.x - figureFeet(look.figureArt(enemy)) * height });
    // A heap of SCP-966 is off the floor while his next card misses it (mechanics/cage/foes/shoes.ts), loose or in the cage.
    const inAir = (uid: number, enemy: string): boolean => figureAir(look.figureArt(enemy)) > 0 && turn?.cage.things.find((x) => x.uid === uid)?.foe?.misses === true;
    const figures: StageFigure[] = [{ id: HERO, art: "hero", faces: "right", feet: local(hero.feet), height: hero.height, weight: "medium", kind: "fighter", dark: false }];
    if (ruthIsThere(pageObs(m))) {
      const { feet, height } = ruthStand(hero);
      figures.unshift({ id: RUTH_FIGURE, art: stanced(RUTH_ART, "behind"), faces: "left", feet: local(feet), height, weight: "small", kind: "bystander", dark: false });
    }
    // Only the things the presented view holds stand as fighters; the shut stay down in their cells.
    const loose = new Set(standing(m).map((e) => thingFigure(e.uid as unknown as number)));
    const dark = new Map(outOfTheDark(m));
    // The Doorman's second form is his first, changed.
    const own = ownWayOut(m);
    const he = changing(m);
    if (own !== null && he !== null) dark.set(he, own.uid);
    const shut = new Set(cagedOf(m).map((c) => thingFigure(c.uid)));
    const onWay = new Set(onTheirWay(m).map((x) => x.uid));
    // Which of those one door shut in it is: they go down one just after another (skin/foe-bodies.ts).
    const nth = (figure: FigureId): number => Math.max(0, (l.cells.find((c) => c.includes(figure)) ?? l.things.filter((x) => x.stand === "cage").map((x) => x.figure)).indexOf(figure));
    for (const t of l.things) {
      const s = l.stands.get(t.figure)!;
      if (t.uid === DESK) {
        figures.push({ id: t.figure, art: stanced(look.figureArt(BOSSES_LATER.enemies.terminal), "empty"), faces: "left", feet: local(s.feet), height: s.height, weight: "medium", kind: "bystander", dark: false });
        continue;
      }
      const enemy = enemyOf.get(t.figure) ?? "";
      if (own?.out === true && t.uid === own.uid) continue;
      // The front of his cell is off him: he stands in it as he was.
      if (m.told?.gate === "open" && t.uid === own?.uid) {
        figures.push({ id: t.figure, art: look.figureArt(enemy), faces: "left", feet: { ...local(s.feet), x: l.stood!.x - l.stage.x + l.stood!.w / 2 }, height: s.height, weight: weightOf(enemy, g), kind: "fighter", dark: false });
        continue;
      }
      // A shut thing is down in its cell; the door that wins the fight shuts it down where it stands in the cage.
      if (t.stand === "coming" && onWay.has(t.uid)) continue;
      if (t.stand === "coming") figures.splice(1, 0, { id: t.uid >= COMING_UID ? t.figure : expectedFigure(t.uid), art: look.figureArt(enemy), faces: "left", feet: onItsFeet(local(s.feet), enemy, s.height), height: s.height, weight: weightOf(enemy, g), kind: "waiting", dark: true });
      // His own cell has no gate standing open beside him, so he is in the middle of it; and nor has the cage once the last
      // door is shut, so its things are in its middle too, but for one that is never seen to move (SCP-1471). Regression (filmed, 2026-12-23): a leg stood out at its left.
      else if (t.stand === "shut" || (t.stand === "cage" && shut.has(t.figure))) figures.push({ id: t.figure, art: stanced(look.figureArt(enemy), shutAs(nth(t.figure))), faces: "left", feet: own?.uid === t.uid ? { ...local(s.feet), x: l.stood!.x - l.stage.x + l.stood!.w / 2 } : { ...local(s.feet), x: local(s.feet).x + (t.stand === "cage" && sizeOf(enemy, g).lies?.whole !== true ? ((1 - CAGE_BODY) / 2) * l.cage.w : 0) }, height: s.height, weight: weightOf(enemy, g), kind: "down", dark: false });
      else if (loose.has(t.figure) && thingDataOf(g, enemy)?.aside) {
        const hers = enemy === BOSSES_LATER.enemies.terminal;
        const prop: StageFigure = { id: t.figure, art: stanced(look.figureArt(enemy), hers && m.told?.ruth === "stands" ? "empty" : null), faces: "left", feet: local(s.feet), height: s.height, weight: "medium", kind: "bystander", dark: false, ...(hers ? { was: thingFigure(DESK) } : {}) };
        if (enemy === "beast_a3_portal") figures.splice(1, 0, prop);
        else figures.push(prop);
        // Ruth at it, or on her feet beside it while the two of them talk: drawn in the computer's own measure, so its place and height are hers.
        if (hers) figures.push({ id: RUTH_FIGURE, art: stanced(RUTH_ART, m.told?.ruth === "stands" ? "talks" : closing(m) !== null ? "over_key" : null), faces: "left", feet: local(s.feet), height: s.height, weight: "small", kind: "bystander", dark: false });
      } else if (loose.has(t.figure)) {
        const up = (t.stand === "loose" && gotUp(t.uid, enemy)) || inAir(t.uid, enemy);
        const art = stanced(up ? `${look.figureArt(enemy)}_up` : look.figureArt(enemy), stanceOf(t.uid, enemy), readyOf(t.uid, enemy, t.stand), ...keysOn(now(t.uid)?.ring), ...memoryOn(now(t.uid)?.foe?.memory), ...(keyOf(enemy) === "director" ? teethOn(harderBy(t.uid), HARDER) : []), ...inWall(now(t.uid)?.foe?.behind), ...eyesOf(t.uid), now(t.uid)?.foe?.halved === HALVED.length - 1 ? "tiny" : null, ...wearsOf(t.uid, enemy), ...(t.stand === "loose" && holdsPrize(m, t.uid) ? (["prized"] as const) : []), ...(t.back === true ? (["back_rank"] as const) : []));
        const was = dark.get(t.uid);
        const feet = t.stand === "loose" ? onItsFeet(local(s.feet), enemy, s.height) : local(s.feet);
        // Whoever comes from the far end of the room stands behind him and behind the cage.
        if (t.stand === "loose" && stepsOf(now(t.uid)) !== null) figures.unshift({ id: t.figure, art, faces: "left", feet, height: s.height, weight: weightOf(enemy, g), kind: "fighter", dark: false });
        else figures.push({ id: t.figure, art, faces: "left", feet: { x: feet.x - (t.stand === "loose" ? nearer(t.uid, s.height) : 0), y: feet.y }, height: s.height * (keyOf(enemy) === "extra_dog" && !up ? 0.8 : 1), weight: halvedWeight(weightOf(enemy, g), now(t.uid)?.foe?.halved), kind: "fighter", dark: enemy === GREY_MAN && unlit(m), ...(t.stand === "cage" && t.line !== undefined && t.line > 0 ? { line: t.line } : {}), ...(sleeps(room, t.uid) ? { comes: 0 } : {}), ...(was === undefined ? {} : { was: thingFigure(was) }) });
      }
    }
    // The box on the floor by the first who came for it, from when the card is played for as long as one of them is loose. There
    // is none in the fight after it, where one of them waited (You Won a House!).
    const forIt = (x: CageThing | null | undefined): boolean => x?.letIn === true && !x.marks.some((k) => k.id === "moved");
    const first = l.things.filter((t) => (t.stand === "loose" && forIt(now(t.uid))) || (m.told?.pizza === true && onWay.has(t.uid))).sort((a, b) => a.uid - b.uid)[0];
    if (first !== undefined) figures.push(pizzaBoxAt(l.stands.get(first.figure)!, first.uid, local));
    // The side door: shut in front of whoever waits at it, and open behind whoever has stepped in.
    const waiting = new Set(comersOf(m).flatMap((c) => (c.door && c.into === null ? [thingFigure(c.uid)] : [])));
    for (const d of l.doors) {
      const him = figures.findIndex((f) => d.id === `door:${f.id}`);
      const shuts = him >= 0 && waiting.has(figures[him]!.id);
      const id = figures[him]?.was ?? figures[him]?.id;
      if (id !== undefined) figures.splice(shuts ? him + 1 : 1, 0, { id: `door:${id}`, art: shuts ? SIDE_DOOR : stanced(SIDE_DOOR, "let_in"), faces: "left", feet: local(d.feet), height: d.height, weight: "heavy", kind: "bystander", dark: false });
    }
    figures.push(...fallenFigures(fallenOf(m), l));
    // SCP-2317 stands where the open cage does: before the backdrop, and the hand it hits with over all.
    // It is there from the moment its locks and its fingers are (fight.tsx `cageNow`). Regression (filmed, 2026-12-24): they held an empty cage for two and a half seconds.
    const inThere = turn?.cage ?? cageOf(o), came = cameIn(m).flatMap((e) => lineOf(cageOf(m.obs), e.uid as unknown as number) ?? []);
    const chained = ownStage() ? chainedNow(m, inThere === null || came.length === 0 ? inThere : { things: [...inThere.things, ...came] }) : null;
    const it = chained === null ? null : huge(chained, l.cage, "phone" in l ? PHONE_BAR : l.stage.y, { strains: (held ?? inThere)?.door.press === "burst" && m.told?.burst !== true, beside: l.things.some((t) => t.stand === "cage"), comes: comesUp(m) }, l.stage);
    if (it !== null) figures.push(it.it, it.hand);
    // Where the lock hangs that the Doorman throws, for his arm to reach (skin/lock-throw.ts).
    const thrower = chained?.flies === undefined ? undefined : l.stands.get(thingFigure(chained.flies.by));
    const throwing = thrower === undefined ? {} : { throws: fromHim(lockHangs(l.cage, chained!.flies!.lock, cageBow((held ?? inThere)?.door.press === "burst", m.told?.burst === true)), thrower) };
    // SCP-457 in the Doorman's furnace, from when he is out of his cell with it: where the page lays the arch out (furnace.tsx).
    const lit = ownStage() && l.furnace !== undefined && m.told?.gate !== "changes" ? furnaceNow(m) : null, arch = l.furnace;
    const fire: Fire457 | null = lit === null ? null : { fed: eaten(lit.of === null ? 0 : (now(lit.of)?.foe?.fire?.fed ?? 0)), strikes: lit.of !== null && m.told?.strikes === thingFigure(lit.of) ? firesFor(m.told.sends) : null, shut: lit.of === null, opens: m.told?.gate === "free" };
    if (fire !== null) figures.splice(1, 0, { id: IN_THE_FURNACE, art: BURNING, faces: "left", feet: local({ x: arch!.x + arch!.w / 2, y: arch!.y + arch!.h }), height: arch!.h, weight: "heavy", kind: "bystander", dark: false });
    const stored = cageOf(o)?.stored;
    if (stored !== undefined) figures.splice(1, 0, ...asleepInside(stored, { x: l.cage.x - l.stage.x, w: l.cage.w }, hero.feet.y - l.stage.y, hero.height));
    const aside = sceneAsideOf(g, enc.case.id as string);
    const at = l.stands.get(SCENE_FIGURE);
    // At the back, behind the things on the 2D stage, which draws in this order.
    if (aside !== null && at !== undefined) figures.splice(1, 0, { id: SCENE_FIGURE, art: aside.art, faces: "left", feet: local(at.feet), height: at.height, weight: "medium", kind: "bystander", dark: false });
    // The Doorman's own last door is as dark as a boss's, and nobody in the room stirs, but for what he fought by: that goes
    // with him (SCP-2317 back down, the fire in his furnace out).
    const ends = [...(it === null ? [] : [it.it.id, it.hand.id]), ...(fire === null ? [] : [IN_THE_FURNACE])];
    const hisLast = inForGood(m) === "still", shutLast = hisLast ? "boss" : lastShut(m);
    // SCP-1471 is not there while his camera is off (filming.tsx).
    const unseen = offFilm(m) ? cagedOf(m).filter((c) => c.enemy === SCP_1471).map((c) => thingFigure(c.uid)) : [];
    // He keeps doing it until the page that stands over this picture has come (room-behind.tsx): his act is over a frame
    // before. Regression (filmed 2026-12-23): in that frame his arm fell, and rose again as the page came.
    const won = m.told?.won === true ? wonAct(lastDoor(o), m.obs) : null;
    const cut = fightCut(m, l);
    // Built a turn before it is seen, so no frame waits for it.
    const gate = cageOf(o)?.gate;
    const close = closing(m);
    if (ownStage() && (close !== null || (gate?.stage === "script" && gate.turn >= LAST_TURN - 1))) figures.push({ id: ENTER_KEY.id, art: ENTER_KEY.art, faces: "left", ...enterStands(l.stage), weight: "medium", kind: "bystander", dark: false });
    const great = doorNow(m, enc.case.id as string);
    return { rect: l.stage, ...(great === null ? {} : { scenery: { door: great } }), ...(cut === null ? {} : { shot: cut.shot }), ...(hisLast ? { quiet: { alive: [], end: ends } } : close === null || close === "finger" ? {} : { quiet: { alive: [] } }), fight: enc.case.id as string, backdrop: look.backdrop(enc.case.id as string), figures: unseen.length === 0 ? figures : figures.filter((f) => !unseen.includes(f.id)), acting: null, bandTop: l.bandTop, cage: { x: l.cage.x - l.stage.x, w: l.cage.w }, doors: inThere?.pays.shut ?? [], nths: nthsOf(m), ...(it === null ? {} : { chains: { ...it.chains, ...throwing } }), ...(fire === null ? {} : { fire }), ...(won === null ? {} : { won }), ...(watched ? { gaze: true as const } : {}), ...(shutLast === null ? {} : { lights: shutLast === "boss" ? ("low" as const) : ("dim" as const) }) } satisfies CagedScene;
  };
}

/** The name over the door now (name-sign.tsx): the Grey Man's once a light is on him, any other boss's as his quiet has it. */
export function signNow(m: Pick<Model, "obs" | "shown" | "view" | "told">, kase: string): string | null {
  const here = standing(m).map((e) => e.enemy as string);
  return !unlit(m) && here.includes(GREY_MAN) ? HIS_SIGN : nameOver(m, kase, here);
}

/** Where the sign of SCP-3125's field stands: over the tear its limbs come out of (skin/whole-now.ts `THE_TEAR`). */
export const overItsEye = (stage: Rect): Point => ({ x: stage.x + stage.w / 2, y: stage.y + stage.h * 0.165 });

/** One the card held would let in, dark where it will stand: a figure of its own, so that whoever then comes walks in from the side everybody comes in from. */
export const expectedFigure = (uid: number): FigureId => `expected:${thingFigure(uid)}`;

/** Where the pizza box lies, in the heights of the first who came for it: how far before him, and how tall it is with its lid up. */
const PIZZA = { before: 0.42, tall: 0.42 };
const pizzaBoxAt = (s: Stand, uid: number, local: (p: Point) => Point): StageFigure => ({ id: `pizza:${uid}`, art: PIZZA_BOX, faces: "left", feet: ((p) => ({ x: p.x - PIZZA.before * s.height, y: p.y + 1 }))(local(s.feet)), height: PIZZA.tall * s.height, weight: "small", kind: "bystander", dark: false });

/** The cut the fight's stage stands in, while a scene of the last room's script is told (script-shots.ts), or null. */
export function fightCut(m: Model, l: Pick<FightLayout, "stage" | "stands" | "gapAt" | "window" | "counts">): Cut | null {
  if (!ownStage()) return null;
  // SCP-3125's second fight opens: the camera goes to its field's sign and then to him (last-opens.ts).
  const opens = m.told?.opens;
  if (opens !== undefined && levelOf(m.shell.settings.motion) !== "off") return { shot: opensShot(opens.on, l, "phone" in l ? 0.7 : 1, [...l.stands.keys()]), line: null };
  const at = placesOf(m).find((x) => x.enemy === AT_LAPTOP);
  return cutOf(m, l.stage, l.stands.get(HERO), at === undefined ? undefined : l.stands.get(thingFigure(at.uid)));
}

/**
 * Who sleeps in the cage under Shush Storage, behind whatever stands in it: those he shut in last fight side by side at
 * its back, down on their feet, and the intern lying in front of them. Woken, they are up and shove.
 */
function asleepInside(stored: NonNullable<CageView["stored"]>, cage: { readonly x: number; readonly w: number }, ground: number, tall: number): StageFigure[] {
  const still = { faces: "left", weight: "heavy", kind: "down", dark: false } as const;
  // Inside the bars, clear of the gate that stands open at their right.
  const each = (cage.w * 0.66) / stored.who.length;
  const back = stored.who.map((enemy, k): StageFigure => ({ ...still, id: `asleep:${k}`, art: stanced(look.figureArt(enemy), stored.push > 0 ? "shoves" : "sleeps"), feet: { x: cage.x + cage.w * 0.1 + (k + 0.5) * each, y: ground - tall * 0.05 }, height: tall * 0.34 }));
  // Alone he lies as long as the cage, on a phone too, where everybody else is small.
  return [...back, { ...still, id: "asleep:intern", art: ART.fallen("scientist"), feet: { x: cage.x + cage.w * 0.42, y: ground - tall * 0.04 }, height: stored.who.length === 0 ? cage.w * 0.2 : tall * 0.17 }];
}


/** How much smaller a figure stands for each share of the stage's height its feet are lifted toward the back. */
const BACK_SHRINK = 2.5;

/** A figure in the picture and not in the fight, as the layout keeps room for it: its art, size and lift toward the back. */
export type AsideSize = FigureSize & { readonly art: string; readonly lift: number };

/**
 * The case's Scene that acts, in the picture and not in the fight (beast cast-3d, 2026-12-20; ask A4-gate-porter): the
 * front gate's Porter (content/act3 `GATE_SCENE`), small and neat in the gateway at the back of the yard, his feet lifted
 * toward the back by the Scene's `at` (the layout stands him, `layoutFrom`). Regression: the gate's caption names him
 * "standing in the open gate", and the stage showed nobody there but SCP-3125's pale oval. Null for a case with no Scene
 * that acts, or one with no figure (art.tsx `SCENE_ART`).
 */
function sceneAsideOf(g: Game, caseId: string): AsideSize | null {
  const scene = (g.content.cases as Readonly<Record<string, { readonly scene?: { readonly name: string; readonly pattern: unknown; readonly at?: { readonly lift: number } } } | undefined>>)[caseId]?.scene;
  const art = scene?.pattern ? SCENE_ART[scene.name] : undefined;
  if (scene === undefined || art === undefined) return null;
  return { art, scale: figureScale(art), reach: figureReach(art), lift: scene.at?.lift ?? 0 };
}

/** The contract's `sceneOf`: the stage in the game's own dress (dress.tsx `DRESS`, handed in by fight.tsx). */
export const sceneOf: SceneOf = (m, box) => sceneWith(dressed)(m, box);

// ---- the hand ------------------------------------------------------------------------------------------------------------

/** How much larger the card that is up is, where the band has the height for it, and what it leaves free at the band's edge and foot. */
const UP_BY = 1.18, UP_CLEAR = { top: 5, foot: 4 } as const;

/** The card that is up, in the hand's px: how much larger it is, and where its top is. All of it stands in the hand's band, under what stands on the floor (2026-12-23). */
export function upIn(l: Pick<FightLayout, "size" | "window" | "bandTop" | "hand">): { readonly by: number; readonly y: number } {
  const band = l.window.y + l.window.h - l.bandTop;
  return { by: Math.min(UP_BY, (band - UP_CLEAR.top - UP_CLEAR.foot) / slotOf(l.size).h), y: l.bandTop + UP_CLEAR.top - l.hand.y };
}

/** The narrowest a hand card is drawn with its words. */
export const CARD_WHOLE_LEAST = 96;
/** So many cards at the most give of their width to stand side by side; more give a few px, and else lie one over the other at their size (asked for so, 2026-12-23). */
const SIDE_BY_SIDE = 7, GIVES = 8;
/** The least between two cards side by side: a row that has not the width gives of its gaps first, for a narrower card loses its picture to its words. */
const GAP_LEAST = 6;

/**
 * The hand's places in a row `room` wide (the shell's ui/hand/lay.ts): side by side with their words while that fits;
 * else one over the other, the same of each in sight, so that the one that is up, `up` wide, has its room at any place.
 */
export const handSlots = (count: number, room: number, slot: SlotSize = SLOT, up = Math.round(slot.w * UP_BY)): readonly HandSpot[] => layHand(Math.max(1, count), room, { h: slot.h, w: slot.w, whole: count > SIDE_BY_SIDE ? slot.w - GIVES : CARD_WHOLE_LEAST, gap: count > SIDE_BY_SIDE ? slot.gap : Math.max(GAP_LEAST, Math.min(slot.gap, Math.floor((room - count * slot.w) / Math.max(1, count - 1)))), raised: up });

/** A card in the hand as the page draws it: its face, whether it can be played now, and the pack's reason when not. */
export type HandCard = CardFaceView & { readonly uid: number; readonly playable: boolean; readonly why?: string | null };

/**
 * The hand and its piles as the replay has folded them (the presented view): a card leaves the hand when its discard
 * folds and a drawn card comes in when its draw folds. A card is faced from the newest observation, else the page's,
 * else the deck; it can be played only as the newest observation says.
 */
export function presentedHand(m: { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null }): { readonly hand: readonly HandCard[]; readonly draw: number | null; readonly discard: number | null; readonly played: number | null; readonly exhausted: number | null; readonly out: readonly HandCard[]; readonly box: readonly HandCard[] } | null {
  const page = encounterOf((m.shown ?? m.obs) as BeastObs | null);
  if (page === null) return null;
  const newest = encounterOf(m.obs as BeastObs | null);
  const v = m.view?.encounter ?? null;
  const faces = new Map<number, CardFaceView & { readonly uid: number }>();
  for (const c of (m.obs ?? m.shown)!.run.deck) faces.set(c.uid as unknown as number, c as CardFaceView & { readonly uid: number });
  for (const h of page.hand) faces.set(h.uid as unknown as number, h as unknown as CardFaceView & { readonly uid: number });
  for (const h of newest?.hand ?? []) faces.set(h.uid as unknown as number, h as unknown as CardFaceView & { readonly uid: number });
  // One on its way out of the hand is not in the newest any more, and goes as it stood there. Regression (filmed, 2026-12-23):
  // at END TURN the cards left went grey at once, and each came back in its colours as it was put away.
  const playable = new Map([...page.hand, ...(newest?.hand ?? [])].map((h) => [h.uid as unknown as number, { ok: h.playable, why: h.why }]));
  // Until the replay has folded the fight's start in, nothing is dealt.
  const uids = v === null ? [] : v.hand.map((h) => h.uid as unknown as number);
  const hand = uids.flatMap((uid) => {
    const f = faces.get(uid);
    const p = playable.get(uid);
    return f === undefined ? [] : [{ ...f, uid, playable: p?.ok ?? false, why: p?.why ?? null }];
  });
  // Before the fight's first turn has folded in, the piles are not dealt: their counts are not known, not 0.
  if (v === null || v.turn === 0) return { hand, draw: null, discard: null, played: null, exhausted: null, out: [], box: [] };
  // The cards played this turn lie in the discard pile until the turn ends (core `playedStaysOut`); the page draws them
  // in `played`. Both are read, the page's and the newest, so a card played or a turn being replayed keeps each
  // card in one pile only (shape.tsx `BeastObs.out`). A card counts as played from the moment it leaves the hand:
  // while its play is replayed it is in neither the hand nor a pile of the presented view.
  const out = new Set<number>([...((m.shown as BeastObs | null)?.out ?? []), ...((m.obs as BeastObs | null)?.out ?? [])]);
  const away = new Set<number>([...v.hand.map((h) => h.uid as unknown as number), ...drawPile(v).map((u) => u as unknown as number), ...v.exhausted.map((u) => u as unknown as number)]);
  const lying = [...out].filter((u) => !away.has(u));
  const inDiscard = v.discard.filter((u) => out.has(u as unknown as number)).length;
  // The cards out this turn, face up in the order played (2.2): each faced as the hand faces its cards.
  const still = (uids: readonly number[]): readonly HandCard[] =>
    uids.flatMap((uid) => {
      const f = faces.get(uid);
      return f === undefined ? [] : [{ ...f, uid, playable: false, why: null }];
    });
  // The cards in Wait For It's box and those a thing took lie in the chassis's exhausted zone, and the module says which
  // (core `standing`). One a thing took is drawn by that thing, not in the box (mechanics/cage/foes; 2026-12-22).
  const held = new Set([m.shown, m.obs].flatMap((o) => heldNow(o as BeastObs | null)));
  const boxed = new Set<number>([...(page.standing ?? []), ...(newest?.standing ?? [])].map((u) => u as unknown as number));
  // The turn's end puts Wait For It's cards in the box and takes them out in one step, so neither observation names them:
  // one that lies there while the step is replayed and is not used up after it is in the box.
  const gone = newest === null ? null : new Set(newest.exhausted.map((c) => c.uid as unknown as number));
  const inBox = v.exhausted.map((u) => u as unknown as number).filter((u) => boxed.has(u) || (gone !== null && !gone.has(u)));
  return { hand, draw: drawPile(v).length, discard: v.discard.length - inDiscard, played: lying.length, exhausted: v.exhausted.length - inBox.length, out: still(lying), box: still(inBox.filter((u) => !held.has(u))) };
}

/**
 * The draw pile, top first: the cards put back on top (core's window: a look's kept cards, Triple Dog Dare's card),
 * then the cards still unseen. Regression (the check of the look, 2026-12-20): the count and the drawer read the unseen
 * cards alone, so after Sneak Peek kept three the pile read 1 while it held 4, and after Sneak Peek+ kept all five it
 * read 0 with five cards on it.
 */
export const drawPile = (v: Pick<NonNullable<View["encounter"]>, "window" | "unseen">): readonly CardUid[] => [...v.window, ...v.unseen];

/**
 * The cards of the draw pile or the discard pile as the page shows the pile's count (`presentedHand`): the draw pile's
 * cards still to draw, those put back on top among them (`drawPile`), the discard pile's less the cards out this turn, which the played column draws. Each faced as the
 * deck faces it, in no order a draw could be read from (the drawer sorts them). Empty off a fight or before it is dealt.
 */
export function pileCards(m: { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null }, pile: "draw" | "discard"): readonly (CardFaceView & { readonly uid: number })[] {
  const v = m.view?.encounter ?? null;
  const o = m.obs ?? m.shown;
  if (v === null || v.turn === 0 || o === null || encounterOf((m.shown ?? m.obs) as BeastObs | null) === null) return [];
  const out = new Set<number>([...((m.shown as BeastObs | null)?.out ?? []), ...((m.obs as BeastObs | null)?.out ?? [])]);
  const uids = pile === "draw" ? drawPile(v).map((u) => u as unknown as number) : v.discard.map((u) => u as unknown as number).filter((u) => !out.has(u));
  const deck = new Map(o.run.deck.map((c) => [c.uid as unknown as number, c as CardFaceView & { readonly uid: number }]));
  return uids.flatMap((u) => {
    const c = deck.get(u);
    return c === undefined ? [] : [c];
  });
}

// ---- a card's face -------------------------------------------------------------------------------------------------------

/** The trophy that keeps one card of his hand as the turn ends, where he holds one; none beside one that keeps them all (Sticky Fingers). */
export const keeperOf = (o: BeastObs): { readonly relic: string; readonly name: string } | null => {
  const keeps = o.run.relics.flatMap((r) => (gameAt(o).content.relics[r.relic]?.passives.statics ?? []).flatMap((s) => (s.mod === "endOfTurnKeep" ? [{ r, all: s.which === "all" }] : [])));
  return keeps.some((k) => k.all) ? null : (keeps[0]?.r ?? null);
};

/** A card of his hand as it prints itself, where the numbers on it now are others: they are drawn in the colour of more or of less. */
function printedFace(o: Pick<Observation, "run"> | null, c: OfCard & Pick<CardFaceView, "text">): Pick<BeastFace, "was"> {
  const all = o === null ? undefined : (o as Partial<BeastObs>).numbers, def = defOf(o, c.card as string);
  if (o === null || all === undefined || def === null || c.uid === undefined || encounterOf(o as BeastObs)?.hand.every((h) => h.uid !== c.uid) !== false) return {};
  const numbers = all[String(c.uid)] ?? [], prints = cardPrinted(gameAt(o), def, c.tier, heldBy(o), numbers), text = prints === null ? null : aboutThis(o, c.uid, prints);
  // The deck's page says the same card's rule, not what it gives now.
  if (text === null || text === c.text || wordsNow(o, c, numbers) !== c.text) return {};
  const printed = loudSaid(gameAt(o), def, c.tier);
  return { was: { text, cost: printed === null || printed <= 0 ? null : printed, now: true } };
}

/** What is on one of his cards for this fight and no longer, for the drawers: a word to stand on it, and the whole of it (2026-12-22). Null for a card that is as it always was. */
export function forThisFight(o: Pick<Observation, "run"> | null, uid: number | undefined): { readonly tag: string; readonly line: string } | null {
  const made = madeHere(o, uid);
  if (made === undefined) return null;
  const said = [
    ...(made.gone === true ? ["gone"] : []),
    ...(made.copy === true ? ["a second one"] : []),
    ...(made.was === undefined ? [] : ["upgraded"]),
    ...(made.halved === undefined ? [] : [made.halved === 1 ? "half its numbers" : "less than half its numbers"]),
    ...(made.louder === undefined ? [] : [`Loud ${made.louder} more`]),
  ];
  return { tag: made.gone === true ? "GONE" : "THIS FIGHT", line: `For this fight: ${nameList(said)}.` };
}

/** What equal cards share, by which they stand once in a list with their count: the card, its tier, and what this fight made of it. */
export const likeOf = (o: Pick<Observation, "run"> | null, c: Pick<CardFaceView, "card" | "tier"> & { readonly uid: unknown }): string => `${c.card} ${c.tier} ${forThisFight(o, c.uid as number)?.line ?? ""}`;

/** A card's face at its tier, or null for Hard's junk, which has none, or one the pack lacks. */
export function faceDef(o: Pick<Observation, "run"> | null, c: OfCard) {
  const def = defOf(o, c.card as string);
  if (def === null || def.type === "junk") return null;
  return madeFace(c.tier > 0 ? def.upgraded : def.base, madeHere(o, c.uid));
}

/**
 * A card's Loud number at its tier (2.3: shown on the card as a speaker and a number): the one its own words say under
 * the run's trophies, or null for a quiet card, Hard's junk among them.
 * Regression (a first-time player, 2026-12-22): it was the number printed, so under Second Camera an aimed card's horn
 * said 1 and its words Loud 2. Hold It In's counts from 0 up, so its 0 is a number.
 */
export function loudNumber(o: Pick<Observation, "run"> | null, c: OfCard): number | null {
  const n = loudWorded(o, c);
  return n === null || (n <= 0 && !countsUp(o, c)) ? null : n;
}

/** Whether a card's Loud is what it has saved up in his hand (Hold It In). */
function countsUp(o: Pick<Observation, "run"> | null, c: OfCard): boolean {
  const face = faceDef(o, c);
  return face !== null && savesUp(face);
}

/** The Loud a card's words end on: 0 where they say it is quiet, null for one that says neither. */
function loudWorded(o: Pick<Observation, "run"> | null, c: OfCard): number | null {
  const def = defOf(o, c.card as string);
  return def === null ? null : loudSaid(gameAt(o), madeCard(def, madeHere(o, c.uid)), c.tier, o?.run.relics.map((r) => r.relic as string));
}

type InHand = Pick<CardFaceView, "card" | "tier"> & { readonly uid: number };
/** What is said now of a hand card's Loud, where that is not as its face prints it. */
function loudMade(o: BeastObs | null, h: InHand): AmountNow | undefined {
  const effect = faceDef(o, h)?.effect ?? [];
  return o?.numbers?.[String(h.uid)]?.find((a) => {
    const op = effect[a.op];
    return op?.op === "mech" && op.ev === "loud";
  });
}

/** A card in the hand's Loud as it stands now, where its words say another number now ("Loud 1 (2 now)"), else the one they print; null for none. */
export function loudNow(o: BeastObs | null, h: InHand): number | null {
  const made = loudMade(o, h);
  return made === undefined ? loudNumber(o, h) : made.n > 0 ? made.n : null;
}

/** The Loud a card in his hand would have now if nothing kept it quiet, and whether a Hold It In saves that up; undefined for one that nothing hushes. */
export function hushedNow(o: BeastObs | null, h: InHand): BeastFace["hushed"] {
  const made = loudMade(o, h);
  return made?.hushed === undefined ? undefined : { n: made.hushed, saved: made.saved === true };
}

/** Just a Rehearsal's: so many of the turn's cards, one more for each thing in the cage, and how much louder each. */
const BACK: WordGlyph = { glyph: "played", n: LEAST_BACK, and: { glyph: "played", n: 1, per: "cage", scaled: true }, more: { glyph: "loud", per: "played" } };
/**
 * Each cage word a face shows, as its glyph: the first act of a card names its glyph, and a narrow face draws the
 * numbers of up to three (`cardNumbers`). A word with no glyph of its own (the powers' rules) draws the power's mark;
 * a scaler's number is so much for each of what it counts (`per`), `n` one its words say and it carries
 * none, `plus` what its words say over its number, `and` is a second thing the word does, and `more` one that its number is for, where it has one.
 */
type WordGlyph = { readonly glyph: GlyphName; readonly per?: GlyphName; readonly bare?: true; readonly n?: number; readonly plus?: number; readonly as?: CardNumber["as"]; readonly and?: CardNumber; readonly more?: { readonly glyph: GlyphName; readonly per: GlyphName } };
const WORD_GLYPH: Readonly<Record<string, WordGlyph>> = {
  scare: { glyph: "scare" },
  scareLoose: { glyph: "scare" },
  scareByHype: { glyph: "scare", per: "hype" },
  scareByNoise: { glyph: "scare", per: "noise" },
  // Its number is a share of the push in percent (words.ts `shareOf`: 50 is "half the push"), drawn as the share.
  // Regression (G2 r2 p0, the first-timer 2, 2026-12-17): Peer Pressure's face read "50 x push", fifty times the push.
  scareByPush: { glyph: "scare", per: "push", as: "share" },
  scareByStatuses: { glyph: "scare", per: "mark" },
  doubleFright: { glyph: "scare", bare: true },
  rattle: { glyph: "scare", bare: true },
  bars: { glyph: "bars" },
  barsByPush: { glyph: "bars", bare: true },
  barsByClasses: { glyph: "bars" },
  double: { glyph: "bars", bare: true },
  blockByBars: { glyph: "block", per: "bars", as: "every" },
  cooldown: { glyph: "block", per: "hype" },
  hype: { glyph: "hype" },
  // A loose thing and one that gives Hype have no glyph to count by: their number shows where it is known, in a fight.
  hypeByLoose: { glyph: "hype", per: "loose" },
  hypeByCamera: { glyph: "hype", bare: true },
  trend: { glyph: "hype" },
  hypeByHits: { glyph: "hype", per: "hit" },
  hypeHolds: { glyph: "hold", bare: true },
  doubleHype: { glyph: "hype", bare: true },
  draw: { glyph: "draw" },
  drawByHeads: { glyph: "draw", per: "cage" },
  // The answer the owner asked to see (LN153): its own glyph, alone where it takes all the panic (its number is 0). Duck
  // leaves half (LN743), and its half stands beside the glyph.
  calm: { glyph: "calm", per: "push", as: "share" },
  barsByCalm: { glyph: "bars", per: "push", as: "share" },
  drawByCalm: { glyph: "draw", per: "push", as: "every" },
  spook: { glyph: "spooked", bare: true },
  star: { glyph: "starstruck", bare: true },
  prize: { glyph: "gift", bare: true },
  runNow: { glyph: "runs", bare: true },
  shutNow: { glyph: "shut", bare: true },
  lockOne: { glyph: "cell", bare: true },
  scaffold: { glyph: "power", bare: true },
  echo: { glyph: "power", bare: true },
  wild: { glyph: "power", bare: true },
  amp: { glyph: "power", bare: true },
  megaphone: { glyph: "power", bare: true },
  // It lands once anyway, and its words say the whole ("three times over").
  // This and Wall of Sound count each card's own Loud as it is played, and not the turn's so far, whose sign is `noise`.
  louder: { glyph: "scare", per: "loud", plus: 1 },
  wall: { glyph: "bars", per: "loud" },
  // The pool's words (A3 r1 and r2; mechanics/types.ts `POOL_WORDS`), each on the glyph of what it gives or counts. A
  // word that only takes a mark off draws nothing here, and its card's words say it.
  scareByStar: { glyph: "scare", per: "starstruck" },
  // The aims family's (2026-12-22): a card that hits more than once shows its hit and how many (`actsOf`).
  scareByAims: { glyph: "scare", per: "aimed" },
  hypeByMarks: { glyph: "hype", per: "mark" },
  scareByLost: { glyph: "scare", per: "counted" },
  prizeBack: { glyph: "gift", bare: true, and: { glyph: "scare", n: null, per: "hit" } },
  scareByStars: { glyph: "scare", per: "starstruck" },
  scareByBlow: { glyph: "scare", per: "hit" },
  hushNext: { glyph: "quiet", bare: true },
  // Hold It In: the others are quiet.
  saves: { glyph: "quiet", bare: true },
  hypeByNoise: { glyph: "hype", per: "noise", as: "share" },
  premiere: { glyph: "scare", per: "hype" },
  mosh: { glyph: "scare", per: "push", as: "share" },
  calmAfter: { glyph: "calm", bare: true },
  catcher: { glyph: "health", as: "cost" },
  blockByHeads: { glyph: "block", per: "cage" },
  hypeByHeads: { glyph: "hype", per: "cage" },
  barsByHeads: { glyph: "bars", per: "cage" },
  scareClass: { glyph: "scare" },
  passBoth: { glyph: "scare", bare: true },
  scareRun: { glyph: "scare" },
  scareRunUp: { glyph: "scare" },
  scareByLoose: { glyph: "scare", per: "loose" },
  scareByShut: { glyph: "scare", per: "cage" },
  shutFit: { glyph: "shut", bare: true },
  blockToBars: { glyph: "bars", per: "block", as: "share" },
  // Brace Yourself: each Block a bar, for the door.
  blockHolds: { glyph: "bars", per: "block", n: 1 },
  brawl: { glyph: "push", bare: true },
  drawByCells: { glyph: "draw", per: "cell" },
  barsByOut: { glyph: "bars", per: "push" },
  barsByDrew: { glyph: "bars", per: "draw" },
  barsByCaught: { glyph: "bars", per: "cell", as: "every" },
  barsByCaughtAgain: { glyph: "bars", per: "cell", as: "every", and: { glyph: "bars", n: null, per: "cell" } },
  scareByUsed: { glyph: "scare", per: "exhausted" },
  barsByUsed: { glyph: "bars", per: "exhausted" },
  scareLooseByUsed: { glyph: "scare", per: "exhausted" },
  blockByUsed: { glyph: "block", per: "exhausted" },
  // Down the Chute: he draws what he gives, and how many he chooses, so its glyph stands with no number.
  drawByGiven: { glyph: "draw", bare: true },
  giveAll: { glyph: "exhausted", bare: true },
  clearName: { glyph: "block", per: "exhausted" },
  // The words that read this turn and this hand (2026-12-22): a count with no glyph of its own is said by its number now.
  scareByTurns: { glyph: "scare", per: "days" },
  scareFirst: { glyph: "scare" },
  scareByDrawn: { glyph: "scare", per: "draw" },
  barsByDrawn: { glyph: "bars", per: "draw" },
  barsNext: { glyph: "bars" },
  barsAfter: { glyph: "bars" },
  blockByPlays: { glyph: "block", per: "played" },
  barsByPlays: { glyph: "bars", per: "played" },
  quietTwice: { glyph: "played", per: "quiet", n: 2 },
  trade: { glyph: "discard", bare: true },
  drawTraded: { glyph: "draw", per: "discard", n: 1 },
  barsByTraded: { glyph: "bars", per: "discard" },
  // Nobody he leaves alone hits him.
  leftAlone: { glyph: "block", bare: true, and: { glyph: "hit", n: 0 } },
  hypeByLeft: { glyph: "hype", per: "deck" },
  blockByLeft: { glyph: "block", per: "deck" },
  leftBack: { glyph: "box", bare: true },
  // The prices of five cards that draw (as asked, 2026-12-27). Sneak Peek's, a card fewer next turn, has no glyph: its words say it, and the draw pile while it is held.
  backByHeads: BACK,
  betterByHeads: BACK,
  rile: { glyph: "cornered" },
  giveMoney: { glyph: "prize", as: "cost" },
  payIn: { glyph: "prize", per: "scare", as: "every", and: { glyph: "runs", n: null } },
  // FREE PIZZA!: how many come in, and one more for each thing in the cage.
  letIn: { glyph: "loose" },
  letInByHeads: { glyph: "loose", per: "cage" },
  // The pool's powers, each the power's mark, as the probe's are.
  drawMore: { glyph: "power", bare: true },
  stream: { glyph: "power", bare: true },
  hypeBlock: { glyph: "power", bare: true },
  hypeLoud: { glyph: "power", bare: true },
  stack: { glyph: "power", bare: true },
  haunt: { glyph: "power", bare: true },
  contagion: { glyph: "power", bare: true },
  creepGrows: { glyph: "power", bare: true },
  creepGrowsNow: { glyph: "power", bare: true },
  doubleTick: { glyph: "power", bare: true },
  barsOnRun: { glyph: "power", bare: true },
  barsUp: { glyph: "power", bare: true },
  giveaway: { glyph: "power", bare: true },
  // The clean break's (2026-12-22).
  soothe: { glyph: "calm", bare: true },
  sootheRoom: { glyph: "calm", bare: true, and: { glyph: "push", n: 50, as: "share" } },
  barsByClean: { glyph: "bars", per: "cage" },
  blockByCalm: { glyph: "block", per: "push" },
  edge: { glyph: "oneShort", bare: true },
  hauntTwo: { glyph: "power", bare: true },
  scareByCreep: { glyph: "scare", per: "creeped", as: "share" },
  tickNow: { glyph: "scare", per: "creeped", as: "share" },
  // The marks a thing wears (shape.tsx `FAMILY_GLYPH`). Regression (a fresh player, 2026-12-23): they drew nothing, so
  // Ghost Story, Night Terrors, Cold Spot and four more stood in the deck's list with no sign at all.
  creep: { glyph: "creeped" },
  creepLoose: { glyph: "creeped" },
  eitherSide: { glyph: "creeped" },
  creepByQuiet: { glyph: "creeped", per: "quiet", as: "every" },
  creepLooseByNoise: { glyph: "creeped", per: "noise", as: "share" },
  alone: { glyph: "scare" },
  creepByFright: { glyph: "creeped", per: "scare", as: "share" },
  doubleCreep: { glyph: "creeped", bare: true },
  doubleCreepLoose: { glyph: "creeped", bare: true },
  copyCreep: { glyph: "creeped", per: "creeped", as: "share" },
  blockByCreep: { glyph: "block", per: "creeped", as: "share" },
  jitter: { glyph: "jittery" },
  jitterLoose: { glyph: "jittery" },
  onCamera: { glyph: "onCamera" },
  onCameraLoose: { glyph: "onCamera" },
  guest: { glyph: "guest", bare: true },
  scareByGuests: { glyph: "scare", per: "guest" },
  // Tug of War and Switcheroo (2026-12-24): what the loose push with stands as bars, and one runs in for another.
  tug: { glyph: "bars", per: "push", as: "share" },
  swap: { glyph: "runs", bare: true },
  swapNear: { glyph: "runs", bare: true },
  runAgain: { glyph: "runs", bare: true },
  // The three that open a page to pick from (2026-12-24): each card picked goes to his hand, as one drawn does.
  pickDraw: { glyph: "draw", per: "hype", as: "every" },
  pickUsed: { glyph: "draw" },
  pickNew: { glyph: "draw", n: 1 },
  pickNewBetter: { glyph: "draw", n: 1 },
  // The three door cards (2026-12-24): what is in the cage waits, one push alone counts, a burst frightens by the push.
  ajar: { glyph: "waits", bare: true },
  barsNextByHeads: { glyph: "bars", per: "cage" },
  jam: { glyph: "push", bare: true },
  jamLeast: { glyph: "push", bare: true },
  stampede: { glyph: "scare", per: "push", as: "share" },
  // Group Photo and You Won a House! (2026-12-24): whoever was shut in is in the cage again, and a thing moves out.
  stepBack: { glyph: "runs", bare: true },
  stepBackHalf: { glyph: "runs", bare: true, and: { glyph: "push", n: 50, as: "share" } },
  moveOut: { glyph: "house", bare: true },
  moveIn: { glyph: "house", bare: true, and: { glyph: "runs", n: null } },
  // Turn It Up: each card he plays after it is so much louder. Counted by the card, so it is not read as its own Loud beside it.
  loudUp: { glyph: "loud", per: "played" },
};

/**
 * A face's acts in order, each as its glyph and number: the cage's words, core's Block and its put-back, the dare's bet.
 * `now`: the numbers its counts make now, each in place of its rule, the floor's in it.
 */
function actsOf(face: { readonly effect: readonly Op[] }, now: readonly AmountNow[] = []): readonly CardNumber[] {
  const again = face.effect.flatMap((op, i) => (op.op === "mech" && op.ev === "aimAgain" ? [i] : []));
  // A card that hits more than once: its first hit's acts, each with how many times ("4×3"), or Peekaboo's as what they come to.
  const rises = risesOf(face.effect) !== null;
  if (again.length > 0) return actsOf({ effect: face.effect.slice(0, again[0]) }, now).map((x) => (rises ? x : { ...x, times: again.length + 1 }));
  return face.effect.flatMap((op: Op, i: number): CardNumber[] => {
    if (now.some((a) => a.floor === i)) return [];
    const made = now.find((a) => a.op === i);
    if (made !== undefined && op.op === "mech" && WORD_GLYPH[op.ev] !== undefined) return [{ glyph: WORD_GLYPH[op.ev]!.glyph, n: made.n, ...(made.was === undefined ? { now: true as const } : made.n === made.was ? {} : { by: made.n < made.was ? ("less" as const) : ("more" as const) }) }];
    if (op.op === "block") return [{ glyph: "block", n: (op as { readonly amount: number }).amount }];
    // A dare on a clean break or an empty hand names no head count: its number is money.
    if (op.op === "mech" && op.id === DARE) return typeof op.n !== "number" ? [] : [op.ev === "betTight" ? { glyph: "dare", n: op.n, per: "bars", as: "most" } : { glyph: "dare", n: op.ev === "betClean" || op.ev === "betEmpty" ? null : op.n }];
    if (op.op !== "mech") return [];
    const said = WORD_GLYPH[op.ev];
    if (said === undefined) return [];
    const n = said.n ?? (typeof op.n === "number" && op.n > 0 && said.bare !== true ? op.n + (said.plus ?? 0) : null);
    return [{ glyph: said.glyph, n, ...(said.per === undefined || n === null ? {} : { per: said.per, scaled: true }), ...(said.as === undefined || n === null ? {} : { as: said.as }) }, ...(said.and === undefined ? [] : [said.and]), ...(said.more === undefined || typeof op.n !== "number" || op.n <= 0 ? [] : [{ ...said.more, n: op.n, scaled: true }])];
  });
}

/**
 * What a card mainly does, as its face's glyph: its first act (it frightens, it puts bars up, it gives Block, it raises
 * Hype, it is a power, it dares), else its noise ("loud") or nothing ("quiet"). A card never played (Hard's junk) wears
 * the empty ring of a move lost: it does nothing, and it is not noise (round 1's lookers, 2026-12-11).
 */
export function cardGlyph(o: Pick<Observation, "run"> | null, c: OfCard): GlyphName {
  const face = faceDef(o, c);
  if (face === null) return "lost";
  return actsOf(face)[0]?.glyph ?? (loudNumber(o, c) === null ? "quiet" : "loud");
}

/**
 * What a card does, as the glyphs and numbers its rules print (at most three, in its rules' order): a narrow hand face
 * has no room for its rules, so it shows these; its Loud number is drawn apart. Regression (the first-timer, T7 r3,
 * 2026-12-12): at 1024 by 768 a hand of six showed each card's name, glyph and Loud chip and nothing else, so two cards
 * of bars wore one glyph and neither said how many.
 */
export function cardNumbers(o: Pick<Observation, "run"> | null, c: OfCard): readonly CardNumber[] {
  // Hard's junk wears the empty ring of a move lost where another's numbers stand: it does
  // nothing. Regression (G2 r2 p0, the first-timer 6, 2026-12-17): Buffering's face in the drawers was blank below its
  // picture, and read as a card whose words failed to draw.
  if (defOf(o, c.card as string)?.type === "junk") return [{ glyph: "lost", n: null }];
  const face = faceDef(o, c);
  return face === null ? [] : actsOf(shownFace(gameAt(o), face, o?.run.relics.map((r) => r.relic as string))).slice(0, 3);
}

/** The words of a card that put bars up as it is played, and those that change nothing of that. */
const BARS_NOW = /^bars(By\w+)?$/;
/** Whether all a card does is put bars up as it is played, so that where none go up it does nothing (mechanics/cage/foes/gate_guard.ts). */
export function onlyBars(o: Pick<Observation, "run"> | null, c: OfCard): boolean {
  const acts = (faceDef(o, c)?.effect ?? []).filter((op) => !(op.op === "mech" && (op.ev === "loud" || op.ev === "usedUpOn")));
  return loudNumber(o, c) === null && acts.length > 0 && acts.every((op) => op.op === "mech" && BARS_NOW.test(op.ev));
}

/**
 * What a card in the hand does now, as its narrow face, its spine or its tab shows it: a number its count makes now
 * stands in place of its rule ("18", not "6" and "3 for each Hype"), so it moves on the card as the count moves (the
 * cards round, 2026-12-22); every other number as `cardNumbers` gives it.
 */
export function handNumbers(o: BeastObs | null, h: Pick<CardFaceView, "card" | "tier"> & { readonly uid: number }): readonly CardNumber[] {
  const now = o?.numbers?.[String(h.uid)];
  const face = now === undefined ? null : faceDef(o, h);
  return face === null ? cardNumbers(o, h) : actsOf(shownFace(gameAt(o), face, heldBy(o!)), now).slice(0, 3);
}

/**
 * A number a narrow face shows: its glyph and number (null: a mark with none); a scaler's is so much for each `per`, or
 * as `as` says: "share", its number a share of `per` in percent ("half the push"); "every", one for every so much `per`
 * ("a card for every 4 Hype"); "most", its number or fewer of `per` (a bet on 2 bars to spare or fewer); "cost", what he may lose by it. `times`: how
 * many times the card does it. `now`: the number its count makes now, in a card of the hand; `by`: the number that lands
 * now in the printed one's place, more than that or less.
 */
export type CardNumber = { readonly glyph: GlyphName; readonly n: number | null; readonly per?: GlyphName; readonly scaled?: boolean; readonly as?: "share" | "every" | "most" | "cost"; readonly times?: number; readonly now?: true; readonly by?: "more" | "less" };

/** A share in percent as a face writes it: ½ for 50, ¾ for 75, ⅓ for 33 (an exact third, rules.ts `shareFloor`); a share with no fraction of its own, in percent. */
function shareMark(pct: number): string {
  const whole = Math.floor(pct / 100);
  const part = ({ 0: "", 25: "¼", 33: "⅓", 50: "½", 66: "⅔", 75: "¾" } as Readonly<Record<number, string>>)[pct % 100];
  return part === undefined ? `${pct}%` : `${whole === 0 && part !== "" ? "" : whole}${part}`;
}

/** What a face's number chip writes between its glyph and the `per` it counts: "3×", "½×", "1/4". */
export function chipNumber(x: CardNumber): string {
  if (x.n === null) return "";
  if (x.times !== undefined) return `${x.n}×${x.times}`;
  if (x.as === "share") return `${shareMark(x.n)}×`;
  if (x.as === "every") return x.n === 1 ? "1×" : `1/${x.n}`;
  if (x.as === "most") return `≤${x.n}`;
  if (x.as === "cost") return `−${x.n}`;
  return x.scaled === true ? `${x.n}×` : String(x.n);
}

/** A dare card's bet on heads: the count its dare operation bets on, or null for a card that takes no dare or bets on what the door is and not on what it holds. */
export function betOf(o: Pick<Observation, "run"> | null, c: OfCard): number | null {
  const face = faceDef(o, c);
  const bet = face?.effect.find((op) => op.op === "mech" && op.id === DARE && op.ev === "bet") as { readonly n?: unknown } | undefined;
  return bet !== undefined && typeof bet.n === "number" ? bet.n : null;
}

/**
 * Which of the cage's picks a card in hand makes when played (T3-noise-count (3)): Last One In runs a loose thing in now,
 * A Hundred Days shuts the thing in the cage that pushes hardest in a cell of its own, There, There calms it, Cage Match sets the
 * hardest pushers in it on each other. The cage's view says which things each would take (`CageView.picks`), and the thing's line marks it while such a card is held or pointed at (cage.tsx
 * `picksOn`).
 */
export function pickOf(o: Pick<Observation, "run"> | null, c: OfCard): CardPick | null {
  const face = faceDef(o, c);
  if (face === null) return null;
  const ops = cageOps(face.effect);
  if (ops.some((x) => x.ev === "soothe" || x.ev === "sootheRoom")) return "soothe";
  const run = ops.find((x) => x.ev === "runNow");
  if (ops.some((x) => x.ev === "brawl")) return "brawl";
  return ops.some((x) => x.ev === "lockOne") ? "lockOne" : run === undefined ? null : run.n > 1 ? "runTwo" : "runNow";
}

/**
 * A card's kind as its face names it, in the game's words: a card that frightens is a scare, never an attack, in a game
 * that cages and never kills (LN12 (3), B5.22; the looker-rules, T7 r1 p1, 2026-12-11).
 */
export const KIND_WORD: Readonly<Record<string, string>> = { attack: "scare", skill: "skill", power: "power", junk: "junk" };

/**
 * The beast's face: the shell's, its Loud (null for none; `quiet`: its words say so, which junk's do not; `noiseIn`: the
 * number it frightens by has it in it; `hushed`: something keeps it quiet now, and `n` is the Loud it would have; `saves`: its
 * Loud is what it has saved up so far), and its pack card and tier (`id`, `tier`: kit/shell-things' CardFace fields,
 * by which the wiki finds a card's page `c:<id>` and its upgrades; wiki.tsx `upgradesFor`).
 */
export type BeastFace = CardFace & { readonly loud: number | null; readonly quiet?: boolean; readonly noiseIn?: ReturnType<typeof holdsNoise>; readonly hushed?: { readonly n: number; readonly saved: boolean } | undefined; readonly saves?: true; /** On a card offered: how many cards of the deck give what it counts. */ readonly inDeck?: InDeck; /** It lies in a look at the draw pile. */ readonly looked?: true; readonly id: string; readonly tier: number };

/**
 * A card's face as the shell's frame draws it: its Loud number, which the skin draws over its picture's corner (skin.tsx
 * `loudOver`), its picture where the style painted one for it, and what it mainly does as its glyph. It has no cost. An
 * offered card (no uid) takes the one given. `o` is the observation the card is shown in, for the run's tuning.
 */
export function faceOf(c: CardFaceView & { readonly uid?: number }, uid: number = c.uid ?? 0, o: Pick<Observation, "run"> | null = null): BeastFace {
  const { word, plus } = c.tierMark;
  const title = word !== null ? cardLabel(c) : `${c.name}${"+".repeat(Math.max(0, plus - 1))}`;
  // The Loud its count makes now, where the whole observation is given: a card in the hand of a fight.
  const here = o !== null && "screen" in o ? (o as BeastObs) : null;
  const loud = here !== null ? loudNow(here, { ...c, uid }) : loudNumber(o, c);
  const hushed = here === null ? undefined : hushedNow(here, { ...c, uid });
  return {
    uid,
    title,
    text: c.text,
    kind: KIND_WORD[c.type] ?? c.type,
    rarity: c.rarity,
    art: cardPicture(c.card as string),
    glyph: cardGlyph(o, { ...c, uid }),
    cost: null,
    loud,
    quiet: loud === null && loudWorded(o, { ...c, uid }) !== null,
    ...(hushed === undefined ? {} : { hushed }),
    ...(countsUp(o, { ...c, uid }) ? { saves: true as const } : {}),
    noiseIn: ((face) => (face === null ? null : holdsNoise(face)))(faceDef(o, c)),
    upgraded: plus > 0,
    id: c.card as string,
    tier: c.tier,
    ...printedFace(o, { ...c, uid }),
  };
}

/** A card made better as it is read against the card it was: the shell marks the words that are new on it, and the skin its Loud number (skin.tsx `Loud`). */
export const readAgainst = (up: BeastFace, was: BeastFace): BeastFace => ({ ...up, was: { text: was.text, cost: was.loud } });

// ---- a thing's statuses and its intent ------------------------------------------------------------------------------------

/** A status's words for its tooltip: the game's note on it, after its name ("Cornered: it got out ..." reads "It got out ..."). */
export function statusLine(id: string): string {
  const def = (game.statuses ?? []).find((d) => d.id === id);
  if (def === undefined) return id;
  const note = def.note ?? def.name;
  const cut = note.startsWith(`${def.name}: `) ? note.slice(def.name.length + 2) : note;
  // One stop at its end: a note that ends on its own (Starstruck's, Counted's) took a second (the phone unit's second
  // player, 2026-12-19: "..").
  const said = `${cut.charAt(0).toUpperCase()}${cut.slice(1)}`;
  return /[.!?]$/.test(said) ? said : `${said}.`;
}

/** A status's name, for a tooltip's title. */
export const statusName = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

/**
 * A status by the glyph its chip is drawn with (`data-status`, which the truth check reads against the frames' facts):
 * the Counting Man's count, kept under the classic Grit key, is his count's; every other by its id.
 */
export const statusGlyph = (key: string): GlyphName => (key === COUNTED ? "counted" : key === BAG ? "deck" : (key as GlyphName));

/**
 * Each status a figure holds as a chip under it, by its glyph, with the game's note on it, its count drawn as the game's
 * words state it (`statusCounts`, LN229): a state on or off (Starstruck) its glyph alone, a hit's bonus what it adds.
 */
function statusChips(s: Statuses): StatusChip[] {
  const counts = (game.words?.statusCounts ?? {}) as Readonly<Record<string, "none" | "adds" | undefined>>;
  return (Object.keys(s) as (keyof Statuses)[]).flatMap((k) => {
    const n = s[k];
    if (n === 0) return [];
    const shown = counts[k as string];
    return [{ glyph: statusGlyph(k as string), n: Math.abs(n), tip: statusLine(k as string), ...(shown === undefined ? {} : { shown }) }];
  });
}

/**
 * Why a hit lands at its number, from the statuses on it now and those it will hold by then (core `ByThen`), each said as
 * part of the number already given, never as more on top of it: "It got out of your cage, so each of its hits is 4 harder."
 * Empty for a plain hit. Regression (round 1's lookers,
 * 2026-12-11): a thing's hit went 5, 3, 6 and 10 while its tooltip only ever said its number. And (a reader, 2026-12-26): what each
 * hit gains was told as if it were the times it got out, "350% harder" of one that hits half again as hard.
 */
export function hitWhy(byThen: readonly { readonly status: string; readonly on: string; readonly stacks: number }[], now: Readonly<Record<string, number>> = {}): string {
  // A status on it now (its chip under it) counts as much as one it will have by then: core's `byThen` lists only what the
  // screen does not show yet.
  const shown = Object.entries(now).filter(([k, n]) => n > 0 && !byThen.some((b) => b.on === "it" && b.status === k)).map(([status, stacks]) => ({ status, on: "it", stacks, shown: true }));
  const why = [...shown, ...byThen.map((b) => ({ ...b, shown: false }))].flatMap((b) => {
    if (b.on !== "it" || b.stacks <= 0) return [];
    const def = (game.statuses ?? []).find((d) => d.id === b.status);
    if (def === undefined || (def.behaviour !== "dealsLess" && def.behaviour !== "hitBonus")) return [];
    // Only Starstruck is a word of the cards', so what it does is its own explanation's; the rest are said by what they do (2026-12-23).
    if (def.behaviour === "dealsLess") return [`${b.shown ? "It's" : "By then it will be"} ${def.name}, so its hits land softer.`];
    if (b.status === CORNERED) return [`${b.shown ? "It got" : "By then it is"} out of your cage, so each of its hits is ${b.stacks} harder.`];
    if (b.status === BAG) return ["Every hit is harder for each card of your deck over the ones he lets in free."];
    const line = firstSentence(statusLine(b.status));
    return [b.shown ? line : `By then ${line.charAt(0).toLowerCase()}${line.slice(1)}`];
  });
  return why.join(" ");
}

/** Whether a move hits him as he ends the turn: with a blow, or with the lock the Doorman throws beside a wind-up. */
export const strikesNow = (i: IntentView | null): boolean => i !== null && !i.hesitate && i.parts.some((p) => (p.part === "hit" && p.perHit * p.hits > 0) || (p.part === "mech" && p.ev === "throws" && p.n > 0));

/** What SCP-939 has for him so far: a bite for each Loud card he has played this turn, or for his `breath` where that is more, which is there before he plays any. */
function bitesSoFar(each: number, hits: number, breath: number): string {
  if (breath > 0) return `and ${breath === 1 ? "once" : breath === 2 ? "twice" : `${numberWord(breath)} times`} at least, for it hears you breathe: ${hits * each} so far`;
  return hits === 0 ? "and you've played none" : hits === 1 ? "and you've played one" : `${hits * each} for the ${numberWord(hits)} you've played`;
}

/**
 * The hollow fist of a blow a thing winds up for. It is a hit next turn; one that comes a turn later still has two small
 * arrows after its number, for both guards of a room wore the same one (as asked, 2026-12-24). Regression (a player by
 * mouse, 2026-12-25): with no sign at all over it, SCP-4975 stood there alone for two turns and then hit for 15.
 */
const windsFor = (n: number, turns: 1 | 2, tip: string): IntentChip => ({ glyph: "winds", n, times: 1, later: true, ...(turns === 1 ? {} : { turns }), tip });

/**
 * One part of a thing's intent as its chips, with its own words (the move's name and what this part does): a blow, a
 * status, a word to the cage (a cut of the bars), Fright off itself, a call. The frames' facts read the intent from the
 * observation, so a part of any other kind (none of beast's things has one) is not drawn. Regression (2026-12-22):
 * SCP-682's sign went out while its next move was to grow back 15, since Fright off drew nothing. `waiting`: the line
 * behind the Doorman's doors (`CageView.waiting`), whose first All Doors Open lets in. Regression (the Hard tuning,
 * 2026-12-22): that part drew nothing, so no page said on the turn before that anyone was coming in.
 */
export function chipsOf(p: PartView, i: Pick<IntentView, "name" | "text">, now: Readonly<Record<string, number>> = {}, waiting: readonly string[] = []): IntentChip[] {
  const said = (line: string) => `${i.name}: ${line}.`;
  switch (p.part) {
    case "hit": {
      const why = hitWhy(p.byThen as readonly { readonly status: string; readonly on: string; readonly stacks: number }[], now);
      // With its reasons, the number is said as the whole of it ("in all"); several hits say their sum as the whole.
      const all = why === "" ? "" : " in all";
      // One for each Loud card of the turn (SCP-939): what one costs stands there from none on, and the count goes up as he plays.
      if (p.flags?.includes(EACH_LOUD) === true)
        return [{ glyph: "hit", n: p.perHit, times: p.hits, per: "loud", tip: `${said(`it hits you for ${p.perHit} for each Loud card you play this turn, ${bitesSoFar(p.perHit, p.hits, breathIn(p.flags))}`)}${why === "" ? "" : ` ${why}`}` }];
      // SCP-1471's lands once it is right behind him: dashed till then, as a hit that is not this turn's is, and full on its last step, as asked (2026-12-24).
      if (p.flags?.includes(BEHIND) === true)
        return [{ glyph: "hit", n: p.perHit, times: 1, ...(p.hits === 0 ? { later: true } : {}), tip: `${said(p.hits === 0 ? `once it is right behind you, it hits you for ${p.perHit}` : `it is right behind you, and your next card or the end of your turn brings ${p.perHit}`)}${why === "" ? "" : ` ${why}`}` }];
      // A hit that is not coming at all: Cardboard Box's turn (mechanics/cage/this-turn.ts).
      if (p.hits === 0) return [{ glyph: "hit", n: 0, times: 1, tip: said("it doesn't hit you this turn") }];
      // What it gains by getting out is in the number before it is out, so the sign it then wears stands beside it. Regression (a player, 2026-12-27): a fist went
      // from 4 to 6 as its thing was driven into the cage, and nothing in sight said why.
      const outBy = p.byThen.some((b) => b.on === "it" && String(b.status) === CORNERED && b.stacks > 0);
      return [{ glyph: "hit", n: p.perHit, times: p.hits, ...(outBy ? { ends: statusGlyph(CORNERED) } : {}), tip: `${said(p.hits > 1 ? `it hits you ${p.hits} times, for ${p.perHit} each${all === "" ? "" : `: ${p.hits * p.perHit} in all`}` : `it hits you for ${p.perHit}${all}`)}${why === "" ? "" : ` ${why}`}` }];
    }
    case "status": {
      // What the status does, said with it: its note (round 1's looker-rules, 2026-12-12).
      const note = (game.statuses ?? []).find((d) => d.id === p.status)?.note;
      const what = note === undefined ? "" : ` ${note.replace(/\.?$/, ".")}`;
      return [{ glyph: statusGlyph(p.status as string), n: p.stacks, times: 1, tip: `${said(`it gives ${p.on === "you" ? "you" : p.on === "self" ? "itself" : "each of them"} ${p.stacks} ${statusName(p.status as string)}`)}${what}` }];
    }
    case "mech":
      // A4 r3 (LN715): a spider entity's Derealizing says so, with its own glyph.
      if (p.ev === "fade") return [{ glyph: "fade", n: null, times: 1, tip: said(p.text.replace(/\.$/, "")) }];
      if (p.ev === "winds" || p.ev === "windsLong") return [windsFor(p.n, p.ev === "winds" ? 1 : 2, said(p.text.replace(/\.$/, "")))];
      // The lock he throws beside it is a hit of this turn's (mechanics/cage/foes/scp_2317.ts; 2026-12-24, as asked).
      if (p.ev === "throws") return p.n === 0 ? [] : [{ glyph: "hit", n: p.n, times: 1, tip: said(p.text.replace(/\.$/, "")) }];
      if (p.ev === "burn") return [{ glyph: "burst", n: null, times: 1, tip: said(p.text.replace(/\.$/, "")) }];
      if (p.ev === "swing") return [{ glyph: "swing", n: p.n, times: 1, tip: said(p.text.replace(/\.$/, "")) }];
      if (p.ev === "open") return waiting.length === 0 ? [] : [{ glyph: "call", n: null, times: 1, tip: said(`${waiting[0]!} comes in, unless ${numberWord(p.n)} things are out already`) }];
      if (p.ev === "lays" || p.ev === "hatches") return [{ glyph: p.ev, n: null, times: 1, tip: said(p.ev === "lays" ? "it lays an egg, and half of it goes into the egg" : "this egg hatches") }];
      return p.ev === "cut" ? [{ glyph: "cut", n: p.n, times: 1, tip: said(p.text.replace(/\.$/, "")) }] : p.ev === "call" ? [{ glyph: "call", n: null, times: 1, tip: said(p.text.replace(/\.$/, "")) }] : [];
    // Regression (2026-12-22): a move that only mends drew nothing, so SCP-914 stood on 1:1, the turn its rule is about, with no sign over it.
    case "mend":
      // The part's number is what it would take off now, so none while no Fright is on it.
      return [{ glyph: "mend", n: p.amount === 0 ? null : p.amount, times: 1, tip: said(p.amount === 0 ? "it takes Fright off itself, and has none on it now" : `it takes ${p.amount} Fright off itself`) }];
    case "arrives":
    case "call":
      // One is the sign itself, the one person in the door.
      return [{ glyph: "call", n: p.arrivals.length === 1 ? null : p.arrivals.length, times: 1, tip: said(`${p.arrivals.length === 1 ? "one more comes" : `${p.arrivals.length} more come`} in`) }];
    default:
      return [];
  }
}

/**
 * The sign over a thing while a card is held: the one it would have once the card is played (`ThingAfter.move`), drawn
 * fainter than a sign that stands; else its own, which a boss loses with the last letter of his name, whatever of the step is
 * still to be told (as asked, 2026-12-28).
 */
export function signAfter(m: Pick<Model, "obs" | "shown" | "told">, e: EnemyView, move: ThingAfter["move"], lost: LostBy): { readonly enemy: EnemyView; readonly lost: LostBy; readonly style: CSSProperties } {
  if (move !== undefined) return { enemy: { ...e, intent: move.intent, statuses: move.statuses }, lost: move.lost, style: { opacity: 0.7 } };
  const uid = e.uid as unknown as number;
  if (m.told?.air?.off !== true || cageOf(pageObs(m))?.air?.who.includes(uid) !== true) return { enemy: e, lost, style: {} };
  const then = pastTheName(m), now = encounterOf(then)?.enemies.find((x) => x.uid === e.uid);
  return now === undefined ? { enemy: { ...e, intent: e.intent === null ? null : { ...e.intent, hesitate: true } }, lost: "offAir", style: {} } : { enemy: { ...e, intent: now.intent }, lost: lostBy(lineOf(cageOf(then), uid)), style: {} };
}

const strikesNobody = (c: IntentChip): boolean => (c.glyph === "hit" || c.glyph === "winds") && c.n === 0 && !("per" in c && c.per !== undefined);

/**
 * The sign of an antimemetic field: a palm with a card's empty place while the next card costs nothing, and a
 * card in it, and how many, while it costs him one from his hand. With a card held or pointed at, it says so of that card.
 * Asked for so (2026-12-24), in both states and with "The next card you play costs you a card from your hand.": until then
 * it stood there only for the card that cost, and a player had to count. The Block a taken card is worth to him stands
 * beside it (SCP-3125, 2026-12-22), and its words say that he draws as many in their place where he does (Beast Mode). With no card held they
 * say too what one that brings him cards costs. Regression (a reader, 2026-12-26): "no other card" stood there with his last card in his hand, and that one drew.
 */
export function fieldChips(field: NonNullable<CageTurn["field"]>, pv: Pick<PlayPreview, "takes"> | null): readonly IntentChip[] {
  const n = pv === null ? field.next : pv.takes, block = field.block * n, costs = `${fieldCosts(n, field.anew, pv !== null)}${pv === null && field.drawn > 0 ? ` ${fieldDraws(field.drawn, n)}` : ""}`;
  const chip = n === 0 ? { glyph: "takesNone", n: null, times: 1, tip: costs } : { glyph: "takes", n, times: 1, tip: costs };
  return [chip, ...(block === 0 ? [] : [{ glyph: "block", n: block, times: 1, tip: fieldGives(n, block) }])];
}

/** The sign over a thing, with its field's beside its move where it has one (`fieldChips`); the room's own field stands elsewhere (last-signs.tsx). */
export function withTaken(over: Intent | null, turn: Pick<CageTurn, "field"> | null, uid: number, pv: Pick<PlayPreview, "takes"> | null): Intent | null {
  // A blow that does nothing to him has no fist (2026-12-24): one with a 0 stood over a squad about to shoot somebody else, and over a house the bars held would keep in.
  const i = over?.chips.some(strikesNobody) === true ? { ...over, chips: over.chips.filter((c) => !strikesNobody(c)) } : over;
  const field = turn?.field?.by === uid ? turn.field : null;
  return field === null ? i : { chips: [...(i?.chips ?? []), ...fieldChips(field, pv)], unread: i?.unread ?? false };
}

/** The sign over O5 while his Block is short of her move (2026-12-23): beside it, dashed, what every hit of hers after it then adds. `ends`: what the turn's end does (signs.tsx `endsHeld`). */
export function withHarder(i: Intent | null, ends: readonly FoeSign[], uid: number): Intent | null {
  const n = ends.reduce((sum, s) => sum + (s.kind === "harder" && "thing" in s.on && s.on.thing === uid ? (s.n ?? 0) : 0), 0);
  // What the Doorman winds up for has the card in it that burns now, and not the one that burns before he hits (mechanics/cage/foes/gate_fire.ts).
  if (i !== null && ends.some((s) => s.kind === "feeds" && s.foe === uid)) return { ...i, chips: i.chips.map((c) => (c.glyph === "winds" ? { ...c, tip: `${c.tip} The card that burns then adds to it.` } : c)) };
  return i === null || n === 0 ? i : { ...i, chips: [...i.chips, { glyph: "hit", n, times: 1, plus: true, later: true, tip: `Your Block is short of this move: every hit after it is ${n} harder.` }] };
}

/** What the cage chip says over a thing in the cage that every end of the turn shuts in. It said "never moves again" until 2026-12-23: the Fire Eater burns the last cell open. */
export const CAUGHT_TIP = "It's in the cage, and the door shuts on it as you end the turn.";
/** One in the cage whose door stays open (Foot in the Door, 2026-12-24). */
export const WAITS_TIP = "The door stays open, so it waits in the cage and makes no move.";
/** One in a cage that is short, with Stampede down (2026-12-24) or in Beast Mode (2026-12-25): a fist over it told a hit that does not come. */
export const OUT_TIP = "If the cage bursts as your turn ends, it gets out and makes no move.";
/** The same over the Doorman's first form, which no cell holds. Regression (2026-12-22): it said he was caught in a cell and never moved again, and the press brought in his second form. */
export const UNLOCKS_TIP = "He's in the cage, and the door shuts on him when you end the turn: he unlocks the cell and comes back changed.";

/**
 * A thing's intent as chips, each with its own words (synthesis 2.7): a thing in the cage that every end of the turn
 * shuts in (`caught`) shows the cage, since it never moves again; the unread stamp while it is hidden; one that loses its
 * next move (core's Hesitate) a move lost, and why (`lost`, the mark it wears for it: `lostTip`); else each part. Null
 * for a thing with none.
 */
export function intentOf(e: Pick<EnemyView, "intent" | "intentHidden"> & Partial<Pick<EnemyView, "statuses" | "enemy" | "justIn">>, caught: ReturnType<typeof caughtByEvery> = false, g: Game = game, waiting: readonly string[] = [], lost: LostBy = null): Intent | null {
  const i = intentSays(e, caught, g, waiting, lost);
  const name = e.enemy === undefined ? "" : g.content.enemies[e.enemy]!.name;
  return i === null ? null : { ...i, chips: i.chips.map((c) => ({ ...c, tip: asWho(name, c.tip) })) };
}

function intentSays(e: Parameters<typeof intentOf>[0], caught: ReturnType<typeof caughtByEvery>, g: Game, waiting: readonly string[], lost: LostBy): Intent | null {
  if (caught === "waits") return { chips: [{ glyph: "waits", n: null, times: 1, tip: WAITS_TIP }], unread: false };
  if (caught === "out") return { chips: [{ glyph: "lost", n: null, times: 1, tip: OUT_TIP }], unread: false };
  if (caught) return { chips: [e.enemy === actThreeThingId("gate_one") ? { glyph: "opensOwn", n: null, times: 1, tip: UNLOCKS_TIP } : { glyph: "cage", n: null, times: 1, tip: CAUGHT_TIP }], unread: false };
  if (e.intentHidden === true) return { chips: [], unread: true };
  const i = e.intent;
  if (i === null) return null;
  const data = e.enemy === undefined ? null : thingDataOf(g, e.enemy);
  if (!i.hesitate && lost !== null && typeof lost === "object" && "shoots" in lost) return { chips: [{ glyph: "scare", n: lost.shoots, times: 1, tip: lostTip(lost, 0) }], unread: false };
  if (i.hesitate && lost !== null && typeof lost === "object" && "asked" in lost) return { chips: [{ glyph: "winds", n: lost.asked, times: 1, later: true, tip: lostTip(lost, 0) }], unread: false };
  if (i.hesitate && lost !== null && typeof lost === "object" && "still" in lost) return { chips: [windsFor(lost.still, lost.turns, lostTip(lost, 0))], unread: false };
  if (i.hesitate) return { chips: [{ glyph: "lost", n: null, times: 1, tip: lostTip(lost, data?.counts ?? 0) }], unread: false };
  const now = (e.statuses ?? {}) as unknown as Readonly<Record<string, number>>;
  const chips = i.parts.flatMap((p) => chipsOf(p, i, now, waiting));
  // One that came in this turn makes its first move next turn, so its hit is dashed as every hit of next turn's is. Regression (played,
  // 2026-12-24): the gull a card had just brought stood in a cage that burst with a full fist, and never hit.
  return { chips: e.justIn === true ? chips.map(nextTurn) : chips, unread: false };
}

/**
 * The hit of one that came in during this turn of his: it sits this one out (core rule 54), so it wears the dashed fist of
 * a hit next turn. Regression (filmed, 2026-12-24): the two who came for FREE PIZZA! wore a full 4 each, and END TURN
 * said that nobody but the Grey Man hits.
 */
const nextTurn = (c: IntentChip): IntentChip => (c.glyph === "hit" ? { ...c, glyph: "winds", n: (c.n ?? 0) * c.times, times: 1, later: true, tip: `${c.tip} Not this turn, for it has only just come in.` } : c);

/**
 * A kind of thing's traits, each its name and what it says (core `TraitDef`), for its hover after its moves; null for a
 * kind with none. A4 r3, the fixer (2026-12-21; LN746): the content gave the antimemetic field, what A Hundred Days does
 * to the gate's things, the portal's words (LN699) and the door's cost as traits, and no page of the game drew a trait.
 */
export function traitsLine(enemy: string, g: Game = game): string | null {
  const traits = (g.content.enemies as Readonly<Record<string, EnemyDef | undefined>>)[enemy]?.traits ?? [];
  if (traits.length === 0) return null;
  return traits.map((t, i) => `${t.name}: ${t.says}${i < traits.length - 1 && !/[.!?]"?$/.test(t.says) ? "." : ""}`).join(" ");
}

/**
 * What wins SCP-3125's second fight, to open the terminal's note with; "" for any other thing. Regression (two players,
 * 2026-12-28): nothing on the page said how long that fight lasts, nor on its last turn that only END TURN was left.
 */
export function holdOut(enemy: string, cage: Pick<CageTurn["cage"], "gate"> | null): string {
  if (enemy !== BOSSES_LATER.enemies.terminal || cage?.gate?.stage !== "script") return "";
  const more = LAST_TURN - cage.gate.turn;
  return more <= 0 ? "You win as this turn ends." : `Hold out for this turn and ${more} more, and you win.`;
}

/** The most lines a thing's hover holds at 1728 (the coordinator, 2026-12-22): its name, these, and the line that keeps it open. */
export const HOVER_LINES = 10;
/** The words' width and size in a hover on a desk (the shell's Tip.tsx: 312 wide, its edges off). */
const HOVER = { w: 286, px: 14 } as const;
/** The most words a thing's hover says of itself: about 30 is meant, and none over 45 (the coordinator, 2026-12-23). */
const HOVER_WORDS = 40;
/** Whether a thing's words are few enough for its hover, and stand in its lines. */
export const hoverHolds = (words: string): boolean => words.split(" ").length <= HOVER_WORDS && wrap(words, HOVER.px, HOVER.w).lines <= HOVER_LINES - 2;

/** When a thing strikes that winds up for two turns, for its hover (as asked, 2026-12-24). Null for any other. */
function strikesLater(name: string, next: IntentView | null): string | null {
  const p = next === null || next.hesitate ? undefined : next.parts.find((x) => x.part === "mech" && x.ev === "windsLong");
  return p?.part === "mech" ? asWho(name, `It hits you for ${p.n} the turn after next.`) : null;
}

/**
 * What a thing's hover says of it, in the lines it has (`HOVER_LINES`): what its kind does (`stands`, fight.tsx
 * `figureLine`, which opens with what it asks of him), then its moves in order, or where they don't fit the next three;
 * in the cage none (`caught`). The rest is on its wiki page, a press away, and each sign says its own.
 * Regression (two first-time players at the front gate, 2026-12-22): pointing at the Doorman opened some 24 lines, the
 * owner's oldest complaint ("Too many words"). `asks`: whether `stands` opens with a rule of its own. `next`: its view, for its next move;
 * `loses`: that move where it loses it, which its view then does not name (mechanics/cage/words.ts `CageThing.loses`).
 */
export function hoverSays(t: { readonly enemy: string; readonly stands: string; readonly asks: boolean; readonly next: Pick<EnemyView, "intent" | "intentHidden">; readonly loses: CageThing["loses"] | undefined; readonly also?: string; readonly caught?: boolean }, g: Game = game): string {
  const def = (g.content.enemies as Readonly<Record<string, EnemyDef | undefined>>)[t.enemy];
  const whole = (parts: readonly (string | null)[]): string => parts.filter((p) => p !== null && p !== "").join(" ");
  if (def === undefined) return whole([t.also ?? null, t.stands]);
  const first = t.asks ? undefined : def.traits?.[0];
  // A move it hides is not told here.
  const shown = t.next.intentHidden === true ? null : t.next.intent;
  const next = shown?.hesitate !== true ? shown : t.loses === undefined ? null : { action: t.loses, hesitate: true };
  const [order, ahead] = t.caught === true ? [null, null] : [orderLine(g, t.enemy, next), aheadLine(g, t.enemy, next)];
  const rule = first === undefined ? null : `${first.name}: ${/[.!?]["”]?$/.test(first.says) ? first.says : `${first.says}.`}`;
  const short = first === undefined ? null : `${first.name}: ${firstSentence(first.says)}`;
  const strikes = t.caught === true ? null : strikesLater(def.name, shown);
  const ways = [[rule, order], [rule, ahead], [short, ahead], [short, null]].map(([r, m]) => whole([t.also ?? null, strikes, r ?? null, t.stands, m ?? null]));
  return ways.find(hoverHolds) ?? ways.at(-1)!;
}

/**
 * Whether every end of the turn offered now shuts a thing in (it is caught whatever he picks): its intent is the cage.
 * "waits" for one in the cage whose door stays open: it makes no move either, and waits there (Foot in the Door, 2026-12-24).
 * "out" for one that a burst lets out and stops (`EndOffer.stuns`), but for what no door holds, which comes at him.
 */
export function caughtByEvery(t: Pick<CageTurn, "ends" | "cage"> | null, uid: number): boolean | "waits" | "out" {
  if (t === null || t.ends.length === 0) return false;
  // Whoever sits in the cage all act (mechanics/cage/videos.ts) makes no move, in or out.
  if (t.cage.things.some((x) => x.uid === uid && x.sits === true)) return true;
  if (t.ends.every((e) => e.does === "open")) return "waits";
  if (t.ends.every((e) => e.caught.includes(uid))) return true;
  return t.cage.door.stays?.uid !== uid && t.ends.every((e) => e.caught.includes(uid) || (e.stuns === true && e.out.includes(uid))) && "out";
}

/** The presented numbers of the fight. */
type Presented = NonNullable<View["encounter"]>;

/** The Beast's plate: his health, his Block and his statuses, as the replay has folded them. */
export function heroPlate(o: Observation, enc: EncounterView, v: Presented | null, hp: number): PlateModel {
  return { figure: HERO, hp, maxHp: o.run.maxHp, block: v?.block ?? enc.block, owner: "hero", statuses: statusChips(v?.statuses ?? enc.statuses), intent: null };
}

/** A thing's enemy view as the replay has folded it: its nerve left, Block and statuses as the presented view holds them. */
export function enemyShown(e: EnemyView, v: Presented | null): EnemyView {
  const now = v?.enemies.find((x) => x.uid === e.uid);
  return now === undefined ? e : { ...e, hp: now.hp, block: now.block, statuses: now.statuses };
}

/**
 * A thing's line as the replay has folded it: its Fright from the nerve it has left in the presented view, and its panic
 * only while it is at its nerve (Fright past its nerve is only ever on a thing at its nerve: a replay that has folded a
 * burst's calm shows none). Regression (round 1's looker-screen, 2026-12-12): in a burst the moth's plate held the calm's
 * nerve with the panic the burst had already taken, "7/8" with "+3", for 2.2 s. Nor is it ever under none: SCP-3199 comes
 * in on Hard with half of it in its egg (2026-12-24), and the replay tells of the whole of it first.
 */
export function thingNow(x: CageThing, e: Pick<EnemyView, "hp"> | null): CageThing {
  if (e === null) return x;
  const panic = e.hp > 0 ? 0 : x.panic;
  return { ...x, fright: Math.max(0, x.nerve - e.hp) + panic, panic };
}
