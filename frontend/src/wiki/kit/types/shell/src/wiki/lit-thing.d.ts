export type LitKind = "card" | "foe" | "thing" | "sign";
export type LitThing = {
    readonly to: string;
    readonly kind: LitKind;
    readonly parts: readonly (readonly Element[])[];
    readonly title: string;
    readonly says: string;
    readonly wears: string;
    readonly face?: {
        readonly upgraded: boolean;
        readonly tier?: number;
    };
    readonly zone?: string;
    readonly who?: string;
};
export type Stands = {
    readonly x: number;
    readonly y: number;
    readonly w: number;
    readonly h: number;
    readonly seam?: number;
};
