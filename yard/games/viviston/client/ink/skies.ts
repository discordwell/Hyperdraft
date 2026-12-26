// The painted sky of each act, in the hand that is shown (`look/dress.ts`), and its own very small copy.
import { styleA } from "../../look/dress.ts";
import now1 from "./art/sky1.webp?url&no-inline";
import now2 from "./art/sky2.webp?url&no-inline";
import now3 from "./art/sky3.webp?url&no-inline";
import soft1 from "./art/sky1-small.webp?inline";
import soft2 from "./art/sky2-small.webp?inline";
import soft3 from "./art/sky3-small.webp?inline";

const A = import.meta.glob<string>(["./art/sky*.a.webp", "!./art/sky*-small.a.webp"], { eager: true, query: "?url&no-inline", import: "default" }), SOFT = import.meta.glob<string>("./art/sky*-small.a.webp", { eager: true, query: "?inline", import: "default" });
const of = (now: string, n: number): string => (styleA ? A[`./art/sky${n}.a.webp`] : undefined) ?? now, soft = (now: string, n: number): string => (styleA ? SOFT[`./art/sky${n}-small.a.webp`] : undefined) ?? now;
export const sky1 = of(now1, 1), sky2 = of(now2, 2), sky3 = of(now3, 3);
export const SKIES = [sky1, sky2, sky3] as const, softs = [soft(soft1, 1), soft(soft2, 2), soft(soft3, 3)] as const;
