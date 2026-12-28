// A boss opened directly, by the page's address: `?trial&start=bessemer`, or a rider's own carriage, `?trial&start=nell`, and
// `?trial` alone for their names (asked for so, 2026-12-24). All of it is trial.tsx's, a part of the script that no other page asks for.

import { later } from "../../../packages/shell/src/app/later.ts";

export const TRIAL = later(() => import("./trial.tsx"));

const asked = (): URLSearchParams => new URLSearchParams(globalThis.location?.search ?? "");
export const isTrial = (): boolean => asked().has("trial");
/** The boss the address names. */
export const triedNow = (): string | null => (isTrial() ? asked().get("start") : null);
