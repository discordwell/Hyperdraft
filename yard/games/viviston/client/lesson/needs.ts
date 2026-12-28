// What the lesson's first board cannot be seen without (`look/needs.ts`).
import { type Need, needsFirst } from "../../look/needs.ts";
import { engine } from "../engine.ts";
import { steps } from "./steps.ts";
import { runAt } from "./table.ts";

export const lessonNeeds = (): readonly Need[] => needsFirst(engine.observe(runAt(steps()[0]!.state)));
