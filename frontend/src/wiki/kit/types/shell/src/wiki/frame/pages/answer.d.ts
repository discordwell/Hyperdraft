import type { WhyBody } from "../../ask-site.ts";
import type { LitPage } from "../state.ts";
export declare function QuestionPage(props: {
    readonly q: string;
    readonly lit: LitPage;
}): import("react/jsx-runtime").JSX.Element;
export declare function WhyPage(props: {
    readonly reason: string;
    readonly state: WhyBody;
}): import("react/jsx-runtime").JSX.Element;
