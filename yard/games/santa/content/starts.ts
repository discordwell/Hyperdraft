import type { Start } from "./doors.ts";

export const STARTS = {} as const satisfies Readonly<Record<string, Start>>;
export type StartName = keyof typeof STARTS;
