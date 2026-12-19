import { makeTitle } from "../../../../packages/shell/src/cinema/scene.tsx";
import { makeStage } from "../../../../packages/shell/src/cinema/stage.tsx";
import { makeCast } from "./cast.ts";
import { makeWorld } from "./world.ts";

const mine = {
  makeWorld, makeCast, rim: 0x77f4ff, key: 0xffda91, accent: 0xffa643,
  titleHeight: 2.6, titleX: .45, titleY: -.38, turn: -.41, float: 0,
};

export const Descent = makeTitle(mine);
export const Theatre = makeStage(mine);
export const mineStyle = `
  .mine-title{position:absolute;inset:0;background:#091524;color:#ffefcf}
  .mine-title .veil{position:absolute;inset:0;background:linear-gradient(90deg,#050c19fa,#061122bf 36%,transparent 65%)}
  .mine-title h1{font:900 70px/1 Georgia,serif!important;letter-spacing:.04em;color:#ffdb8f;text-shadow:0 4px #562c18,0 8px 32px #01050a}
  .mine-title [data-words=story]{line-height:1.55;max-width:380px!important}
  .mine-title button{background:#102a31!important;border:2px solid #b09358!important;border-radius:0!important;color:#fff0c4!important;letter-spacing:.14em}
  .mine-title button:focus-visible{background:#226771!important}
  @media (hover:hover){.mine-title button:hover{background:#226771!important}}
  [data-form="phone"] .mine-title h1{font-size:32px!important;letter-spacing:.02em;text-shadow:0 2px #562c18,0 4px 16px #01050a}
  [data-form="phone"] .mine-title [data-words=story]{font-size:13px;line-height:1.35;max-width:300px!important}
  [data-form="phone"] .mine-title [data-region=title]{flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;gap:10px!important}
  [data-form="phone"] .mine-title [data-region=title]>.col{flex:none!important;gap:6px!important}
  [data-form="phone"] .mine-title [data-region=title]>.col:nth-child(2){flex-direction:row!important;flex-wrap:wrap!important;min-width:0!important;gap:8px!important}
  [data-form="phone"] .mine-title button{min-width:0!important;padding:0 12px!important;font-size:13px!important;letter-spacing:.08em}
`;
