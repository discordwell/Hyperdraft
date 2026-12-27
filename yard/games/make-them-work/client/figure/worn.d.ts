export function wornOn(id: string): { readonly side: number; readonly data: Uint8ClampedArray };
/** A glove or a pair by itself, or null where the piece is none. */
export function gloves(id: string): { readonly w: number; readonly h: number; readonly data: Uint8ClampedArray } | null;
