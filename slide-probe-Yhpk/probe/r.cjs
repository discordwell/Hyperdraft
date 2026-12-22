const {JSDOM}=require(process.env.NODE_PATH+'/jsdom'),fs=require('fs');
(async()=>{const evil='<img src=x onerror=alert(1)></script><script>window.P=1</script>';
for(const news of [{said:evil,at:'2026-12-22T00:00:00Z'},{said:{toString:1},at:'2026-12-22T00:00:00Z'},[1],7,evil])for(const which of ['new','old']){
const d=new JSDOM('<div id=r></div>',{runScripts:'outside-only',url:'http://localhost/',pretendToBeVisual:true});const w=d.window;w.WHICH=which;w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
w.fetch=async()=>({ok:true,status:200,json:async()=>({games:[{id:'game',title:'T',difficulties:[],hook:evil,note:evil,date:'2026-12-22T00:00:00Z',news}]})});
w.eval(fs.readFileSync(__dirname+'/b.js','utf8'));await new Promise(r=>setTimeout(r,400));
const r=w.document.getElementById('r');console.log(which,JSON.stringify(news).slice(0,40),'len',r.innerHTML.length,'evil els',r.querySelectorAll('[onerror],script').length,'P',w.P,'|',r.querySelector('.shelf-new')?.innerHTML.slice(0,70),'| evil shown as text',(r.textContent.match(/onerror=/g)||[]).length);w.close()}process.exit()})()
