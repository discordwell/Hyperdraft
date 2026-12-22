import http from 'node:http'; import { open } from '~/tools/browse.mjs'
const S={}; const A=Object.getPrototypeOf(async function(){}).constructor
http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',async()=>{let out;try{
 const u=new URL(q.url,'http://x'); const size=u.searchParams.get('s')||'desk'
 if(!S[size]) S[size]=await open({size,delay:60,dir:'./shots'})
 const h=S[size]; h.sleep=ms=>new Promise(o=>setTimeout(o,ms)); h.v=h.v||{}
 const f=new A('page','shot','problems','sleep','v','context','h',b)
 out=await Promise.race([f(h.page,h.shot,h.problems,h.sleep,h.v,h.context,h),new Promise((_,n)=>setTimeout(()=>n(new Error('90s')),90000))])
 }catch(e){out='ERR '+String(e).slice(0,600)} r.end(typeof out==='string'?out:JSON.stringify(out,null,1)??'')})}).listen(18402,'127.0.0.1')
