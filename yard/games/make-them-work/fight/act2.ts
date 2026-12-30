// Act 2: who lives there, what they do and where they are. people.ts and jobs.ts take it in.

import type { Job } from "./jobs.ts";
import type { Building, Person } from "./people.ts";

/** The jobs nobody else has, by the name people.ts `Does` calls them. */
export type DoesInAct2 = never;
export const ACT2_JOBS: Readonly<Record<DoesInAct2, Job>> = {};
export const ACT2_PEOPLE: Readonly<Record<string, Person>> = {};
export const ACT2_BUILDINGS: Readonly<Record<string, Building>> = {};
