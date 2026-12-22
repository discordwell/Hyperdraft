// The base alone, with no rule of its own: a plain turn of the made-up fight.
import { mount } from "../base/page.tsx";
import { plain } from "../base/plain.ts";
mount({ name: "bare", backdrop: "bg.sparks.fight", start: plain });
