export type Form = "desk" | "phone";
export interface Rack {
  readonly x: number;
  readonly w: number;
  readonly pad: number;
  readonly card: number;
  readonly gap: number;
  readonly cols: number;
  /** Where the cards of each row begin, down the page. */
  readonly rows: readonly number[];
  readonly lip: number;
  readonly top: number;
  readonly foot: number;
}
export const RACK: Readonly<Record<Form, Rack>>;
export function boardOf(rack: Rack, row: number): number;
export const JOBS: Readonly<Record<Form, { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly head: number }>>;
