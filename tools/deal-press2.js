const dir="~/moth-tools/shots/";
const p=pages.press; 
log(await p.evaluate(()=>{const o=window.__yard.observation();return JSON.stringify(o===null?null:{view:o.screen.view,act:o.run.act,deal:o.run.deal??o.run.tuning??null,run:Object.keys(o.run).join(" ")})}));
log(p.errs);
