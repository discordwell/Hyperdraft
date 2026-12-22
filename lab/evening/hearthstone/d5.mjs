export default async({S,play,FIRE,at,hit,endturn,hand,hov,wait,tap,page,log,text,things})=>{ await play('Pit',FIRE); await play('Lord',[195,370],'lord'); log(await text()); }
