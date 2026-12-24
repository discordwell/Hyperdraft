// What the lesson's first board cannot be seen without (`look/needs.ts`).
import type { Need } from "../../look/needs.ts";
import { needsAt } from "../../look/needs-behind.ts";
import { engine } from "../engine.ts";
import { steps } from "./steps.ts";
import { runAt } from "./table.ts";

export const lessonNeeds = (): readonly Need[] => needsAt(engine.observe(runAt(steps()[0]!.state)));
