import type { DrinkOps } from "@yard/core";
import { drink } from "./drink.ts";
import { setDrunk } from "./setDrunk.ts";
import { addDrunk } from "./addDrunk.ts";
import { restoreSymbols } from "./restoreSymbols.ts";

export const drinkOps: DrinkOps = { drink, setDrunk, addDrunk, restoreSymbols };
