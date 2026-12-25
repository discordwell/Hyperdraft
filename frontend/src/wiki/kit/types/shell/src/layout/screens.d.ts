import type { Point, Rect, Size } from "../page.ts";
export type { Rect, Size };
export declare const WIDE: Size;
export declare const NARROW: Size;
export declare const WIDEST = 1800;
export type Fills = boolean | number;
export declare const MIN_SCALE = 0.6;
export type Form = "desk" | "phone";
export type DesignBox = {
    readonly size: Size;
    readonly scale: number;
    readonly offset: Point;
    readonly fx: number;
    readonly fy: number;
    readonly form?: Form;
    readonly bleed?: {
        readonly left: number;
        readonly right: number;
        readonly top?: number;
        readonly bottom?: number;
    };
};
export type FormRange = {
    readonly narrow: Size;
    readonly wide: Size;
    readonly minScale: number;
};
export declare const FORMS: Readonly<Record<Form, FormRange>>;
export type BoxResult = {
    readonly ok: true;
    readonly box: DesignBox;
} | {
    readonly ok: false;
    readonly reason: "landscape" | "turn" | "small";
};
export type Insets = {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
};
export declare const NO_INSETS: Insets;
export declare function boxFor(viewport: Size, form?: Form, fills?: Fills): BoxResult;
export declare const DESK_ONLY: readonly Form[];
export declare function boxOf(viewport: Size, forms: readonly Form[], insets?: Insets, fills?: Fills, bleeds?: boolean): BoxResult;
export declare function withBleed(box: DesignBox, window: number): DesignBox;
export declare function smallestFor(forms: readonly Form[]): Size;
export declare function between(narrow: Rect, wide: Rect, f: DesignBox): Rect;
export declare const rect: (x: number, y: number, w: number, h: number) => Rect;
export declare function overlaps(a: Rect, b: Rect): boolean;
export declare function bottom(r: Rect): number;
export declare function right(r: Rect): number;
type Pt = {
    readonly x: number;
    readonly y: number;
};
export declare function triangleMeetsRect(tri: readonly Pt[], r: Rect): boolean;
