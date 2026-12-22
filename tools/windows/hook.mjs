import { registerHooks } from "node:module";
const base="file://~/wt/contract/yard/packages/shell/src/x.ts";
registerHooks({ resolve(s,c,n){ return s==="three"||s.startsWith("three/") ? n(s,{...c,parentURL:base}) : n(s,c); } });
