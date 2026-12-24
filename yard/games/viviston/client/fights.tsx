// All that a fight is drawn with, the tutorial's too, and her hands on the title: the first file behind the title (`behind.ts`). Nothing that the title or the chart is drawn with may ask for it by name.
// Her hands and their ships are drawn with these, and are asked for as a fight begins (`look/late.ts`): here they come with it.
import "../look/corvettes.ts";
import "../look/high-arms.ts";
import "./late-css.ts";
import { listen } from "./steps/open.ts";

export { stageNow } from "./fight/board.tsx";
export { FightPage, board } from "./fight.tsx";
export { Greets } from "./greets.tsx";
export { LessonPage } from "./lesson/page.tsx";
export { lessonNeeds } from "./lesson/needs.ts";

// What a word on a card means is asked for from here on. (The build loads this too, for the title it draws, and has no page to listen on.)
if (typeof addEventListener === "function") listen();
