import { Fragment } from "react";
import { signed } from "../rules/plus.ts";

/** Words in which a part may be named: the sign of one that was made better (rules/plus.ts) has the one colour, letters that never get too small, and the line of the word before it. */
export const Signed = ({ children }: { readonly children: string }) => <>{signed(children).map(({ text, plus }, i) => (plus === "" ? <Fragment key={i}>{text}</Fragment> : <span key={i} className="hf-signed">{text}<span className="hf-plus">{plus}</span></span>))}</>;
