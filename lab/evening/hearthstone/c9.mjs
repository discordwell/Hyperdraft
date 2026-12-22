export default async({S,endturn,hand,hov})=>{ await endturn(); for(const h of (await hand()).slice(-2)) await hov([[h[1],h[2]]]); }
