type Fetch = (url: string, init?: RequestInit) => Promise<Response>;
export type WhyState = {
    readonly hand?: readonly string[];
    readonly table?: unknown;
};
export declare const MOST_ASKED = 300;
export declare const ASK_MS = 25000;
export declare const cutQuestion: (q: string) => string;
export declare const hostedPage: (path?: string) => boolean;
export type WhyBody = {
    readonly action: string | null;
    readonly reason: string;
} & WhyState;
export type ModelAnswer = {
    readonly answer: string;
    readonly pages: readonly string[];
    readonly held: boolean;
};
export declare function askModel(q: string, opts?: {
    readonly kind?: "ask" | "why";
    readonly state?: WhyBody;
    readonly act?: number;
    readonly fetch?: Fetch;
    readonly ms?: number;
}): Promise<ModelAnswer | null>;
export {};
