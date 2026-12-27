// Which page stands, and what it is drawn with (packages/shell/src/game.ts `Views`): the title and the fight, which the
// page starts with, and the pages between two fights, which come behind the first fight with all that only a phone draws
// (between.ts). On the owner's line they are half a second before it. The page he goes from stands until the next one is
// here (`pageNeeds`, first.ts), and one that did not come is asked for until it does.

import type { ComponentType, ReactNode } from "react";
import { useEffect, useLayoutEffect } from "react";
import { later, useLater } from "../../../packages/shell/src/app/later.ts";
import type { Route, View, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { Barred } from "./barred.tsx";
import { Corner } from "./corner.tsx";
import { Cover } from "./cover.tsx";
import type { Dress } from "./dress.tsx";
import { Fight, fightKeys } from "./fight.tsx";
import { lastDoor, layerOf } from "./grid.tsx";
import { RestedOver, SceneOver, pictureStands } from "./over.tsx";
import { mapPlace } from "./map-over.tsx";
import { usePageCovered } from "./over-page.ts";
import { drawerKey } from "./pile.tsx";
import { usePageCame } from "./pointed.ts";
import type { Model, PagesBetween, Shape } from "./shape.tsx";
import { DRAWER, offerOf, pageObs } from "./shape.tsx";
import { standsStill } from "./standing.ts";
import { stageScene } from "./stood.ts";
import { BOARDS_DRESS } from "./skin/boards.tsx";
import { HornAlone } from "./horn.tsx";

type Props = ViewProps<Shape>;

export const PAGES = later(() => import("./between.ts"));

/** What the page he goes to is drawn with, while it is not here (by its name: the shell's `GameClient.needs`). */
export function pageNeeds(page: string): Promise<unknown> | null {
  const kind = page.split(":")[0]!;
  // The story and what lies over a page are drawn with what the title came with.
  if (PAGES.now().it !== null || ["title", "newRun", "intro", "over"].includes(kind)) return null;
  if (kind === "fight" && document.querySelector('[data-form="phone"]') === null) return null;
  return PAGES.want();
}

/** How long after they were given up on they are asked for again, while their page stands empty. */
const AGAIN_MS = 1500;

/** The pages, for one that stands there without them: asked for until they are here. */
function usePages(): typeof import("./between.ts") | null {
  const now = useLater(PAGES);
  useEffect(() => {
    if (now.it !== null) return;
    if (!now.lost) return void PAGES.want();
    const t = setTimeout(() => void PAGES.want(), AGAIN_MS);
    return () => clearTimeout(t);
  }, [now]);
  return now.it;
}

/**
 * Where the model says the page is: the presented observation's screen. A page of the map where she must first rest or
 * fix (a Rest's choice: its legal acts are `offDuty`) is the Rest's own page, and so is the last one's door.
 */
export function route(m: Model): Route {
  const v = pageObs(m)?.screen.view;
  switch (v) {
    case "encounter":
      return { view: "fight" };
    case "reward":
      return { view: "reward" };
    case "fence":
    case "study":
      return { view: "service", service: v };
    case "over":
      return { view: "ending" };
    default:
      return m.legal.some((l) => l.action.t === "offDuty") || lastDoor(m) !== null ? { view: "rest" } : { view: "run" };
  }
}

/** A page of the game: as it comes, nobody points at what lies under the mouse (pointed.ts). */
function Came(props: { readonly children: ReactNode }): ReactNode {
  usePageCame();
  return props.children;
}

/** A page between two fights by form (LN4011 to LN4014): the desk's, or on a phone box the phone's. */
function byForm(name: keyof PagesBetween): View<Shape> {
  return function Formed(props: Props) {
    const pages = usePages();
    const Page = (props.box.form === "phone" ? pages?.PHONE_PAGES : pages?.DESK_PAGES)?.[name] as ComponentType<Props> | undefined;
    return Page === undefined ? null : (
      <Barred.Provider value={pageObs(props.model)?.barred ?? null}>
        <Came><Page {...props} /></Came>
      </Barred.Provider>
    );
  };
}

/**
 * Whether the page she is on is the act's map itself, whole and in her reach: no scene over it, nothing brought up large
 * over it, and on a phone no offer of the gods beside it, which takes the end of the act.
 */
function useOnMap(props: Pick<Props, "model" | "box">): boolean {
  const { model: m, box } = props, covered = usePageCovered();
  return route(m).view === "run" && !pictureStands(m) && !covered && !(box.form === "phone" && offerOf(pageObs(m)).length > 0);
}
const PageCorner = (props: Props): ReactNode => <Corner {...props} isMap={useOnMap(props)} />;

/** The map called up over the page. Where the page under the deck is the map, that page is what she asked for. */
const MapUp = byForm("map");
function MapDrawer(props: Props) {
  const here = useOnMap(props), { send } = props;
  useLayoutEffect(() => {
    if (here) send({ kind: "drawer", open: null });
  }, [here, send]);
  return here ? null : <MapUp {...props} />;
}

/** The fight by form: phone/fight.tsx's on a phone box, the desk's elsewhere. */
function FormedFight(props: Props) {
  return <Came>{props.box.form === "phone" ? <PhoneFight {...props} /> : <Fight {...props} />}</Came>;
}
function PhoneFight(props: Props) {
  const Page = usePages()?.PhoneFight;
  return Page === undefined ? null : <Page {...props} />;
}

/** The pages. This game dresses none (dress.tsx `DRESS` null, decision 8): `dress` is the client's switch, read by none here. */
export function viewsOf(_dress: Dress | null): Views<Shape> {
  return {
    part: PAGES,
    title: Cover,
    deals: { ...BOARDS_DRESS, Page: Cover },
    run: byForm("run"),
    layer: layerOf,
    fight: FormedFight,
    reward: byForm("reward"),
    rest: byForm("rest"),
    services: { fence: byForm("fence"), study: byForm("study") },
    ending: byForm("ending"),
    drawers: { deck: byForm("deck"), draw: byForm("draw"), discard: byForm("discard"), map: MapDrawer },
    full: { [DRAWER.map]: mapPlace },
    keepsOffers: () => true,
    corner: PageCorner,
    sound: HornAlone,
    keepsS: true,
    drawerRoom: (name, m, box) => PAGES.now().it?.drawerRoom(name, m, box) ?? null,
    drawerKey: (key, m) => (route(m).view === "fight" ? drawerKey(key, m) : null),
    route,
    // A scene the run plays now, until the player has gone on from its last picture (page.ts SCENE_OVER, `:<n>` from 1);
    // a rest the run went straight on from, over the fight it came to. The corner stays live over both (`bar`).
    over: (m) => (pictureStands(m) ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: SceneOver, bar: true } : m.rest !== null && route(m).view === "fight" ? { name: "rested", view: RestedOver, bar: true } : null),
    waits: standsStill,
    stage: stageScene,
    keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
  };
}
