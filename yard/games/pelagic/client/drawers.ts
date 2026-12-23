// The drawers over a run's pages (views.tsx), by name, and what each is called: on its button (bar.tsx, line.tsx), in the
// button's words and over the drawer itself.

/** The Gang page. */
export const GANG_DRAWER = "gang";
/** The act's map. */
export const MAP_DRAWER = "map";
/** Every keepsake held, where a phone's bar has no room for them all. */
export const KEEPSAKE_DRAWER = "keepsakes";

export const DRAWERS = { [GANG_DRAWER]: "The Gang", [MAP_DRAWER]: "Map", [KEEPSAKE_DRAWER]: "Keepsakes" } as const;
