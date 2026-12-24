export type LitKind = "card" | "foe" | "thing" | "sign";
export type LitThing = {
    readonly to: string;
    readonly kind: LitKind;
    readonly parts: readonly (readonly Element[])[];
    readonly title: string;
    readonly says: string;
    readonly wears: string;
    readonly reads?: readonly Part[];
    readonly face?: {
        readonly upgraded: boolean;
        readonly tier?: number;
    };
    readonly zone?: string;
    readonly who?: string;
    readonly meant?: true;
};
type Flat = {
    readonly x: number;
    readonly y: number;
    readonly w: number;
    readonly h: number;
};
export type Part = Flat;
export type Stands = Flat & {
    readonly seam?: number;
    readonly signs?: readonly Flat[];
};
export {};
