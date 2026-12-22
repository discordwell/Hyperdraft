import type { CaseOps } from "@yard/core";
import { fill } from "./fill.ts";
import { spendLimit } from "./spendLimit.ts";
import { rewriteStep } from "./rewriteStep.ts";
import { advance } from "./advance.ts";
import { meter } from "./meter.ts";
import { anySymbol } from "./anySymbol.ts";
import { cuff } from "./cuff.ts";

export const caseOps: CaseOps = { fill, spendLimit, rewriteStep, advance, meter, anySymbol, cuff };
