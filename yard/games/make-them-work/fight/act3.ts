// Act 3: who lives there, what they do and where they are. people.ts and jobs.ts take it in.

import type { Job } from "./jobs.ts";
import type { Building, Person } from "./people.ts";

/** The jobs nobody else has, by the name people.ts `Does` calls them. */
export type DoesInAct3 = never;
export const ACT3_JOBS: Readonly<Record<DoesInAct3, Job>> = {};
export const ACT3_PEOPLE: Readonly<Record<string, Person>> = {};
export const ACT3_BUILDINGS: Readonly<Record<string, Building>> = {};
