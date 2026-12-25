import type { Form, Size } from "../layout/screens.ts";
export type WikiForm = Form | "tall";
export declare const wikiForm: (box: Size, form: WikiForm) => WikiForm;
export declare const ROOM: {
    readonly desk: {
        readonly rail: 124;
        readonly foot: 0;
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
        readonly foot: 0;
        readonly line: 56;
        readonly gut: 14;
        readonly pad: 6;
        readonly back: {
            readonly x: 6;
            readonly y: 4;
            readonly w: 62;
        };
    };
    readonly tall: {
        readonly rail: 0;
        readonly foot: 66;
        readonly line: 60;
        readonly gut: 14;
        readonly pad: 8;
        readonly back: {
            readonly x: 8;
            readonly y: 7;
            readonly h: 52;
        };
    };
};
export declare const railOf: (as: WikiForm) => number;
export declare const holeOf: (box: Size, form: WikiForm) => number;
export declare const holeWide: (box: Size, form: WikiForm) => number;
export declare function stoodBack(how: "table" | "rail", box: Size, form: WikiForm): {
    readonly x: number;
    readonly y: number;
    readonly k: number;
};
