const R=(l,t,w,h)=>({l,t,r:l+w,b:t+h}), ov=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t));
const of=(b)=>R(b.left,b.top,b.width,b.height);
const run=(w,h,plateW)=>{ const P=m.placesOf(w,h),L=P.L, out=[];
 const spot=(who,n,x,v)=>L.spot(n,(who==='you'?x:L.lane-x)/L.lane,v);
 const mob=(at,tall)=>{const b=of(P.round(at,13*P.size.folk,(tall?30:21)*P.size.folk)); const c=(b.l+b.r)/2; return {b,face:R(b.l,b.t,b.r-b.l,(b.b-b.t)*.45),plate:R(c-plateW/2,b.b-8,plateW,18)}};
 const gives=(who,n)=>{const b=of(P.round(P.node(who,n),16*P.size.node,14*P.size.node)); const c=(b.l+b.r)/2; return R(c-21,b.t-15,42,14)};
 const pos={2:[[28,.25],[28,.76]],1:[[29,.5]],'3h':[[30,.24],[30,.77]],'5h2':[[22,.26],[22,.75],[32,.25],[32,.75]]};
 const cost=(who,n,x,v,raise,row,parts)=>{ const hb=of(P.round(spot(who,n,x,v),16*P.size.you,28*P.size.you)), c=(hb.l+hb.r)/2; const H={b:hb,face:R(hb.l+6,hb.t,hb.r-hb.l-12,(hb.b-hb.t)*.45),plate:R(c-14,hb.b-8-raise,28,18)};
  let s={}; const add=(k,a)=>{s[k]=(s[k]??0)+a};
  for(const nn of [n,n+1,n-1]) if(nn>=0&&nn<3){ const near=nn!==n; for(const [mx,mv] of (near?pos[2]:row)){ for(const tall of [true,false]){ const M=mob(spot(who,nn,mx,mv),tall);
    add('plateOnFace',ov(H.plate,M.face)*3); add('plates',ov(H.plate,M.plate)*4); add('plateOnMyFace',ov(H.face,M.plate)*2);
    add('bodies', who==='you'? ov(H.b,M.face)*1 : ov(H.face,M.b)*1); } }
    add('gives',ov(H.face,gives(who,nn))*1.5+ov(H.plate,gives(who,nn))*3); const nb=of(P.round(P.node(who,nn),16*P.size.node,12*P.size.node)); add('pile',ov(H.face,nb)*.3) }
  const right=hb.r-w; add('off',Math.max(0,right+2)*200); return [Object.values(s).reduce((a,b)=>a+b,0),s]; };
 return {P,cost,pos} };
