// Where the browser keeps this client's things, apart from what reads them, so the title's first script can look.

import type { ClientProfile } from "./profile.ts";

/**
 * What every key this client keeps in the browser starts with (the save, the settings, the run log box's: runlog.ts).
 * localStorage is the whole site's, so the site's build refuses two games with one prefix (save-format.json `storage`).
 */
export const STORAGE_PREFIX = "yard.noir.";
export const SAVE_KEY = `${STORAGE_PREFIX}save`;
export const SETTINGS_KEY = `${STORAGE_PREFIX}settings`;
/** The random id a browser's recorded runs go under, made with the first of them (runlog.ts). */
export const PLAYER_KEY = `${STORAGE_PREFIX}player`;

/** What the slot holds once a run was given up and none took its place: his profile, and nothing to go on with. */
export type LeftSlot = { readonly v: 1; readonly left: true; readonly profile: ClientProfile };

/** Whether what the slot holds is that. */
export const isLeft = (saved: unknown): saved is LeftSlot => typeof saved === "object" && saved !== null && (saved as Partial<LeftSlot>).left === true;
