// The painted sky of each act, in the hand that is shown (`look/dress.ts`).
import { styleA } from "../../look/dress.ts";
import now1 from "./art/sky1.webp?url&no-inline";
import now2 from "./art/sky2.webp?url&no-inline";
import now3 from "./art/sky3.webp?url&no-inline";

const A = import.meta.glob<string>("./art/sky*.a.webp", { eager: true, query: "?url&no-inline", import: "default" });
const of = (now: string, n: number): string => (styleA ? A[`./art/sky${n}.a.webp`] : undefined) ?? now;
export const sky1 = of(now1, 1), sky2 = of(now2, 2), sky3 = of(now3, 3);
