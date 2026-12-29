// What the stage stands on a fight (packages/shell/src/game.ts `Views.stage`): the act's line under its night, the train
// heading left on its rail (the engine and tender, each flatcar's car in firing order, the caboose), Daisy on the
// footplate, and every foe still standing, where it stands now. One id per thing, stable while the fight stands
// (LN330): `engine`, `car:<n>` (its art the coupled card's car, `car_<kind>`, or a bare flatcar, `car_empty`),
// `caboose`, `hero`, `e<uid>`. A figure's `faces` sets the way it steps, lunges and walks in.
// Every figure faces left, so each walks in from the right, but a foe ahead, at the ground's left, which faces Daisy
// from the side of her it stands on, and is drawn so (art.tsx `drawnFacing`). The stage moves by beats alone (beats.tsx); this says only where each
// stands at rest.
//
// The stage stands on the title, the map and the fight, one stage across the three (StageTable.pages), so the train
// never stops between them (the owner's pitch, BRIEF 5.37: "tearing through the underworld"). What the land and the
// running gear read of the scene is `StageScene.scenery` (rail/scenery.ts): the act, the rail's row, how large the train
// is drawn, the Heat.

import { cardLabel } from "../../../packages/core/src/index.ts";
import type { DesignBox, FigureId, PageKind, Rect, StageFigure, StageScene, Weight } from "../../../packages/shell/src/game.ts";
import { aspectOf, figureId, hasOwnCar, isPainted } from "./art.tsx";
import type { Aspect, FoeSpot, LayoutInput, LtObs, LtView, Model, Spot, TrainLayout } from "./shape.tsx";
import type { DrawnTrain } from "./road.tsx";
import { BILL, NAILED, ridersOn, trainInFight, trainNow, trainWon } from "./road.tsx";
import { ART, FIG, atStation, cardKind, pageObs } from "./shape.tsx";
import type { Coming } from "./arrival.ts";
import { SETTLES_MS, comingIn } from "./arrival.ts";
import { BOARDS, DROPS_BACK_MS } from "./blow.ts";
import { BOSSES, HARD } from "./said.ts";
import { encounterOf, foeRole, holdsFor, hookedBy, isDark, isUp, layoutInputOf, weightOf } from "./table.tsx";
import { AT_THE_COAL, LEVER, MOON, RAIL, bareTrain, goesUnder, inMoon, leverPlace, runsBeside, stepsTo, trainLayout, trainUnits } from "./layout.tsx";
import { STRIP } from "./strip.tsx";
import { stripOf } from "./chart.tsx";
import { isLow, nearEnd } from "./beds.ts";
import type { LandId } from "./lands.ts";
import { HOME, PLATES, landAt, landOnRow, plateAt, standsIn } from "./lands.ts";
import type { Copied } from "./rail/copies.ts";
import { aboardOf } from "./rail/parts.ts";
import type { HouseUp } from "./rail/house.ts";
import type { LampUp } from "./rail/lamp.ts";
import { startPage, startRail, startTrain } from "./start.tsx";
import type { Night } from "./front.ts";
import { BOARD_ART, INK_OF, goesOnWith, titleLayout } from "./front.ts";
import { landLay, landModel, lastFoe, lostUnder } from "./land.tsx";
import LIES from "./rail/lies.json" with { type: "json" };
import { cutOf } from "./rail/loose.ts";
import { nearOf, overCards, shedLay } from "./near.ts";
import { GOES, staysFor } from "./going.ts";
import { offerClear, offerLay, offerUnder } from "./offer.ts";
import { outOver } from "./outs.tsx";
import { workOver } from "./shed.tsx";
import { wonLayout } from "./ends.ts";
import { pastOf } from "./covers.ts";
import type { FieldSeen } from "./last-field.ts";
import { FIELD } from "./last-field.ts";
import { hiredOn } from "./hired.ts";
import { picturesOver, trainBuilt } from "./pages.tsx";
import { aspectDrawn } from "./staged.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { phoneLeverPlace, phoneTrainLayout, stageHigh } from "./phone/fight.tsx";

/** The painting of the land an act's line begins in (../lands.ts); an act past the last stands in the last's place. */
export const backdropOf = (act: number): string => PLATES[landOnRow(act, 0)];

const figure = (s: Spot, weight: Weight, faces: StageFigure["faces"] = "left", rides?: FigureId): StageFigure => ({ id: s.id, art: s.art, faces, feet: s.feet, height: s.height, weight, kind: "fighter", dark: false, ...(rides === undefined ? {} : { rides }) });

/** Clinker in the coal behind her cab, with his shovel: he rides the engine as she does. 2026-12-27: until then she was alone on it in every fight, and he only on cards. */
function stokerOn(engine: Pick<Spot, "feet" | "height" | "box">): StageFigure {
  const height = AT_THE_COAL.tall * engine.height;
  const feet = { x: engine.box.x + AT_THE_COAL.at * engine.box.w, y: engine.feet.y - AT_THE_COAL.up * engine.height };
  return figure({ id: FIG.stoker, art: ART.stoker, feet, height, box: { x: feet.x, y: feet.y - height, w: 0, h: height } }, "medium", "left", FIG.engine);
}

/**
 * The way a foe faces: toward the train, one ahead toward Daisy at `hero` from the side of her it stands on. Regression (T7 r1 p1, looker-screen 2): a foe ahead faced left like the rest,
 * so the Yard Bull, at the left edge, stepped away from the engine he hit and left the window for two frames.
 */
export const facesOf = (f: Pick<FoeSpot, "place" | "feet">, hero: number): StageFigure["faces"] => (f.place.at === "ahead" && f.feet.x < hero ? "right" : "left");

/**
 * The figures a layout stands: the train from the engine to the caboose, Daisy riding the engine, then each foe, its
 * weight by its kind, one aboard riding its car.
 */
export function figuresOf(l: TrainLayout, foes: LayoutInput["foes"], sits: ReadonlySet<number> = new Set(), { thrown, burst, drops }: Pick<LtView, "thrown" | "burst" | "drops"> = { thrown: null, burst: null }, beside = l.cars.length): StageFigure[] {
  const kinds = new Map(foes.map((f) => [f.uid, f.kind]));
  // The Company Town stands with the houses it has left, and nobody stands where the one it threw will come down.
  // Regression (a player's look, 2026-12-24): Old Bessemer burst with a bang and was whole again at once, even as he fell.
  const now = (f: FoeSpot): string => (thrown?.foe != null && foeRole(kinds.get(f.uid) ?? "") === "town" ? ART.townLeft : burst?.cracked === true && burst.foe === f.uid ? ART.cracked : f.art);
  const artOf = (f: FoeSpot): string => (isPainted(now(f).slice("enemy/".length)) ? now(f) : f.art);
  return [
    figure(l.engine, "heavy"),
    // A car that is stopped as it sits the next run out is drawn in the dark on the train itself (Drag, a foe on it), not only on its chip
    // (T7 r1 p1, looker-screen 6, first-timer 7): by its own value, so the shade rides with it.
    ...l.cars.map((c) => ({ ...figure(c, "medium"), width: c.box.w, ...(sits.has(c.flatcar) ? { value: SITS } : c.flatcar > beside ? { value: UNLIT } : {}) })),
    figure(l.caboose, "medium"),
    stokerOn(l.engine),
    figure(l.hero, "medium", "left", FIG.engine),
    ...l.foes.filter((f) => !isUp({ thrown }, f.uid)).map((f) => {
      const stands: StageFigure = { ...figure({ ...f, art: artOf(f) }, weightOf(kinds.get(f.uid) ?? ""), facesOf(f, l.hero.feet.x), f.place.at === "aboard" ? FIG.car(f.place.flatcar) : undefined), width: f.box.w };
      return f.place.at === "aboard" ? { ...stands, climbs: { over: stepsTo(l, f.place.flatcar, f.height), after: BOARDS.after, leap: BOARDS.leaps } } : drops === true && runsBeside(kinds.get(f.uid) ?? "") ? { ...stands, rolls: { after: DROPS_BACK_MS.points, ms: DROPS_BACK_MS.drops } } : stands;
    }),
  ];
}

/** How bright a car that sits out is drawn, where that stops it (table.tsx `isDark`). */
const SITS = 0.48;
/** And one that is past the train of a foe beside hers, out of the light of its windows: it runs as ever, and can't hit him. */
const UNLIT = 0.68;

/** What the scenery reads of a scene (rail/scenery.ts): numbers and names, each by its name here. */
export type Running = {
  /** The page it stands on: the land and the camera go from one to the next. */
  readonly page: "title" | "run" | "fight";
  readonly act: number;
  /** The land it runs through (lands.ts). */
  readonly place: LandId;
  /** What the fight has in its name, in that land (lands.ts `standsIn`); absent for none. */
  readonly named?: string;
  /** The rail's row, in stage px. */
  readonly rail: number;
  /** The engine and tender's length as drawn, in stage px: the land is drawn at the train's own size. */
  readonly engine: number;
  readonly flatcars: number;
  readonly heat: number;
  /** The uid the fight goes by, so a new fight is told from the same one drawn again. */
  readonly fight: number;
  /** The fight's turn: when it comes to an earlier one, the train rolls back to it. Absent on any other page. */
  readonly turn?: number;
  /** Buildings stand along the ground close by: nothing big lies about behind them. */
  readonly built?: 1;
  /** She stands: the train slows to a halt on this page, and gathers way again on the next. */
  readonly stands?: 1;
  /** What a fight paid rolls in here so many ms after the page has come, by the player's speed; absent where nothing does, and at Instant. */
  readonly pays?: number;
  /** The carriages on fire, the cows aboard and those in the cab (rail/parts.ts `Aboard`), in JSON, since the shell hands on words and numbers alone; absent for none. */
  readonly aboard?: string;
  /** How large the land is drawn against its pictures, where that is not the train's own size (rail/land.ts). */
  readonly land?: number;
  /** The moon over the title, and who rides before it (front.ts `Night`), in JSON. */
  readonly night?: string;
  /** Daisy's Block as the replay has it now: the plates on the engine's side (rail/plates.ts); absent for none. */
  readonly block?: number;
  /** The carriages each foe's hook holds, by its figure, in JSON (rail/lost.ts `holds`); absent for none. */
  readonly hooked?: string;
  /** The copies a foe has cast of her carriages, on its own line (rail/copies.ts `Copied`), in JSON; absent where nobody casts any. */
  readonly copies?: string;
  /** Who sits at the end of a train of his own beside hers (rail/diner.ts); absent for none. */
  readonly dines?: FigureId;
  /** What a foe that bets has on her rake, by her figure (rail/pot.ts `Pots`), in JSON; absent for none. */
  readonly pot?: string;
  /** How the boss comes who is on his way (arrival.ts `Coming.how`); absent for none. */
  readonly comes?: string;
  /** The run is lost here: the fire is out, and she comes to a stand. */
  readonly over?: 1;
  /** She is near her end (beds.ts `nearEnd`): the smoke comes thin. */
  readonly low?: 1;
  /** Her health is gone: the stack gives nothing more from this blow on. */
  readonly out?: 1;
  /** The last field, and who comes down into it from her train as it stops there (last-field.ts `FieldSeen`), in JSON. */
  readonly field?: string;
  /** The kinds of the cards laid, whose carriages come as the turn ends: their pictures are fetched before; absent for none. */
  readonly laid?: string;
  /** The kinds of the cards of her deck: what they throw at a foe is fetched before one is played (flung.ts); absent out of a fight. */
  readonly deck?: string;
  /** Where the house the Company Town threw will come down, while it is up (rail/house.ts `HouseUp`), in JSON; absent for none. */
  readonly house?: string;
  /** The moon behind her train and who stands in it (rail/lamp.ts `LampUp`), in JSON; absent for none. */
  readonly moon?: string;
};

/** The scene for a model at a box with the given pictures' aspects: null off a fight, and until the replay has folded the fight in. */
function sceneOf(m: Pick<Model, "obs" | "shown" | "view"> & Partial<Pick<Model, "fallen" | "brief" | "shell" | "land">>, box: DesignBox, aspect: Aspect): StageScene | null {
  const input = layoutInputOf(m);
  const o = pageObs(m);
  if (input === null || o === null || o.fight === null || m.view?.inner.encounter == null) return null;
  const l = (box.form === "phone" ? phoneTrainLayout : trainLayout)(box, input, aspect);
  // A boss is on his way until the first turn begins, or a press has him there at once (rail/arrival.ts).
  const enc = encounterOf(o);
  const coming = enc === null || m.shell === undefined || m.view.inner.encounter.turn > 0 || m.shell.hurried === true ? null : comingIn({ shell: m.shell }, enc, o.inner.run.day);
  const brought = coming === null || coming.beside === 0 ? {} : { comes: coming.beside - SETTLES_MS };
  const lost = m.land !== undefined && m.land.fell === null;
  const hp = m.view.inner.hp;
  const hers: Pick<Running, "heat" | "over" | "low" | "out"> = lost ? { heat: 0, over: 1, out: 1 } : { heat: o.fight.train.heat, ...(hp <= 0 ? { out: 1 } : isLow(hp, o.inner.run.maxHp) ? { low: 1 } : {}) };
  const scenery: Running = { page: "fight", act: actOf(o), place: landAt(o), ...(standsIn(o) === undefined ? {} : { named: standsIn(o)! }), rail: l.rail, engine: l.engine.box.w, flatcars: input.flatcars, ...hers, fight: o.inner.run.day, turn: m.view.inner.encounter.turn, aboard: JSON.stringify(aboardOf(m.view.cars, m.view.riding)), ...bearing(m.view, o, m.shell?.busy === true), ...(coming === null || coming.beside === 0 ? {} : { comes: coming.how }), ...houseUp(l, m.view), ...castBy(m.view, input.foes), ...dines(input.foes), ...moonUp(l, input.foes, m.view, coming) };
  // A track laid higher than the painted place's own (layout.tsx `NEAR`) takes the place up with it.
  const raised = box.form === "phone" ? 0 : Math.round(RAIL * box.size.h) - l.rail;
  // Under the moon the track lies lower, and the painted place is as much larger, so its sky still reaches the top.
  const rect = box.form === "desk" && l.moon !== undefined ? { ...l.stage, h: stageHigh(l.stage.w, l.rail) } : l.stage;
  const works = Object.entries(m.view.cars).flatMap(([f, card]) => { const foe = ((m.obs ?? o).fight?.train ?? o.fight!.train).hired[String(card)]?.key; return foe === undefined ? [] : [{ flatcar: Number(f), foe }]; });
  const { aboard, bills } = onBoard(trainInFight(o, Object.entries(m.view.cars).map(([f, card]) => ({ flatcar: Number(f), card: card ?? null }))), l);
  return { rect, backdrop: plateAt(o), ...(raised > 0 ? { raised } : {}), figures: [...aboard, ...hiredOn(works, l, aspect, formOf(box)), ...figuresOf(l, input.foes, new Set(o.fight.train.flatcars.flatMap((f) => (isDark(f) && (m.view?.cars[String(f.flatcar)] !== undefined || m.view?.lays.some((x) => x.flatcar === f.flatcar) === true) ? [f.flatcar] : []))), m.view, input.beside).map((f) => (/^e\d+$/.test(f.id) ? { ...f, ...brought } : f)), ...bills], acting: null, bandTop: l.bandTop, scenery };
}

/** Where the house on its way will stand (`Running.house`), or nothing. */
function houseUp(l: TrainLayout, view: LtView): Pick<Running, "house"> {
  const f = l.foes.find((x) => isUp(view, x.uid));
  return f === undefined ? {} : { house: JSON.stringify({ who: f.id, x: f.feet.x, y: f.feet.y, h: f.height } satisfies HouseUp) };
}

/** Who goes under her train with one of its own, and which of her carriages it has a copy of (rail/copies.ts). */
function castBy(view: LtView, foes: LayoutInput["foes"]): Pick<Running, "copies"> {
  const by = foes.find((f) => goesUnder(f.kind));
  if (by === undefined) return {};
  const cards = Object.fromEntries(Object.entries(view.cars).filter(([, card]) => card != null && view.riding.copies?.[String(card)] !== undefined));
  return { copies: JSON.stringify({ who: FIG.foe(by.uid), cards } as Copied) };
}

/** Whose own train runs beside hers. */
function dines(foes: LayoutInput["foes"]): Pick<Running, "dines"> {
  const by = foes.find((f) => runsBeside(f.kind) && f.gone !== true);
  return by === undefined ? {} : { dines: FIG.foe(by.uid) };
}

/** The moon he stands in (`Running.moon`), or nothing: full while he is on his way into it, where he stands as he says his line, and then as the move he shows has it. */
function moonUp(l: TrainLayout, foes: LayoutInput["foes"], view: LtView, coming: Coming | null): Pick<Running, "moon"> {
  const by = foes.find((f) => inMoon(f.kind));
  if (l.moon === undefined || by === undefined) return {};
  const comes = coming === null || coming.beside === 0 ? null : coming.beside - SETTLES_MS;
  const { x, y, r } = l.moon;
  const light = comes !== null ? 2 : (view.moon?.light ?? 2);
  return { moon: JSON.stringify({ who: FIG.foe(by.uid), x, y, r, feet: y + MOON.feet * r, h: MOON.tall * r, light: light as LampUp["light"], ...(comes === null ? {} : { comes }) } satisfies LampUp) };
}

/** What the scenery reads of a fight's Block, its hooks, what is bet, what her deck can throw and what is laid (`Running`), each left out where there is none. */
function bearing(view: LtView, o: LtObs, busy: boolean): Pick<Running, "block" | "hooked" | "laid" | "deck" | "pot"> {
  const block = view.inner.encounter?.block ?? 0;
  const foes = o.inner.screen.view === "encounter" ? o.inner.screen.enemies : [];
  const kindOf = (name: string): string | undefined => o.inner.run.deck.find((c) => cardLabel(c) === name)?.card as string | undefined;
  const hooked = Object.fromEntries(
    foes.flatMap((e) => {
      const kinds = holdsFor(String(e.enemy)) === null ? [] : hookedBy(o.fight!.train, e.uid as number, String(e.enemy)).flatMap((n) => kindOf(n) ?? []);
      return kinds.length === 0 ? [] : [[FIG.foe(e.uid as number), kinds.map(ART.car)] as const];
    }),
  );
  const pots = Object.fromEntries(view.bets.map(({ foe, ...bet }) => [FIG.foe(foe), { ...bet, ...(busy ? { told: true } : {}) }]));
  const laid = view.lays.flatMap((l) => (cardKind(o.inner, l.card) === null ? [] : [ART.car(cardKind(o.inner, l.card)!)]));
  return { deck: [...new Set(o.inner.run.deck.map((c) => String(c.card)))].join(" "), ...(block > 0 ? { block } : {}), ...(Object.keys(hooked).length > 0 ? { hooked: JSON.stringify(hooked) } : {}), ...(laid.length > 0 ? { laid: laid.join(" ") } : {}), ...(Object.keys(pots).length > 0 ? { pot: JSON.stringify(pots) } : {}) };
}

const actOf = (o: LtObs): number => Math.max(1, Math.min(3, o.inner.run.act));

/** A train alone on its rail, with no fight: the map's. */
function runningScene(box: DesignBox, page: "run", act: number, place: LandId, train: { readonly cars: readonly string[]; readonly rail: number; readonly engine: number; readonly x: number }): StageScene {
  const { w, h } = box.size;
  const l = bareTrain(train, aspectOf);
  const scenery: Running = { page, act, place, rail: train.rail, engine: train.engine, flatcars: train.cars.length, heat: 0, fight: 0 };
  return {
    rect: { x: 0, y: 0, w, h },
    backdrop: PLATES[place],
    figures: [figure(l.engine, "heavy"), ...l.cars.map((c) => figure(c, "medium")), figure(l.caboose, "medium"), stokerOn(l.engine), figure(l.hero, "medium", "left", FIG.engine)],
    acting: null,
    bandTop: null,
    scenery,
  };
}

/** A figure whose whole picture stands in a box of the page, as it was painted: its feet where the stage finds them in that picture (front.ts `INK_OF`). */
function pictured(id: FigureId, art: string, weight: Weight, r: Rect, rides?: FigureId): StageFigure {
  const ink = INK_OF[art as keyof typeof INK_OF];
  const k = r.w / ink.w;
  return { ...figure({ id, art, feet: { x: r.x + ink.feetX * k, y: r.y + ink.bottom * k }, height: (ink.bottom - ink.top) * k, box: r }, weight, "left", rides), bare: true };
}

const formOf = (box: DesignBox) => box.form ?? "desk";

/**
 * The title: the engine she stole alone on Act 1's line under the moon, the goods cars its words are lettered on behind
 * her, and her caboose after them. While HARD is pointed at, the Devil gallops beside its car, on the far side of the
 * train, and his shadow has left the moon.
 */
export function titleScene(m: Pick<Model, "asks" | "shell">, box: DesignBox): StageScene {
  const l = titleLayout(box.size, formOf(box), goesOnWith(m.shell.save));
  const rides = m.asks === "hard";
  const night: Night = rides ? { ...l.night, rider: null } : l.night;
  const { engine, daisy, caboose } = l.pictures;
  const scenery: Running = { page: "title", act: 1, place: HOME[1], rail: l.rail, engine: l.engine, flatcars: 0, heat: 0, fight: 0, land: l.land, night: JSON.stringify(night) };
  const hers = pictured(FIG.engine, ART.engine, "heavy", engine);
  const figures: readonly StageFigure[] = [
    hers,
    ...l.boards.map((b) => pictured(FIG.board(b.id), BOARD_ART[b.id], "medium", b.car)),
    pictured(FIG.caboose, ART.caboose, "medium", caboose),
    stokerOn({ ...hers, box: engine }),
    pictured(FIG.hero, ART.hero, "medium", daisy, FIG.engine),
    ...(rides ? [pictured(FIG.devil, ART.foe("devil"), "boss", l.devil)] : []),
  ];
  return { rect: { x: 0, y: 0, ...box.size }, backdrop: backdropOf(1), figures, acting: null, bandTop: null, scenery };
}

/** The riders on a train, each where she sits (road.tsx `ridersOn`), and the Devil's bills on its carriages: each goes with what it is on. */
function onBoard(run: Pick<DrawnTrain, "bills" | "seated">, l: { readonly engine: Spot; readonly cars: readonly Spot[]; readonly caboose: Spot }): { readonly aboard: readonly StageFigure[]; readonly bills: readonly StageFigure[] } {
  const spot = (id: FigureId, art: string, feet: Spot["feet"], height: number): Spot => ({ id, art, feet, height, box: { x: feet.x, y: feet.y - height, w: 0, h: height } });
  const E = l.engine.box;
  const aboard = ridersOn(run.seated, l).map(({ key, feet, height, on }) => figure(spot(`rider:${key}`, key, feet, height), "medium", "left", on.id));
  const bills = run.bills.flatMap((n) => {
    const on = l.cars[n - 1];
    // Its foot is just before the carriage's, which draws it in front, and its picture hangs above that.
    return on === undefined ? [] : [{ ...figure(spot(`bill:${n}`, BILL, { x: on.feet.x - NAILED.left * on.box.w, y: on.feet.y + 1 }, NAILED.tall * E.h), "medium", "left", on.id), lifts: { idle: NAILED.up / NAILED.tall } }];
  });
  return { aboard, bills };
}

/** What stands on each carriage as she comes to a fight, a Berth's card or nothing, by its art; null off a fight. What a card brings with it as the fight starts (Carry On) is seen to come there. */
function startsWith(o: LtObs | null): readonly string[] | null {
  if (o === null || o.fight == null) return null;
  return o.fight.train.flatcars.map((f) => {
    const kind = o.berths?.some((b) => b.card === f.card?.uid) === true ? cardKind(o.inner, f.card!.uid) : null;
    return kind === null || !hasOwnCar(kind) ? ART.empty : ART.car(kind);
  });
}

/**
 * The run's own train in the strip over the map (strip.tsx), on the act's land, each carriage's car coupled
 * (the owner's pitch: "don't stop for anything"). `high` 0: the page has no room for it, and the stage stands as it is
 * under the page until one has.
 */
function stripScene(o: LtObs, box: DesignBox, high: number, to: LtObs | null = null): StageScene {
  const { w } = box.size;
  const run = trainNow(o);
  const { cars } = run;
  const lo = -(box.bleed?.left ?? 0) + STRIP.edge;
  const hi = w + (box.bleed?.right ?? 0) - STRIP.edge;
  const { units } = trainUnits(cars);
  const engine = Math.min(STRIP.engine * aspectOf(ART.engine), (hi - lo) / units);
  const x = lo + (hi - lo - engine * units) / 2;
  // To a fight she runs with what she starts it with: the loads are put off on the way there (rail/unload.ts), so that the train the fight opens on is the one that stood here.
  const at = { cars: startsWith(to) ?? cars, rail: STRIP.top + (high || STRIP.high) - STRIP.foot, engine, x };
  // She is seen to come out of one stretch and into the next as she rides to the stop it begins at.
  const scene = runningScene(box, "run", actOf(o), landAt(to ?? o), at);
  const { aboard, bills } = onBoard(run, bareTrain(at, aspectOf));
  // The riders stand behind the edge of what they stand on, his bills are nailed over it.
  // The land's painting, until its strips have come, has its rail under her wheels too.
  const raised = Math.max(0, Math.round(RAIL * box.size.h) - at.rail);
  const whole = { ...scene, ...(raised > 0 ? { raised } : {}), figures: [...aboard, ...scene.figures, ...bills], ...(nearEnd(o) ? { scenery: { ...scene.scenery!, low: 1 } } : {}) };
  return high === 0 ? { ...whole, hidden: true } : whole;
}

/** Where who fell last lies, over the lever: from the page's right side and from the lever's top, how wide beside three fittings and how tall it would stand at most; in px of the page as drawn, 934 and 390 high. `side`: the least to the page's side, px. */
const LIES_AT = { desk: { of: 934, right: 183, over: 44, wide: 320, tall: 240 }, phone: { of: 390, right: 104, over: 5, wide: 156, tall: 66 }, side: 8 } as const;

/**
 * How wide who fell last may lie. A hard fight pays fittings first, whose row leaves `least`; any other pays tickets, and
 * he has all the ground from the last of those to the page's side. Regression (a stranger's film, 2026-12-24): the Gun Van
 * and the Mail Engine went to half their size as they turned over, by the room there is beside fittings.
 */
function lyingRoom(m: Model, box: DesignBox, least: number): number {
  const at = m.land?.obs.inner.screen;
  if (at?.view === "encounter" && HARD.has(at.case.id as string)) return least;
  const paid = [m.shown, m.obs, m.before].map((o) => o?.inner.screen).find((s) => s?.view === "reward");
  const tickets = paid?.view === "reward" && paid.choice.choice === "card" ? paid.choice.options.length : 3;
  const last = offerLay(box, 0, { tickets }).tickets.at(-1);
  return last === undefined ? least : Math.max(least, box.size.w - LIES_AT.side - last.x - last.w - offerClear(box));
}

/**
 * Who fell last, lying beside what the fight paid: its struck painting turned over on the free ground over the lever, no
 * larger than that holds. Those felled before are miles behind her, and so is a boss: he goes down on the line at full
 * speed, and the land takes his wreck (rail/falls.ts). A herd she spared stands there on its feet.
 */
function fallenOn(m: Model, box: DesignBox): StageFigure | null {
  const at = m.land?.obs.inner.screen;
  if (at?.view === "encounter" && BOSSES.has(at.case.id as string)) return null;
  const { foe, hero, kind } = lastFoe(m, box);
  const row = foe === null ? undefined : (LIES as Readonly<Record<string, readonly number[]>>)[figureId(foe.art) ?? ""];
  if (foe === null || row === undefined) return null;
  const [turn, foot, from, to, tall, nearer = 0] = row as [number, number, number, number, number, number?];
  const cut = cutOf(figureId(foe.art)!);
  const phone = box.form === "phone";
  const lies = LIES_AT[phone ? "phone" : "desk"];
  const s = box.size.h / lies.of;
  const { hub, k } = phone ? phoneLeverPlace(box.size) : leverPlace(box.size);
  if (m.won?.cows !== undefined) {
    const by = aspectOf(foe.art), tall = Math.min(foe.height, lies.tall * s, lyingRoom(m, box, lies.wide * s) / by);
    return { id: FIG.foe(foe.uid), art: foe.art, faces: facesOf(foe, hero), feet: { x: box.size.w - LIES_AT.side - (by * tall) / 2, y: hub.y - LEVER.press * k - lies.over * s }, height: tall, weight: weightOf(kind), kind: "bystander", dark: false };
  }
  const height = Math.min(foe.height, lies.tall * s, lyingRoom(m, box, lies.wide * s) / ((to - from) * tall));
  const wide = (to - from) * tall * height;
  const faces = facesOf(foe, hero);
  // Where its painting's middle comes to be: the ground only ever brings it farther back.
  const x = Math.min(Math.max(box.size.w - lies.right * s, foe.feet.x), box.size.w - LIES_AT.side - wide / 2) - ((faces === "left" ? 1 : -1) * ((from + to) / 2) * tall * height);
  return {
    id: FIG.foe(foe.uid),
    art: foe.art,
    faces,
    // What of it lies nearer than its middle is clear of the lever too.
    feet: { x, y: hub.y - LEVER.press * k - lies.over * s - nearer * tall * height },
    height,
    weight: weightOf(kind),
    kind: "down",
    dark: false,
    lies: { turn: (turn * Math.PI) / 180, foot, from, to, dust: false, ...(cut === undefined ? {} : { cut }), ...(nearer === 0 ? {} : { nearer }) },
  };
}

/**
 * The land what a fight paid is taken on (land.tsx): the fight's own, with its train and what rode on it where its last blow left
 * them, and who fell last (`fallenOn`). Where no fight was seen to end here the run's own train stands on it as a fight would have it.
 * `stands`: she stands on it.
 */
export function landScene(m: Model, box: DesignBox, under: number, stands = true): StageScene | null {
  const o = pageObs(m);
  if (o === null) return null;
  // The page may be the next act's already.
  const at = m.land?.obs ?? o;
  const { l, input, up, rail } = landLay(m, box, under);
  const fought = landModel(m);
  const stood = fought === null ? null : sceneOf({ ...fought, ...(m.land === undefined ? {} : { land: m.land }) }, box, aspectOf);
  const { aboard, bills } = onBoard(trainWon(o, m.won), l);
  const running: Running = { page: "run", act: actOf(at), place: landAt(at), rail, engine: l.engine.box.w, flatcars: input.flatcars, heat: 0, fight: 0 };
  const land: StageScene = stood ?? { rect: l.stage, backdrop: plateAt(at), figures: [...aboard, ...figuresOf(l, []), ...bills], acting: null, bandTop: null, scenery: running };
  const raised = (land.raised ?? 0) + up;
  const fell = fallenOn(m, box);
  const pays = GOES.after * speedFactor[m.shell.settings.speed];
  return {
    ...land,
    bandTop: null,
    ...(raised > 0 ? { raised } : {}),
    figures: [...land.figures.map(({ value: _dim, ...f }) => ({ ...f, feet: { x: f.feet.x, y: f.feet.y - up } })), ...(fell === null ? [] : [fell])],
    scenery: { ...land.scenery, rail, ...(stands ? { stands: 1 } : {}), ...(stands && pays > 0 ? { pays } : {}) },
  };
}

/**
 * Over a page whose things lie on a flatcar close by (near.ts): her own train standing on the far rail with all that rides
 * on it, as long as the page has room for. In the engine shed the land alone: she is inside.
 */
export function nearScene(m: Model, box: DesignBox): StageScene | null {
  const o = pageObs(m);
  if (o === null) return null;
  const near = nearOf(box);
  if (inShed(o)) {
    const { rail } = shedLay(box);
    const land = runningScene(box, "run", actOf(o), landAt(o), { cars: [], rail, engine: near.train.engine, x: 0 });
    return { ...land, figures: [], elsewhere: true, scenery: { ...land.scenery, stands: 1 } };
  }
  const run = trainNow(o);
  const hi = box.size.w + (box.bleed?.right ?? 0) - STRIP.edge;
  const laid = outOver(m) ?? workOver(o);
  const on = (laid === null ? null : overCards(box, laid.n, "shop", laid.by, laid.head, aspectOf(ART.engine))) ?? { rail: near.rail, x: near.train.x, w: near.train.engine };
  const engine = Math.min(on.w, (hi - on.x) / trainUnits(run.cars).units);
  const at = { cars: run.cars, rail: on.rail, engine, x: on.x };
  const scene = runningScene(box, "run", actOf(o), landAt(o), at);
  const { aboard, bills } = onBoard(run, bareTrain(at, aspectOf));
  // Regression (a station looked at without WebGL, 2026-12-23): the act's painting has its rail lower than her train stands
  // here, and her wheels hung over it.
  const raised = Math.round(RAIL * box.size.h) - on.rail;
  return { ...scene, ...(raised > 0 ? { raised } : {}), figures: [...aboard, ...scene.figures, ...bills], scenery: { ...scene.scenery, stands: 1, ...(atStation(o) ? { built: 1 } : {}) } };
}

/** Whether the page is the engine shed itself: work a stop on the line gives on her cards is done beside the train. */
export const inShed = (o: LtObs): boolean => o.inner.screen.view === "study" && o.inner.screen.does === undefined;

/** A start's own pages (start.tsx): its train on its act's line, all of it in the window. */
function startScene(o: LtObs, m: Model, box: DesignBox): StageScene {
  const { w, h } = box.size;
  const cars = startTrain(m);
  const lo = -(box.bleed?.left ?? 0) + STRIP.edge;
  const hi = w + (box.bleed?.right ?? 0) - STRIP.edge;
  const { units } = trainUnits(cars);
  const engine = Math.min(0.2 * h * aspectOf(ART.engine), (hi - lo) / units);
  return runningScene(box, "run", actOf(o), landAt(o), { cars, rail: startRail(w, h), engine, x: lo + (hi - lo - engine * units) / 2 });
}

/** The page of a run won: the last field, her train in it with everything the run built, and whoever rode with her in the grass. */
function fieldScene(m: Model, box: DesignBox): StageScene {
  const built = trainBuilt(m);
  const { rail, k, engine, cars, field, herd } = wonLayout(box.size, pastOf(box), formOf(box), (pageObs(m)?.aboard ?? []).map((a) => a.key), built);
  const { settings } = m.shell;
  const seen: FieldSeen = { at: field, herd, speed: levelOf(settings.motion) === "off" ? 0 : speedFactor[settings.speed] };
  const car = (id: FigureId, art: string, x: number, w: number): StageFigure => ({ ...figure({ id, art, feet: { x: x + w / 2, y: rail + 2 * k }, height: w / aspectDrawn(art), box: { x, y: rail, w, h: 0 } }, "medium"), bare: true });
  return {
    rect: { x: 0, y: 0, ...box.size },
    backdrop: FIELD,
    figures: [pictured(FIG.engine, ART.engine, "heavy", engine), ...built.map((art, i) => car(FIG.car(i + 1), art, cars.x + i * (cars.each + cars.gap), cars.each)), car(FIG.caboose, ART.caboose, cars.x + built.length * (cars.each + cars.gap), cars.caboose)],
    acting: null,
    bandTop: null,
    elsewhere: true,
    scenery: { page: "run", act: 1, place: HOME[1], rail, engine: 1155 * k, flatcars: built.length, heat: 0, fight: 0, field: JSON.stringify(seen) } satisfies Running,
  };
}

/** What the stage stands on each page (StageTable.pages): one stage across the title, the run and its fights. */
export function stageScene(m: Model, box: DesignBox, page: PageKind = "fight"): StageScene | null {
  if (page === "title") return titleScene(m, box);
  // A run lost stands on the fight's page until the last one opens, the fight itself over.
  if (page === "fight") return sceneOf(m.land !== undefined && m.land.fell === null ? { ...m, ...landModel(m) } : m, box, aspectOf);
  const o = pageObs(m);
  const past = startPage(m);
  if (o !== null && past !== null) return startScene(o, m, box);
  if (page === "reward") return landScene(m, box, offerUnder(box));
  // A phone's chart has no train of its own on the stage: it opens over the land, which goes once it is covered. So does the
  // land a painting comes over, before the chart it uncovers (going.ts `useOpens`).
  if (page === "run" && (box.form === "phone" || picturesOver(m).length > 0) && m.land !== undefined && m.before !== undefined) return landScene(m, box, offerUnder(box), false);
  // A run lost ends where it was lost: her train still on its line, and those who beat it gone on.
  if (page === "ending" && o?.inner.screen.view === "over" && o.inner.screen.result === "lost") {
    const land = landScene(m, box, lostUnder(box), false);
    const foes = new Set((m.land?.view?.inner.encounter?.enemies ?? []).map((e) => FIG.foe(e.uid as number)));
    // Come back to later, with no fight seen to end here, she stands on it all the same.
    // On a phone she is the larger beside her engine: a little back in the cab, or its first post stands before her face.
    const back = box.form === "phone" ? 0.028 * landLay(m, box, lostUnder(box)).l.engine.box.w : 0;
    return land === null ? null : { ...land, figures: land.figures.filter((f) => !foes.has(f.id)).map((f) => (f.id === FIG.hero ? { ...f, feet: { x: f.feet.x + back, y: f.feet.y } } : f)), scenery: { ...land.scenery, heat: 0, over: 1 } };
  }
  if (page === "ending" && o?.inner.screen.view === "over" && o.inner.screen.result === "won" && m.seamAt >= picturesOver(m).length) return fieldScene(m, box);
  // On the desk her train goes up to its strip as the page she left goes; on a phone there is no strip, and the land stays
  // till the chart is over all of it. Regression (a film, 2026-12-23): it was gone at the press, and a station went off over a bare wall.
  if ((page === "run" || page === "rest") && o !== null && m.stands === true && m.before !== undefined && (box.form === "phone" || staysFor(m.before, o) > 0)) return nearScene({ ...m, obs: m.before, shown: null }, box);
  if (page === "service" && o !== null && (o.inner.screen.view === "fence" || o.inner.screen.view === "study" || atStation(o))) return nearScene(m, box);
  return o === null ? null : stripScene(o, box, box.form !== "phone" && (page === "run" || page === "rest") ? stripOf(m, box) : 0, m.obs !== o ? m.obs : null);
}
