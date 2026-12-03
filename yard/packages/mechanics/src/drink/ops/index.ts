import type { DrinkOps } from "@yard/core";
import { drink } from "./drink.ts";
import { setDrunk } from "./setDrunk.ts";
import { addDrunk } from "./addDrunk.ts";
import { endReeling } from "./endReeling.ts";

export const drinkOps: DrinkOps = { drink, setDrunk, addDrunk, endReeling };
