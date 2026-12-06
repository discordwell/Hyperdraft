/**
 * The site's top-level places. `/` is the front door, where a visitor picks
 * Draft or Roguelike (owner, 2026-12-06: "I want you to update the UI for
 * allowing them to play draft or roguelike. At the beginning").
 *
 * Every way out of a card game goes back to DRAFT (the rack the visitor came
 * from); the HYPERDRAFT wordmark goes to DOOR.
 */
export const DOOR = '/';
export const DRAFT = '/draft';
export const ROGUELIKE = '/roguelike';
