// All that comes behind the title in one file (`behind.ts`). Nothing that the title or the chart is drawn with may ask for it by name.
import { useEffect, useState } from "react";
import { ahead, sparing } from "../../../packages/shell/src/art/ahead.ts";
import { AskFurther, AskHome, AskRoom } from "../look/asked.tsx";
import { AskedPage } from "../look/aboard.tsx";
import { DockPage } from "../look/dock.tsx";
import { DriftPage } from "../look/drift.tsx";
import { LastPage } from "../look/ending.tsx";
import { FieldPage } from "../look/field.tsx";
import { GrowPage } from "../look/grow.tsx";
import { HerPage as LookHerPage } from "../look/her-page.tsx";
import { HeldPage } from "../look/hold.tsx";
import { NewArmPage } from "../look/new-arm.tsx";
import { CrossingPage } from "../look/seam.tsx";
import { CallPage } from "../look/signal.tsx";
import { useAhead } from "../look/ahead.ts";
import { comesNext } from "../look/needs-behind.ts";
import { wanted } from "../look/wanted.ts";
import { ChartPage } from "./chart.tsx";
import { PortPage } from "./dock-page.tsx";
import { EndPage } from "./ending.tsx";
import { GraveyardPage, QuietPage } from "./found.tsx";
import { AT_HER } from "./frame.ts";
import { HerPage } from "./her-page.tsx";
import { HandsPage } from "./hold.tsx";
import { Opened } from "./opened.tsx";
import { AboardPage, ArmPage, FurtherPage, HomePage, PartsPage, RoomPage, SeamPage, SignalPage, WrecksPage } from "./pages.tsx";
import { goesOnWith } from "./needs.ts";
import type { Props } from "./parts.tsx";
import { isPhone } from "./parts.tsx";
import { bits } from "./steps/explain.ts";
import { listen } from "./steps/open.ts";
import { wordsAre } from "./steps/said.tsx";
// Her hands and their ships are drawn with these, and are asked for as a fight begins (`look/late.ts`): here they come with it.
import "../look/corvettes.ts";
import "../look/high-arms.ts";

export { stageNow } from "./fight/board.tsx";
export { FightPage, board } from "./fight.tsx";
export { Greets } from "./greets.tsx";
export { Open as Wiki } from "./handbook/open.tsx";
export { Over } from "./her-page.tsx";
export { LessonPage } from "./lesson/page.tsx";
export { comesNext, needsAt } from "../look/needs-behind.ts";
export { lessonNeeds } from "./lesson/needs.ts";
export { readAhead } from "../wiki/pages.ts";

// The words on every card open from here on. (The build loads this too, for the title it draws, and has no page to listen on.)
wordsAre(bits);
if (typeof addEventListener === "function") listen();

/** What is fetched and drawn ahead for as long as a page stands. */
export function Soon({ model: { obs, newest } }: Props) {
  useAhead(wanted ? obs : null, wanted ? newest : null, wanted ? goesOnWith() : null);
  // The shell looks for no more once a list is at its end, and until this file is here ours is short.
  useEffect(() => { if (wanted && !sparing()) ahead.next(() => comesNext(newest ?? goesOnWith())); }, [newest]);
  return null;
}

export const Ending = wanted ? LastPage : EndPage;
export const SERVICES = wanted
  ? { aboard: AskedPage, further: AskFurther, home: AskHome, room: AskRoom, port: DockPage, quiet: DriftPage, graveyard: FieldPage, signal: CallPage, seam: CrossingPage }
  : { aboard: AboardPage, further: FurtherPage, home: HomePage, room: RoomPage, port: PortPage, quiet: QuietPage, graveyard: GraveyardPage, signal: SignalPage, seam: SeamPage };
export function Reward(props: Props) {
  const page = props.model.obs?.page;
  if (page === undefined || !("ask" in page)) return null;
  return page.ask === "wrecks" ? (wanted ? <HeldPage {...props} /> : AT_HER.hands[props.box.form ?? "desk"] ? <HandsPage {...props} /> : <WrecksPage {...props} />) : page.ask === "arm" ? (wanted && !isPhone(props.box) ? <NewArmPage {...props} /> : <ArmPage {...props} />) : wanted ? <GrowPage {...props} /> : <PartsPage {...props} />;
}
/** All of her, and the chart, as they lie open over a page. */
export const HerOpen = (props: Props) => <Opened {...props}>{(mine) => (wanted ? <LookHerPage {...mine} /> : <HerPage {...mine} />)}</Opened>;
export function ChartOpen(props: Props) {
  const [stop, at] = useState<string | null>(null);
  return <Opened {...props} beside={stop === null ? null : () => at(null)}>{(mine) => <ChartPage {...mine} seen={{ stop, at }} />}</Opened>;
}
