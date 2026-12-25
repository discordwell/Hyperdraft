import type { ReactNode } from "react";
import type { FoeEntry, Turn, TurnSign } from "../../../../wiki/src/entries.ts";
import type { Size } from "../../layout/screens.ts";
import type { LitThing } from "../lit-thing.ts";
import type { Wiki } from "./made.ts";
import type { LitPage } from "./state.ts";
type At = {
    readonly x: number;
    readonly y: number;
};
export type Near = {
    readonly x: number;
    readonly y: number;
    readonly w: number;
    readonly h: number;
};
export type PeekOf = {
    readonly to: string;
    readonly near: Near;
    readonly thing: LitThing | null;
};
export declare function besides(near: Near, size: Size, room: Size, corner?: Size): At;
export declare function sheetAt(near: Near, high: number, room: Size): {
    readonly y: number;
    readonly most: number;
    readonly hangs: boolean;
};
export declare function useBeside(near: Near, sheet?: boolean): import("react").RefObject<HTMLDivElement>;
export declare function Said(props: {
    readonly text: string;
    readonly near: Near;
}): import("react/jsx-runtime").JSX.Element;
export declare function Peek(props: {
    readonly of: PeekOf;
    readonly level: number;
    readonly lit: LitPage;
}): import("react/jsx-runtime").JSX.Element;
export declare function fewTurns(w: Wiki, f: FoeEntry, hard: boolean, fight: LitPage["fight"], over: readonly TurnSign[] | null, act?: number): {
    readonly turns: readonly Turn[];
    readonly now: boolean;
    readonly any: readonly Turn[];
};
export declare function nowSaid(thing: LitThing | null, own: string): string | null;
export declare function Short(props: {
    readonly to: string;
    readonly thing: LitThing | null;
    readonly lit: LitPage;
    readonly go?: boolean;
}): ReactNode;
export {};
