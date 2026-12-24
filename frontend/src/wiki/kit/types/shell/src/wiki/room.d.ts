import type { Form, Size } from "../layout/screens.ts";
export declare const ROOM: {
    readonly desk: {
        readonly rail: 124;
        readonly line: 68;
        readonly gut: 28;
        readonly pad: 10;
        readonly back: {
            readonly x: 10;
            readonly y: 10;
            readonly w: 104;
        };
    };
    readonly phone: {
        readonly rail: 74;
        readonly line: 56;
        readonly gut: 14;
        readonly pad: 6;
        readonly back: {
            readonly x: 6;
            readonly y: 4;
            readonly w: 62;
        };
    };
};
export declare const holeOf: (box: Size, form: Form) => number;
export declare function stoodBack(how: "table" | "rail", box: Size, form: Form): {
    readonly x: number;
    readonly y: number;
    readonly k: number;
};
