// The pages (packages/shell/src/game.ts `Views`), joined from the units that draw them (the contract, contract.md
// "Who draws what"): the title and its logos (title.tsx), the chart of the line between fights (chart.tsx), the fight
// over the stage (fight.tsx, scene.tsx), the pages between fights, the act seams and the ending (pages.tsx). Every legal
// action has one control on its page (gestures.tsx). A unit that needs this changed writes it in its notes.

import { createElement } from "react";
import type { PageKind, View, ViewProps, Views, Waiting } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { pageWaits } from "./arrive.ts";
import { hasOwnCar } from "./art.tsx";
import { MapOver, RunCorner, RunPage, layerOf, mapPlace } from "./chart.tsx";
import { Fight, fightKeys } from "./fight.tsx";
import { giftOver } from "./gift.tsx";
import { Offer } from "./offer.tsx";
import { DeckDrawer, Rest, over, route } from "./pages.tsx";
import { stageScene } from "./scene.tsx";
import { OnTheLine, carriagesOf } from "./train-said.tsx";
import { comingIn } from "./arrival.ts";
import { behindIris } from "./iris.tsx";
import type { Model, Shape } from "./shape.tsx";
import { ART, FIG, pageObs } from "./shape.tsx";
import { CreditsBoard, SettingsBoard } from "./rows.tsx";
import { Shed } from "./shed.tsx";
import { Station } from "./station.tsx";
import { Shop } from "./shop.tsx";
import { StartPage, startPage } from "./start.tsx";
import { TRIAL, triedNow } from "./trying.ts";
import { encounterOf, foesOf } from "./table.tsx";
import { Title } from "./title.tsx";
import { Ending } from "./ended.tsx";
import { PhoneRest } from "./phone/views.tsx";
import { stopOf } from "./stopnow.ts";
import { wayKeys } from "./way.tsx";

/**
 * A page drawn by its form (the YARD kit, last-train-phone, 2026-12-19): the desk's view as it was, and on a phone's box
 * the phone's (phone/views.tsx). A function component adds nothing to the page's markup.
 */
function byForm(desk: View<Shape>, phone: View<Shape>): View<Shape> {
  const View = (p: ViewProps<Shape>) => createElement(p.box.form === "phone" ? phone : desk, p);
  View.displayName = desk.displayName ?? desk.name;
  return View;
}

/** A page the stage draws the run's train behind, told where it stands there, so that the train says its count (train-said.tsx). A stop's page draws its own over the stage (stop.tsx). */
function onLine(page: PageKind, view: View<Shape>): View<Shape> {
  const View = (p: ViewProps<Shape>) => createElement(OnTheLine.Provider, { value: stopOf(p.model) === null ? carriagesOf(stageScene(p.model, p.box, page)) : null }, createElement(view, p));
  View.displayName = view.displayName ?? view.name;
  return View;
}

/** A page of a run, or a start's own in its place where the page is one (start.tsx). */
function onStart(run: View<Shape>): View<Shape> {
  const View = (p: ViewProps<Shape>) => {
    const start = startPage(p.model);
    return start === null ? createElement(run, p) : createElement(StartPage, { ...p, start });
  };
  View.displayName = run.displayName ?? run.name;
  return View;
}

/**
 * A fight opens on its foes. The hand is dealt as they ride in; but nothing is done to them until every one stands in his
 * place, drawn: not by a train that starts loaded, nor before a boss has stood beside her for a moment (a press has him
 * there at once: scene.tsx). His line is said over the first turn. Regressions: foes stood on the board as bare plates for
 * up to five seconds, and the Devil had lost a fifth of his health before he was seen at all (two players' looks,
 * 2026-12-21); every fight's hand waited for its foes, 2.9 s from the press, and no press hurried it (a film, 2026-12-23).
 */
function fightWaits(m: Model, at: Waiting): boolean {
  // The shot that wins it is seen, however he hurries (shape.tsx `Local.near`): the page lets it go as soon as it is drawn (fight.tsx).
  if (m.near === true) return true;
  const v = m.view?.inner.encounter ?? null;
  const enc = encounterOf(pageObs(m));
  if (v === null || enc === null || v.turn !== 0 || v.enemies.length === 0 || v.enemies.length < foesOf(enc, m.brief).length) return false;
  const coming = comingIn(m, enc, pageObs(m)!.inner.run.day);
  const holds = coming?.holds ?? 0;
  // An act's boss is drawn first even where he holds for nothing (the motion off): his name and his voice come with him.
  if (holds === 0 && (coming === null || coming.how === "hard") && Object.keys(m.view!.cars).length === 0) return false;
  const stood = v.enemies.map((e) => at.stood(FIG.foe(e.uid as number)));
  if (stood.some((ms) => ms === null)) return true;
  return !at.hurried && Math.min(...stood.map((ms) => ms!)) < holds;
}

/** The figures the next fight may stand: this act's foes, the train and what the deck couples on it. Asked for between fights, and never while the opening's paintings may still be on their way. */
function figuresAhead(m: Model): readonly string[] {
  if (m.shell.intro) return [];
  const run = pageObs(m)?.inner.run;
  if (run === undefined) return [];
  const foes = Object.values(game.content.enemies).filter((e) => e.acts.includes(run.act)).map((e) => ART.foe(e.id as string));
  const cars = [...new Set(run.deck.map((c) => String(c.card)))].filter(hasOwnCar).map(ART.car);
  return [ART.hero, ART.engine, ART.caboose, ART.empty, ...foes, ...cars];
}

export const views: Views<Shape> = {
  title: Title,
  run: behindIris(onStart(onLine("run", RunPage))),
  layer: layerOf,
  fight: Fight,
  reward: onLine("reward", Offer),
  rest: onLine("rest", byForm(Rest, PhoneRest)),
  // The services by the pack's screen names: the Cash Cow's shop (`fence`) and the engine shed (`study`); and the station both a drink and the shed are chosen at.
  services: { fence: behindIris(onLine("service", Shop)), study: behindIris(onLine("service", Shed)), station: behindIris(onLine("service", Station)) },
  ending: onStart(Ending),
  drawers: { deck: DeckDrawer, map: MapOver },
  full: { map: mapPlace },
  corner: RunCorner,
  // One board over the page for all three, its flaps turning from one to the next (rows.tsx).
  settings: SettingsBoard,
  credits: CreditsBoard,
  route,
  over: (m) => {
    // A boss opened directly (trying.ts) is followed by no page of a run, but on the way to a fight that starts with what this one kept.
    const tried = triedNow() === null ? null : TRIAL.now().it, o = pageObs(m), at = o?.inner.screen.view;
    if (tried !== null && o !== null && at !== "encounter" && at !== "board" && !tried.goesUp(o)) return { name: "trial", view: tried.AfterTrial };
    const it = giftOver(m) ?? over(m);
    return it === null ? null : { ...it, view: behindIris(it.view) };
  },
  stage: stageScene,
  keys: (e, m, send) => fightKeys(e, m, send) || wayKeys(e, m, send),
  waits: (m, at) => fightWaits(m, at) || pageWaits(m, at),
  soon: figuresAhead,
};
