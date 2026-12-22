
'use strict';
const $=s=>document.querySelector(s), ART='pics/assets/card_art/depths/submarine_fleet/';
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ── the cards, as the code has them ─────────────────────────────────────── */
const CARDS={ // t torpedoes, s sonar, a power, h hull, fl the deepest it goes, un power added while dark, hom loses nothing to distance
 umbra:{n:'Flagship Umbra',f:'pressure_hull_veteran',t:0,s:0,a:2,h:25,fl:3,flag:1,x:'Silent: pay 1 Sonar as it fires, and it stays dark. Lose it and you lose.',k:.53,cy:.585,wl:.6,bow:.03,left:1,belly:.592,dk:3,lift:2.6,cool:1,bare:1},
 diesel:{n:'Diesel Whisper',f:'diesel_whisper',t:2,s:0,a:2,h:3,fl:3,x:'When it is found, draw 2 cards.',k:.37,cy:.47,wl:.255,bow:.99,lift:1.75,pk:.86,warm:[.3,.35,.45]},
 stalk:{n:'Stalker',f:'stalker_sub',t:2,s:0,a:2,h:2,fl:3,x:'Silent: pay 1 Sonar as it fires, and it stays dark. Nobody can guard before they have found it.',k:.42,cy:.515,bow:.935},
 snork:{n:'Snorkel Boat',f:'snorkel_stalker',t:2,s:0,a:2,h:2,fl:2,un:2,x:'Ambush: 2 more power while it is dark.',k:.48,cy:.515,bow:.965},
 night:{n:'Night Hunter',f:'u_class_stalker',t:3,s:1,a:3,h:3,fl:3,x:'When it sinks a boat, it goes dark.',k:.42,cy:.33,bow:.1,left:1,edge:1,turn:.36},
 phantom:{n:'Phantom',f:'type_xxi_phantom',t:5,s:1,a:5,h:4,fl:3,hom:1,x:'Silent: pay 1 Sonar as it fires, and it stays dark. Homing: its torpedo loses nothing to distance.',k:.44,cy:.56,wl:.585,bow:.955},
 jam:{n:'Jammer Boat',f:'sonar_jammer',t:2,s:0,a:1,h:4,fl:3,x:'Looking at your other boats costs 1 Sonar more.',k:.36,cy:.5,bow:.2,left:1},
 whisper:{n:'Whisper Below',f:'whisper_below',t:0,s:1,act:1,x:'One of your boats dives a depth, and the enemy forgets what it is.'},
 post:{n:'Listening Post',f:'bottom_crawler_probe',t:0,s:1,a:0,h:3,fl:2,x:'At the start of your turn, gain 1 Sonar.',k:.36,cy:.6,bow:.82},
 levi:{n:'Flagship Leviathan',f:'coelacanth_class',t:0,s:0,a:2,h:25,flag:1,x:'Dives as deep as the sea goes. Sink it and you win.',k:.42,cy:.48,bow:.915},
 diver:{n:'Salvage Diver',f:'salvage_diver',t:2,s:0,a:2,h:3,x:'When it dives to Crush, it takes back the last boat you sank.',k:.37,cy:.45,bow:.99,dk:.95,pk:.9},
 shadow:{n:'Shadow Vector',f:'shadow_vector',t:4,s:0,a:4,h:4,x:'When it rises, it loads again.',k:.46,cy:.47,bow:.985,turn:.07,dk:1.3,bare:1},
 triton:{n:'Triton',f:'triton_class',t:7,s:0,a:8,h:8,hom:1,x:'Homing: its torpedo loses nothing to distance.',k:.66,cy:.47,bow:.96}
};
/* outlines traced by eye, in thousandths of the painting */
const CUT={
 stalk:'80 500 150 478 240 462 310 448 316 420 312 385 345 362 352 340 368 332 373 360 385 355 387 262 394 262 399 360 426 362 431 400 431 432 500 418 590 403 660 389 760 377 850 373 890 382 920 410 938 460 941 500 933 560 915 612 885 652 850 673 800 676 700 666 600 656 500 646 400 626 300 602 200 574 130 547 92 525',
 triton:'40 480 45 455 110 440 180 420 250 410 285 405 288 360 283 345 295 340 296 305 309 292 311 200 317 200 321 290 350 286 354 213 363 213 367 285 370 160 376 160 379 280 388 268 398 290 400 335 435 337 435 345 405 352 406 400 470 390 555 370 565 361 590 364 600 382 690 372 760 361 850 356 900 367 936 395 959 440 963 480 951 520 926 550 880 573 800 582 740 582 680 592 600 594 500 590 400 584 300 574 200 557 110 542 60 527 40 505',
 snork:'60 505 82 488 150 482 260 470 400 480 540 480 545 450 560 440 582 440 584 402 588 402 589 438 601 435 602 390 610 390 611 437 640 440 642 356 649 356 651 430 674 430 670 450 672 480 712 471 800 482 900 488 970 489 976 497 955 521 930 546 890 558 840 565 780 574 700 577 500 578 340 577 305 567 290 552 200 547 140 557 90 552 78 522',
 levi:'60 500 100 468 160 455 250 440 303 432 300 375 273 365 268 330 310 308 330 290 345 270 366 268 376 282 402 280 404 150 411 150 413 280 450 290 453 345 456 405 550 385 690 360 725 338 750 320 787 316 830 345 870 350 896 365 916 400 921 470 912 530 888 570 850 594 800 604 700 602 600 597 500 590 400 580 300 567 200 557 120 547 82 525',
 diesel:'3 480 6 430 22 385 50 345 82 318 112 300 180 293 242 288 245 222 248 288 330 285 420 282 424 200 424 156 440 150 443 118 450 112 456 118 459 146 466 144 466 108 474 106 478 142 479 30 482 30 484 144 494 144 500 70 508 70 514 30 528 28 532 142 537 142 538 40 541 40 543 144 560 146 575 136 590 150 612 152 622 162 634 196 655 230 672 240 690 268 758 276 784 286 786 212 789 212 791 288 870 298 930 318 962 344 984 384 996 430 998 480 996 530 982 572 955 606 920 628 880 642 800 654 700 660 560 662 400 661 250 657 150 650 95 632 52 604 22 565 7 525',
 umbra:'26 548 30 536 42 531 100 532 200 536 300 540 390 544 424 545 430 524 390 521 388 515 430 514 440 510 452 512 452 518 441 524 445 546 486 549 490 505 487 453 534 451 539 449 540 385 542 330 544 330 546 385 548 448 550 448 551 402 554 402 555 449 582 455 588 484 640 487 640 508 637 516 641 556 720 563 800 569 880 575 945 582 965 590 966 598 940 604 860 611 780 617 700 623 620 629 520 635 400 639 260 638 160 630 100 618 62 600 42 578',
 shadow:'36 522 60 514 120 499 200 478 270 460 303 446 308 430 322 414 340 412 346 434 358 430 362 396 352 350 366 344 386 340 387 268 390 268 393 338 397 300 399 300 402 337 404 280 406 280 409 336 430 335 434 320 439 320 442 335 468 341 476 384 484 418 560 410 620 402 700 392 800 380 880 368 950 358 984 357 990 364 981 402 962 450 934 500 900 540 860 565 800 584 740 594 680 588 620 572 560 564 480 562 400 563 300 567 200 575 140 582 112 578 70 560 45 542',
 diver:'2 400 8 345 60 308 200 317 325 317 329 287 408 284 410 229 462 214 480 222 482 248 500 246 504 92 519 92 521 240 589 250 587 143 603 138 605 72 614 72 616 290 641 295 646 319 800 319 870 324 900 311 960 310 990 334 998 400 996 480 980 535 940 562 850 582 700 594 500 594 300 590 150 582 60 562 18 522 4 470',
 phantom:'52 556 70 547 180 542 290 527 380 539 560 539 565 510 600 500 640 499 637 453 644 453 646 498 663 497 663 433 671 433 673 497 682 495 682 408 689 408 691 490 713 490 713 512 715 540 800 534 900 544 958 549 959 594 900 604 700 609 400 609 200 606 90 602 58 580',
 night:'55 500 62 460 90 420 140 375 200 310 235 262 255 180 262 110 300 92 345 105 352 150 370 165 440 105 520 40 580 -10 1010 -10 1010 140 960 175 900 215 800 270 725 318 722 400 690 425 715 470 670 500 630 490 600 440 540 425 480 460 400 505 300 545 200 575 120 582 75 555',
 post:'190 440 240 425 290 400 310 378 415 312 450 318 520 366 600 398 680 468 702 500 760 503 805 560 830 650 930 790 860 830 560 810 420 775 370 745 250 700 215 645 175 540'
};
const FEATHER={post:30,night:12};
const LAMP={stalk:[.597,.49],snork:[.567,.507],levi:[.585,.507],triton:[.402,.448],post:[.62,.58],diesel:[.5,.46],umbra:[.515,.5],shadow:[.43,.375],diver:[.5,.42],phantom:[.6,.53]};

/* ── numbers and marks ───────────────────────────────────────────────────── */
let clip=0;
const bez=(p,n=9)=>{const o=[];for(let i=1;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6],u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7]])}return o};
const run=(...q)=>{const o=[];for(const p of q){if(p.length==8)o.push(...bez(p));else for(let i=1;i<=6;i++)o.push([mix(p[0],p[2],i/6),mix(p[1],p[3],i/6)])}return o};
const FORM={hul:[48,46,run([3,4,45,4],[45,4,45,20],[45,20,45,36,36,43,24,43],[24,43,12,43,3,36,3,20],[3,20,3,4])],
 atk:[58,46,run([4,4,28,4],[28,4,45,4,55,15,55,23],[55,23,55,31,45,42,28,42],[28,42,4,42],[4,42,4,4])],
 tor:[86,40,run([20,5,60,5],[60,5,74,5,82,13,82,20],[82,20,82,27,74,35,60,35],[60,35,20,35],[20,35,20,5])],
 son:[46,46,run([23,3,34,3,43,12,43,23],[43,23,43,34,34,43,23,43],[23,43,12,43,3,34,3,23],[3,23,3,12,12,3,23,3])]};
function brushed(pts,seed,a=.75){const R=rng(seed*7919+13),n=pts.length,k=[...Array(5)].map(()=>[R()*6.3,R()-.5]);return'M'+pts.map(([x,y],i)=>{const t=i/n*6.283;let d=0,e=0;k.forEach(([p,m],j)=>{d+=Math.sin(t*(j+2)+p)*m;e+=Math.cos(t*(j+2)+p*2)*m});return(x+d*a).toFixed(1)+' '+(y+e*a).toFixed(1)}).join('L')+'Z'}
function tk(kind,v,o={}){ // hand-cut plates: no two edges alike, a little brush drag in the paint
 const [w,h,pts]=FORM[kind],sd=(String(v).charCodeAt(0)%11)+kind.charCodeAt(0)+(o.l?3:0),R=rng(sd),id='k'+(clip++),P0=brushed(pts,sd,kind=='son'?.55:.8);
 const fill={hul:'url(#gh)',atk:'url(#gl)',tor:'url(#gb)',son:'url(#gs)'}[kind],edge={hul:'#14242b',atk:'#350d08',tor:'#2a1b07',son:'#cdb47c'}[kind],f=o.max?clamp(1-v/o.max,0,1):0;
 let drag='';for(let i=0;i<9;i++){const y=5+R()*(h-9),x=R()*w*.5,l=w*(.25+R()*.5);drag+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${(l/2).toFixed(1)} ${(R()*2-1).toFixed(1)} ${l.toFixed(1)} 0" stroke="${R()<.5?'#fff':'#000'}" stroke-width="${(.6+R()*2).toFixed(1)}" opacity="${(.06+R()*.11).toFixed(2)}" fill="none"/>`}
 const flood=f?`<path d="M0 ${(42-37*f).toFixed(1)}q6 -3 12 0t12 0t12 0t12 0V48H0Z" fill="#3b8d92" opacity=".92"/><path d="M0 ${(42-37*f).toFixed(1)}q6 -3 12 0t12 0t12 0t12 0" fill="none" stroke="#d6efe2" stroke-width="1.6" opacity=".8"/>`:'';
 const more=kind=='atk'?'<path d="M8 9H27C37 9 45 13 49 19" fill="none" stroke="#f0a283" stroke-width="1.800" opacity=".6"/>':kind=='tor'?'<path d="M66 6V34" stroke="#4d350f" stroke-width="1.800"/><path d="M24 9.500H60" stroke="#fdeec4" stroke-width="1.800" opacity=".7"/>':kind=='son'?'<circle cx="23" cy="23" r="13" fill="none" stroke="#8fdcc8" stroke-width="1.100" opacity=".55"/><path d="M23 3V43M3 23H43" stroke="#8fdcc8" stroke-width=".9" opacity=".38"/>':'';
 const tail=kind=='tor'?`<path d="M22 8L13 1.500H5.500L11.500 14V26L5.500 38.500H13L22 32Z" fill="#86612a" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="6" cy="20" rx="2.400" ry="9" fill="#3a2a10"/>`:'';
 return `<i class="tk ${kind} ${(o.c||'')+(o.l?' l':'')}" style="${o.s?`--s:${o.s}px`:''}"><svg viewBox="0 0 ${w} ${h}"><g ${o.l?`transform="translate(${w} 0) scale(-1 1)"`:''}>${tail}<clipPath id="${id}"><path d="${P0}"/></clipPath><path d="${P0}" fill="${fill}"/><g clip-path="url(#${id})">${flood}${more}${drag}</g><path d="${P0}" fill="none" stroke="${edge}" stroke-width="${kind=='son'?3.4:2.7}" stroke-linejoin="round"/></g></svg><b>${v}</b></i>`;
}
const eye=(open,s)=>`<svg class="eye" style="${s?`height:${s}px`:''}" viewBox="0 0 44 28"><path d="M2 14C10 3 34 3 42 14C34 25 10 25 2 14Z" fill="${open?'#f1ead3':'none'}" stroke="${open?'#17262c':'#f1ead3'}" stroke-width="2.6"/>${open?'<circle cx="22" cy="14" r="7" fill="#17262c"/><circle cx="24.500" cy="11.500" r="2" fill="#f1ead3"/>':'<path d="M7 25L37 3" stroke="#f1ead3" stroke-width="3"/>'}</svg>`;
const arr=(l)=>`<svg class="arr" style="height:20px;width:16px;${l?'transform:scaleX(-1)':''}" viewBox="0 0 16 20"><path d="M2 2L14 10L2 18Z" fill="#f1ead3" stroke="#17262c" stroke-width="1.5"/></svg>`;
const ICON={card:'<svg viewBox="0 0 30 34"><path d="M4 3H26V31H4Z" fill="none" stroke="#f1ead3" stroke-width="3"/><path d="M4 22L12 14L18 20L22 17L26 21V31H4Z" fill="#f1ead3"/></svg>',
 dive:'<svg viewBox="0 0 30 34"><path d="M2 6q6.500 -5 13 0t13 0" fill="none" stroke="#f1ead3" stroke-width="3"/><path d="M15 12V30M7 22L15 31L23 22" fill="none" stroke="#f1ead3" stroke-width="3.400"/></svg>',
 fire:'<svg viewBox="0 0 54 34"><path d="M50 10H24C12 10 5 14 5 18S12 26 24 26H50L46 18Z" fill="#c4482e" stroke="#f1ead3" stroke-width="2.400"/></svg>'};

/* ── layout: the same sea, stood up differently on a phone ───────────────── */
let W=0,H=0,D=1,phone=false,L={};
const POS={ // x of each boat, desk and phone, as a share of the width
 diesel:[.43,.395],stalk:[.152,.205],snork:[.376,.27],umbra:[.214,.25],diver:[.76,.735],shadow:[.868,.83],levi:[.72,.86],triton:[.752,.72]};
function layout(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);phone=W<700;
 if(phone){const wl=112,p=(H-230-wl)/4.72;L={wl,band:[wl+6,wl+p*1.02,wl+p*2.02,wl+p*3.02,wl+p*4.02],u:560,cw:106,hy:H-214,mid:.5*W};}
 else{const wl=H*.212,p=(H*.80-wl)/4.35;L={wl,band:[wl+8,wl+p*1.08,wl+p*2.1,wl+p*3.12,wl+p*4.12],u:Math.min(W*.68,H*1.26),cw:Math.min(158,H*.17),hy:H-Math.min(158,H*.17)-24,mid:.566*W};}
 L.lead=phone?17:36;L.floor=(L.band[S.light]+L.band[S.light+1])/2+2;
}
const bandAt=y=>{let b=0,d=1e9;L.band.forEach((v,i)=>{const e=Math.abs(v+(i?0:20)-y);if(e<d){d=e;b=i}});return b};

/* ── the state of the match ──────────────────────────────────────────────── */
let S,undo=[],mode=1;
function fresh(){return{turn:5,light:1,sink:2,t:5,s:4,ft:4,fs:3,fh:4,draw:['stalk','diesel'],
 hand:['night','phantom','jam','whisper','post'],
 boats:[{id:'umbra',c:'umbra',me:1,b:3,h:21,r:1,g:1},{id:'diesel',c:'diesel',me:1,b:0,h:3,r:1},{id:'stalk',c:'stalk',me:1,b:1,h:2,r:1},{id:'snork',c:'snork',me:1,b:2,h:2,r:1,mv:1},
  {id:'levi',c:'levi',b:3,h:18,f:0},{id:'diver',c:'diver',b:1,h:3,f:0},{id:'shadow',c:'shadow',b:2,h:4,f:0},{id:'triton',c:'triton',b:4,h:8,f:0}]}}
S=fresh();
const boat=id=>S.boats.find(b=>b.id==id), card=b=>CARDS[b.c];
const seen=b=>b.me?(b.g||b.b<=S.light):(b.f||b.b<=S.light);
const price=b=>seen(b)?0:Math.max(1,b.b-S.light);
function shot(a,t){const c=card(a),un=c.un&&!seen(a)?c.un:0,d=c.hom?0:Math.abs(a.b-t.b);return{a:c.a,un,d,hit:Math.max(0,c.a+un-d)}}
const inWay=b=>{const i=S.incoming;if(!i)return 0;const f=boat(i.by).b,t=boat(i.at).b;return b.me&&b.r&&b.b>=Math.min(f,t)&&b.b<=Math.max(f,t)};

/* ── paint: what is made once ────────────────────────────────────────────── */
const IMG={},SPR={};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const load=f=>IMG[f]||(IMG[f]=new Promise(ok=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=ART+encodeURIComponent(f)+'.png'}));
function lift(img,sz,n,sx=0,sy=0,sw=1,sh=1){ // the paintings are night; bring them up as if the water had light in it
 const c=mk(sz*sw,sz*sh),g=c.getContext('2d');g.drawImage(img,sx*img.width,sy*img.height,sw*img.width,sh*img.height,0,0,c.width,c.height);
 g.globalCompositeOperation='screen';while(n>0){g.globalAlpha=Math.min(1,n);g.drawImage(c,0,0);n--}
 g.globalAlpha=1;g.globalCompositeOperation='source-over';return c}
function outline(g,pts,s,smooth){g.beginPath();for(let i=0;i<pts.length;i+=2)g[i?'lineTo':'moveTo'](pts[i]*s,pts[i+1]*s);g.closePath()}
function softmask(sz,pts,feather,grow=0){ // a feathered cut-out by way of a shadow: works everywhere
 const c=mk(sz,sz),g=c.getContext('2d'),o=sz*3;g.shadowColor='#000';g.shadowBlur=feather;g.shadowOffsetX=o;g.translate(-o,0);outline(g,pts,sz/1000);g.fill();
 if(grow){g.globalCompositeOperation='destination-out';g.lineWidth=grow;g.lineJoin='round';g.stroke()}return c}
function sprite(id,img){
 const C=CARDS[id],sz=Math.round(clamp(L.u*C.k*D*(phone?1.05:1),300,1100)),cut=CUT[id]?CUT[id].split(' ').map(Number):null;
 const make=(n,tint,cutin)=>{const p=lift(img,sz,n),g=p.getContext('2d');if(C.belly){const y=C.belly*sz,q=mk(sz,sz);q.getContext('2d').drawImage(p,0,0);g.save();g.beginPath();g.rect(0,y,sz,sz);g.clip();g.translate(0,2*y);g.scale(1,-1);g.drawImage(q,0,0);g.restore();const r=g.createLinearGradient(0,y-sz*.01,0,y+sz*.05);r.addColorStop(0,'rgba(2,10,18,0)');r.addColorStop(1,'rgba(2,10,18,.8)');g.fillStyle=r;g.fillRect(0,y-sz*.01,sz,sz)}tint(g);
  g.globalCompositeOperation='destination-in';
  if(cut)g.drawImage(softmask(sz,cut,(FEATHER[id]||5)*sz/1000*(cutin?.8:1.3),cutin&&!FEATHER[id]?sz*.008:0),0,0);
  else{const r=g.createRadialGradient(sz/2,sz*C.cy,sz*.16,sz/2,sz*C.cy,sz*.46);r.addColorStop(0,'#000');r.addColorStop(.62,'rgba(0,0,0,.9)');r.addColorStop(1,'transparent');g.fillStyle=r;g.fillRect(0,0,sz,sz)}
  if(C.edge)for(const [x0,y0,x1,y1] of [[1,0,.8,0],[0,0,0,.13]]){const e=g.createLinearGradient(x0*sz,y0*sz,x1*sz,y1*sz);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(1,'#000');g.fillStyle=e;g.fillRect(0,0,sz,sz)}
  return p};
 const lit=make(C.lift||2.1,g=>{g.globalCompositeOperation='soft-light';const y=C.cy*sz,r=g.createLinearGradient(0,y-sz*.16,0,y+sz*.14);r.addColorStop(0,'rgba(250,240,200,.95)');r.addColorStop(.5,'rgba(150,190,170,.3)');r.addColorStop(1,'rgba(10,50,60,.6)');g.fillStyle=r;g.fillRect(0,0,sz,sz);if(C.warm){const q=g.createRadialGradient(sz*.47,sz*.52,0,sz*.47,sz*.52,sz*.5);const w=C.warm[2]||1;q.addColorStop(0,`rgba(255,190,96,${.62*w})`);q.addColorStop(.75,`rgba(255,176,84,${.42*w})`);q.addColorStop(1,'rgba(255,170,70,0)');g.globalCompositeOperation='overlay';g.fillStyle=q;g.fillRect(0,sz*C.warm[0],sz,sz*C.warm[1])}},1);
 const dark=make(C.dk||1.5,g=>{g.globalCompositeOperation='soft-light';const y=C.cy*sz,r=g.createLinearGradient(0,y-sz*.16,0,y+sz*.14);r.addColorStop(0,'rgba(190,225,230,.7)');r.addColorStop(1,'rgba(4,20,40,.4)');g.fillStyle=r;g.fillRect(0,0,sz,sz);if(C.cool){g.globalCompositeOperation='multiply';g.fillStyle='rgb(112,178,196)';g.fillRect(0,0,sz,sz)}});
 // the water of its own painting, loose brushwork at the edge, for the dark
 const halo=lift(img,sz,1),h=halo.getContext('2d'),m=mk(sz,sz),q=m.getContext('2d'),R=rng(id.length*91+7);
 for(let i=0;i<260;i++){const a=R()*6.283,r=Math.sqrt(R()),x=sz*(.5+Math.cos(a)*r*.40),y=sz*(C.cy+Math.sin(a)*r*.17),f=1-r*.75;q.strokeStyle=`rgba(0,0,0,${.13*f})`;q.lineWidth=sz*(.03+R()*.05);q.lineCap='round';q.beginPath();q.moveTo(x-sz*.07,y+R()*sz*.02);q.lineTo(x+sz*.07,y);q.stroke()}
 h.globalCompositeOperation='destination-in';h.drawImage(m,0,0);
 return{lit,dark,halo,sz}}
function gloom(){ // what you have not found: one shape for all of them, so it tells you nothing but where
 const w=Math.round(L.u*(phone?.26:.285)*D),h=Math.round(w*.42),c=mk(w,h),g=c.getContext('2d'),o=w*3,s=w/1000;
 g.shadowColor='#01080f';g.shadowOffsetX=o;g.translate(-o,0);
 for(const [bl,n] of [[26,1],[9,2]]){g.shadowBlur=bl*D*(phone?.55:1);for(let i=0;i<n;i++){g.beginPath();
 g.moveTo(90*s,236*s);g.bezierCurveTo(96*s,190*s,190*s,176*s,300*s,176*s);g.lineTo(520*s,172*s);g.lineTo(532*s,112*s);g.quadraticCurveTo(540*s,98*s,560*s,98*s);g.lineTo(588*s,98*s);g.lineTo(590*s,60*s);g.lineTo(599*s,60*s);g.lineTo(601*s,98*s);g.lineTo(630*s,100*s);g.quadraticCurveTo(646*s,102*s,650*s,120*s);g.lineTo(662*s,176*s);g.bezierCurveTo(780*s,184*s,850*s,205*s,896*s,232*s);g.lineTo(930*s,200*s);g.lineTo(936*s,300*s);g.lineTo(896*s,262*s);g.bezierCurveTo(820*s,300*s,700*s,318*s,520*s,320*s);g.bezierCurveTo(330*s,322*s,110*s,318*s,90*s,236*s);g.fill()}}
 return c}

/* the sea itself, laid on in strokes */
const STOPS=()=>{const b=L.band,f=L.floor,p=b[2]-b[1];return[
 [L.wl-2,[186,205,168]],[L.wl+p*.28,[128,176,152]],[b[1],[74,141,134]],[f-p*.16,[50,116,119]],[f+p*.2,[27,80,96]],[b[2]+p*.1,[21,66,87]],[b[3],[14,46,70]],[b[4],[8,29,49]],[b[4]+p*.8,[4,15,27]],[H+40,[2,8,15]]]};
function ramp(st,y){let i=0;while(i<st.length-2&&y>st[i+1][0])i++;const [y0,a]=st[i],[y1,b]=st[i+1],t=clamp((y-y0)/(y1-y0),0,1);return[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]}
let SHAFT=[],SEA=null,RACKT=null,DIAL=null;
function shafts(){const k=phone?.5:1;SHAFT=[[.05,.10,26,.5],[.125,.16,40,.85],[.2,.24,58,1],[.275,.33,34,.8],[.345,.42,64,.72],[.46,.52,40,.5],[.57,.6,54,.36],[.7,.66,40,.2]].map(([x,a,w,s])=>({x:x*W,a,w:w*k*(W/1728>.8?1:1.2),s}))}
function shine(x,y){let v=0;const d=y-L.wl;for(const s of SHAFT){const e=(x-s.x-d*s.a)/(s.w*(1+d/520));if(e>-3&&e<3)v+=Math.exp(-e*e*1.6)*s.s}return v}
async function paintSea(){
 const [sky,under,bed]=await Promise.all(['strike_group_bonsai','snorkel_stalker','scuba_saboteur'].map(load));
 shafts();const c=mk(W*D,H*D),g=c.getContext('2d');g.scale(D,D);const st=STOPS(),R=rng(11);
 // sky: a dawn after a fight, turned round so that the sun stands behind your ship
 const sw=Math.max(W*1.0,L.wl/.185),sy=L.wl-sw*.2,sx=phone?-(sw-W)*.62:0;
 g.fillStyle='#8fa3a4';g.fillRect(0,0,W,H);
 if(sky){const s=lift(sky,Math.min(1254,sw*D),.75,0,0,1,.3);g.save();g.translate(W,0);g.scale(-1,1);g.drawImage(s,sx,sy,sw,sw*.3);g.restore()}
 const sun=[phone?W*.36:W*.225,L.wl-(phone?16:26)];let r=g.createRadialGradient(...sun,0,...sun,W*(phone?.6:.33));r.addColorStop(0,'rgba(255,240,180,.85)');r.addColorStop(.12,'rgba(255,226,150,.5)');r.addColorStop(1,'rgba(255,220,150,0)');g.globalCompositeOperation='soft-light';g.fillStyle=r;g.fillRect(0,0,W,L.wl);g.fillRect(0,0,W,L.wl);g.globalCompositeOperation='source-over';
 // water ground
 let G=g.createLinearGradient(0,L.wl,0,H);for(const [y,k] of st)G.addColorStop(clamp((y-L.wl)/(H-L.wl),0,1),`rgb(${k.map(Math.round)})`);g.fillStyle=G;g.fillRect(0,L.wl,W,H);
 g.lineCap='round';const area=W*(H-L.wl)/1e6,k=phone?.62:1;
 const lay=(n,w0,w1,l0,l1,al,jt)=>{for(let i=0;i<n*area/(k*k);i++){
  const x=R()*W*1.06-W*.03,y=L.wl+4+R()*(H-L.wl),wob=Math.sin(x*.011+Math.sin(y*.013)*2)*16*k,q=ramp(st,y+wob+(R()-.5)*26*k);
  const reach=1-ss(L.floor-24*k,L.floor+(L.band[2]-L.band[1])*1.5,y+wob),v=shine(x,y)*mix(.04,1,reach),far=ss(.45,1.05,x/W)*ss(L.wl,L.wl+140*k,y)*.42;
  const j=1+(R()-.5)*jt,li=clamp(v*.42,0,.6)*(.75+R()*.35);
  const kx=[mix(q[0]*(1-far)*j,226,li),mix(q[1]*(1-far*.92)*j,240,li*.95),mix(q[2]*(1-far*.8)*j,196,li*.9)];
  const near=ss(L.wl+70*k,L.wl,y),ang=Math.sin(x*.006+y*.017)*.32+(R()-.5)*.5*(1-near),len=(l0+R()*(l1-l0))*k;
  g.globalAlpha=al*(.6+R()*.5);g.strokeStyle=`rgb(${kx.map(z=>clamp(z,0,255)|0)})`;g.lineWidth=(w0+R()*(w1-w0))*k;
  const dx=Math.cos(ang)*len/2,dy=Math.sin(ang)*len/2,y0=Math.max(L.wl+2,y-dy);g.beginPath();g.moveTo(x-dx,y0);g.quadraticCurveTo(x+(R()-.5)*len*.12,y+(R()-.5)*len*.14,x+dx,Math.max(L.wl+2,y+dy));g.stroke()}};
 g.save();g.beginPath();g.rect(0,L.wl,W,H);g.clip();
 lay(3400,18,42,60,150,.36,.14);lay(7600,6,15,34,100,.4,.22);lay(9000,1.6,5.5,16,64,.55,.34);
 // the shafts, long thin strokes laid down along the light
 const deep=L.band[2]-L.band[1];for(const s of SHAFT)for(let i=0;i<150*s.s;i++){const e=(R()+R()+R()-1.5)/1.5,y0=L.wl+4+R()*R()*(L.floor-L.wl)*1.05,l=(50+R()*170)*k,d=y0-L.wl,o=e*s.w*(1.25+d/520),fall=1-ss(L.floor-deep*.5,L.floor+deep*.9,y0+l*.6);g.globalAlpha=clamp(.17*s.s*(1-Math.abs(e)*.8)*fall,0,1);g.strokeStyle=R()<.7?'#eef6cf':'#bfe6cb';g.lineWidth=(2+R()*13)*k;g.lineCap='butt';g.beginPath();g.moveTo(s.x+d*s.a+o,y0);g.lineTo(s.x+(d+l)*s.a+o*1.12,y0+l);g.stroke()}
 g.lineCap='round';g.globalAlpha=1;
 // the underside of the waves and the floor of the sea are cut from the paintings
 const strip=(img,y0,h0,Y,HH,n,mode,al,a,b)=>{if(!img)return;const s=lift(img,1254,n,0,y0,1,h0),q=s.getContext('2d'),m=q.createLinearGradient(0,0,0,s.height);a.forEach(([p,v])=>m.addColorStop(p,`rgba(0,0,0,${v})`));q.globalCompositeOperation='destination-in';q.fillStyle=m;q.fillRect(0,0,s.width,s.height);
  const w=Math.round(b*HH/h0);g.globalAlpha=al;g.globalCompositeOperation=mode;let x=-Math.round(w*.12),f=0;while(x<W){g.save();g.translate(x+(f?w:0),Y);g.scale(f?-1:1,1);g.drawImage(s,0,0,w,HH);g.restore();x+=w;f^=1}g.globalAlpha=1;g.globalCompositeOperation='source-over'};
 strip(under,0,.2,L.wl+1,(phone?52:104),2,'soft-light',1,[[0,.95],[.5,.8],[1,0]],1.7);
 strip(under,0,.2,L.wl+1,(phone?40:80),1.6,'screen',.5,[[0,.9],[.4,.7],[1,0]],1.7);
 const fy=L.band[4]+(phone?-6:6);strip(bed,.68,.32,fy,H-fy,.8,'source-over',.92,[[0,0],[.22,.55],[.5,1],[1,1]],.62);
 g.restore();
 G=g.createLinearGradient(0,L.band[4]+20,0,H);G.addColorStop(0,'rgba(2,9,17,0)');G.addColorStop(.45,'rgba(2,8,15,.62)');G.addColorStop(1,'rgba(1,5,10,.9)');g.fillStyle=G;g.fillRect(0,L.band[4],W,H);
 SEA=c}

function dialArt(img,cx,cy,rx,ry,rot,px,n){const c=mk(px*D,px*D),g=c.getContext('2d'),r=px*D/2;if(!img)return c;const s=img.width/1000,p=lift(img,img.width,n);g.beginPath();g.arc(r,r,r,0,7);g.clip();g.translate(r,r);g.rotate(rot*.2);g.scale(r/(rx*s),r/(ry*s));g.rotate(rot);g.translate(-cx*s,-cy*s);g.drawImage(p,0,0);return c}
async function bakeAll(){
 const need=[...new Set([...S.boats.map(b=>b.c),...S.hand.filter(h=>!CARDS[h].act)])];
 await Promise.all(need.map(async id=>{const i=await load(CARDS[id].f);if(i)SPR[id]=sprite(id,i)}));
 SPR.gloom=gloom();SPR.foam=foamStrip();
 const t=await load('spare_torpedo');if(t){const sz=Math.round(clamp(L.u*.2*D,220,700)),p=lift(t,sz,2),g=p.getContext('2d');g.globalCompositeOperation='destination-in';g.drawImage(softmask(sz,'200 462 290 466 274 440 278 365 305 365 330 416 380 412 378 370 415 370 426 418 500 450 600 480 700 510 780 545 850 590 900 650 915 700 905 770 870 820 800 855 730 855 660 825 600 770 500 690 420 630 350 580 305 540 290 507 222 510 222 490'.split(' ').map(Number),5),0,0);SPR.torp=p}
 [DIAL,RACKT]=await Promise.all([load('whisper_below'),load('brace_for_impact')]);
}

/* ── the hand, the dials ─────────────────────────────────────────────────── */
const thumbs={};
async function thumb(id,px){const k=id+px;if(thumbs[k])return thumbs[k];const i=await load(CARDS[id].f);return thumbs[k]=i?lift(i,px,1.25):mk(px,px)}
let CEL=[];
const can=id=>CARDS[id].t<=S.t&&CARDS[id].s<=S.s;
const costHTML=(c,s)=>(c.t?tk('tor',c.t,{s}):'')+(c.s?tk('son',c.s,{s:s*1.06}):'');
const bodyHTML=(c,s)=>c.act?'':tk('atk',c.a,{s})+tk('hul',c.h,{s});
function buildHand(){
 const h=$('#hand');h.innerHTML='';h.style.setProperty('--cw',L.cw+'px');const s=phone?28:36;
 CEL=S.hand.map((id,i)=>{const e=document.createElement('div');e.className='card'+(can(id)&&!S.foeTurn?'':' no');const cv=mk(10,10);e.append(cv);thumb(id,Math.round(L.cw*D*1.2)).then(t=>{cv.width=t.width;cv.height=t.height;cv.getContext('2d').drawImage(t,0,0)});
  e.insertAdjacentHTML('beforeend',`<div class="c">${costHTML(CARDS[id],s)}</div><div class="p">${bodyHTML(CARDS[id],s)}</div>`);h.append(e);return{e,id,x:null,y:0,r:0,k:1,vx:0,vy:0}})}
function restCard(i,n){const m=(n-1)/2,o=i-m,gap=phone?Math.min(70,(W-L.cw-28)/(n-1||1)):L.cw+20;return{x:(phone?W/2:W*.5)+o*gap-L.cw/2,y:-(H-L.hy)+Math.abs(o)*Math.abs(o)*(phone?2.6:2),r:o*(phone?2.6:1.5)}}
function meters(ps=0,pt=0){
 const m=$('#mine'),z=phone?62:112,rw=phone?84:150,n=S.t;
 m.style.cssText=phone?`left:10px;bottom:12px;gap:8px`:`left:26px;bottom:20px;gap:18px`;
 if(!m.firstChild||m.dataset.k!=W+'x'+H){m.dataset.k=W+'x'+H;m.innerHTML=`<div class="dial" data-tip="Sonar finds a boat, or takes one of yours a depth down. Two come each turn."><b></b></div><div id="rack" data-tip="Torpedoes launch boats. Two come each turn, and one more for each depth the light has sunk."><b></b></div>`;const d=dialArt(DIAL,787,522,104,124,0,z,.5);d.style.cssText=`width:${z}px;height:${z}px;box-shadow:0 0 0 ${phone?3:5}px #6d5327,0 0 0 ${phone?4:7}px #241a0a,0 10px 20px rgba(1,5,9,.7)`;m.querySelector('.dial').prepend(d);const r=mk(rw*D,z*D);r.style.cssText=`width:${rw}px;height:${z}px`;m.querySelector('#rack').prepend(r)}
 const b=m.querySelector('.dial b');b.style.fontSize=(phone?36:62)+'px';b.textContent=S.s-ps;b.style.color=ps?'#ffd9a0':'';
 const rc=$('#rack canvas'),g=rc.getContext('2d');g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,rw,z);const tw=phone?52:92,th=tw*.27,per=5,st=(z-th-(phone?2:4))/(per-1);
 for(let i=0;i<Math.min(per*2,Math.max(n,0));i++){const col=i/per|0,row=i%per,x=1+(row%2)*(phone?5:9)+col*(phone?14:24),y=z-th-1-row*st;g.save();g.translate(x,y);g.scale(tw/86,tw/86*.7);g.globalAlpha=i>=n-pt?.22:1;g.lineJoin='round';
  const G=g.createLinearGradient(0,4,0,36);G.addColorStop(0,'#f0d493');G.addColorStop(.3,'#cda253');G.addColorStop(1,'#6b4a1c');g.strokeStyle='#241704';g.lineWidth=2.6;
  g.fillStyle='#86612a';g.beginPath();[[22,8],[13,1],[5,1],[11,14],[11,26],[5,39],[13,39],[22,32]].forEach(([a,b],q)=>g[q?'lineTo':'moveTo'](a,b));g.closePath();g.fill();g.stroke();
  g.fillStyle=G;g.beginPath();g.moveTo(20,5);g.lineTo(60,5);g.bezierCurveTo(74,5,82,13,82,20);g.bezierCurveTo(82,27,74,35,60,35);g.lineTo(20,35);g.closePath();g.fill();g.stroke();
  g.fillStyle='#8f3423';g.beginPath();g.moveTo(64,6);g.bezierCurveTo(76,7,81,14,81,20);g.bezierCurveTo(81,26,76,33,64,34);g.closePath();g.fill();g.strokeStyle='rgba(255,246,214,.7)';g.lineWidth=2.4;g.beginPath();g.moveTo(25,11);g.lineTo(60,11);g.stroke();g.restore()}
 const tb=$('#rack b');tb.style.cssText=`font-size:${phone?36:62}px;right:${phone?0:-14}px;top:50%;transform:translateY(-50%)`;tb.textContent=n-pt;tb.style.color=pt?'#ffd9a0':'';
}
function torp(g,x,y,len,ang,flip=1,al=1){const s=SPR.torp;if(!s)return;const k=len/(s.width*.76);g.save();g.globalAlpha*=al;g.translate(x,y);g.rotate(ang);g.scale(k,k*flip);g.rotate(-.44);g.translate(-s.width*.57,-s.height*.612);g.drawImage(s,0,0);g.restore()}
function gauges(){
 const a=$('#act'),z=phone?84:138,u=phone?52:78;a.style.cssText=phone?'right:10px;bottom:10px;gap:8px':'right:30px;bottom:20px;gap:14px';
 if(a.dataset.k!=W+'x'+H){a.dataset.k=W+'x'+H;a.innerHTML='<button class="gauge" id="undo" aria-label="Undo"></button><button class="gauge" id="end" aria-label="End turn"></button>';
 for(const [id,px] of [['undo',u],['end',z]]){const c=dialArt(RACKT,385,446,248,378,-.24,px,.9),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);const r=px*D/2,q=g.createRadialGradient(r,r,0,r,r,r*.76);q.addColorStop(0,'rgba(214,200,158,.97)');q.addColorStop(id=='undo'?.92:.8,`rgba(206,190,146,${id=='undo'?.96:.72})`);q.addColorStop(1,'rgba(206,190,146,0)');g.fillStyle=q;g.beginPath();g.arc(r,r,r,0,7);g.fill();
  g.strokeStyle='rgba(38,26,10,.9)';g.lineWidth=r*.03;g.beginPath();g.arc(r,r,r*.985,0,7);g.stroke();c.style.cssText=`width:${px}px;height:${px}px`;$('#'+id).append(c);$('#'+id).insertAdjacentHTML('beforeend','<span></span>')}
 $('#undo').onclick=()=>doUndo();$('#end').onclick=()=>endTurn()}
 $('#undo span').innerHTML=`<svg width="${u*.5}" viewBox="0 0 40 36"><path d="M12 14H25a9.500 9.500 0 0 1 0 19H10" fill="none" stroke="#241c10" stroke-width="6"/><path d="M16 2V26L1 14Z" fill="#241c10"/></svg>`;
 $('#undo').classList.toggle('off',!undo.length);
 const e=$('#end span');e.style.fontSize=(phone?20:33)+'px';e.innerHTML=S.incoming?'BRACE':'END<br>TURN'}

function others(){
 const s=phone?24:32,f=$('#foe');f.style.cssText=phone?`left:50%;transform:translateX(-50%);top:35px;gap:7px;opacity:${S.incoming?0:1};--s:${s}px`:`right:34px;top:46px;--s:${s}px`;
 f.innerHTML=`<span class="g">${tk('tor',S.ft,{s})}</span><span class="g">${tk('son',S.fs,{s:s*1.06})}</span><span class="g" style="position:relative">${[0,1].map(i=>`<svg style="height:${s*1.1}px;margin-left:${i?-s*.62:0}px" viewBox="0 0 30 34"><rect x="2" y="2" width="26" height="30" rx="2" fill="#24434d" stroke="#d9cfb4" stroke-width="2.600"/><path d="M7 20q4 -4 8 0t8 0M7 13q4 -4 8 0t8 0" fill="none" stroke="#d9cfb4" stroke-width="1.600" opacity=".7"/></svg>`).join('')}<b class="d" style="font-size:${s*.86}px;color:#f1ead3;text-shadow:0 1px 4px #0a1a20;margin-left:4px">${S.fh}</b></span>`;
 const p=$('#steps');p.style.opacity=S.incoming?1:0;p.style.cssText+=phone?';left:50%;transform:translateX(-50%) scale(.8);top:34px':`;right:38px;top:96px`;p.innerHTML=ICON.card+ICON.dive+ICON.fire;p.lastChild.classList.add('now');
 const u=$('#sun'),z=phone?32:42;u.style.cssText=`left:${L.lead-z/2+0}px;top:${L.floor-z/2}px;width:${z}px;height:${z}px`;u.innerHTML=`<svg viewBox="0 0 42 42"><g>${[...Array(12)].map((_,i)=>`<path d="M21 -2L24 5H18Z" fill="#e9c66c" transform="rotate(${i*30} 21 21)"/>`).join('')}<circle cx="21" cy="21" r="14" fill="url(#gsun)" stroke="#5d4312" stroke-width="1.600"/></g></svg><b style="font-size:${z*.5}px">${S.sink}</b>`;
 $('#turn').textContent='TURN '+S.turn}

/* ── tokens that ride on the boats ───────────────────────────────────────── */
const TK={};
function tokens(){
 const s=phone?31:46,want={};
 const put=(id,html)=>{want[id]=1;let e=TK[id];if(!e){e=TK[id]=document.createElement('div');e.className='bt';$('#toks').append(e)}if(e._h!=html){e._h=html;e.innerHTML=html}e.style.setProperty('--s',(id=='triton'&&boat('triton').rev?s*1.45:s)+'px')};
 for(const b of S.boats){const c=card(b),pv=P.on&&P.on[b.id],z=c.flag?(phone?42:72):s;
  const hv=pv&&pv.h!=null?tk('hul',b.h,{s:z*.74,max:c.h,c:'gone'})+arr()+tk('hul',pv.h,{s:z*(c.flag?1.1:1.25),max:c.h,c:'hurt'}):tk('hul',b.h,{s:z,max:c.h});
  if(!b.me&&!seen(b)&&!b.rev){const look=tk('son',price(b),{s:s*(phone?1.15:1.2)});put(b.id,c.flag?hv+(pv?'':look):pv?tk('hul','?',{s:s*1.2}):look);continue}
  const e=(pv&&pv.seen||(b.me&&b.g))?eye(1):'';
  put(b.id,b.me?(inWay(b)&&!pv?GUARD(s*1.12):'')+hv+tk('atk',c.a)+e:tk('atk',c.a,{l:1})+hv+(b.b>S.light&&!pv?eye(1):''))}
 for(const [k,h] of Object.entries(P.free||{}))put(k,h.html);
 for(const id in TK)if(!want[id]){TK[id].remove();delete TK[id]}
}

/* ── where things are, every frame ───────────────────────────────────────── */
const V={}; // id → {x,y,vx,vy,rot}
const P={on:null,free:null,line:null}; // the preview now on the board
function home(b){const p=POS[b.id]||[b.x0||.3,b.x0||.3];return{x:(b.x!=null?b.x:p[phone?1:0])*W,y:L.band[b.b]+(card(b).wl&&b.b==0?0:0)}}
let last=0,T=0,ripple=[],foam=[],motes=[],torps=[],ping=null,drag=null,shake={};
function spring(v,tx,ty,dt,k=90,c=13){v.vx+=((tx-v.x)*k-v.vx*c)*dt;v.vy+=((ty-v.y)*k-v.vy*c)*dt;v.x+=v.vx*dt;v.y+=v.vy*dt}
function scaleOf(b){const c=card(b);return L.u*c.k*(phone&&c.pk||1)}
function lightAt(y){return 1-ss(L.floor-30,L.floor+(L.band[2]-L.band[1])*.8,y)}
const g=$('#sea').getContext('2d');
function bow(b){const c=card(b),v=V[b.id],s=scaleOf(b),dir=b.me?1:-1;return{x:v.x+dir*(c.left?(.5-c.bow):(c.bow-.5))*s,y:v.y}}
function drawBoat(b,al=1){
 const c=card(b),v=V[b.id],sp=SPR[b.c];if(!sp)return;const s=scaleOf(b),lt=lightAt(v.y),dir=(b.me?1:-1)*(c.left?-1:1);
 g.save();g.translate(v.x+(shake[b.id]?Math.sin(T*60)*shake[b.id]*7:0),v.y+(v.bob||0));g.rotate(v.rot||0);g.scale(dir,1);if(c.turn)g.rotate(c.turn);if(b.sink){g.globalAlpha=al*clamp(1-b.sink*.8,0,1)}else g.globalAlpha=al;
 const atop=c.wl&&v.y<L.wl+40,cy=mix(c.cy,c.wl||c.cy,atop?1-ss(L.band[0]+4,L.wl+40,v.y):0),x=-s/2,y=-s*cy;
 const A=g.globalAlpha;if(lt<1){if(!c.bare){g.globalAlpha=A*(1-lt)*.85;g.drawImage(sp.halo,x,y,s,s)}g.globalAlpha=A;g.drawImage(sp.dark,x,y,s,s)}
 if(lt>0){g.globalAlpha=A*(lt>.98?1:lt);g.drawImage(sp.lit,x,y,s,s)}
 const lp=LAMP[b.c];if(lp&&(!b.me||b.r)&&!b.sink&&!(P.on&&P.on[b.id]&&P.on[b.id].h===0)){const f=.8+.2*Math.sin(T*2.1+v.x),X=x+lp[0]*s,Y=y+lp[1]*s,R=s*(b.c=='diesel'?.5:b.c=='diver'?.34:.13);const q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,`rgba(255,196,96,${.5*f*mix(1,.55,lt)})`);q.addColorStop(.35,`rgba(240,160,70,${.16*f})`);q.addColorStop(1,'rgba(240,150,60,0)');g.globalCompositeOperation='screen';g.fillStyle=q;g.fillRect(X-R,Y-R,2*R,2*R);g.globalCompositeOperation='source-over'}
 g.restore()}
function drawGloom(b,al=1,k=1){const v=V[b.id],c=SPR.gloom,own=card(b).flag;if(!c)return;const w=c.width/D*k*(own?1.45:1),h=c.height/D*k,d=b.b-S.light;g.save();g.globalAlpha=al*[1,.93,.9,.95][clamp(d,0,3)];g.translate(v.x,v.y+(v.bob||0));g.save();g.scale(1,.34);const q=g.createRadialGradient(0,0,w*.2,0,0,w*.78);q.addColorStop(0,'rgba(92,156,164,.2)');q.addColorStop(1,'rgba(92,156,164,0)');g.globalCompositeOperation='screen';g.fillStyle=q;g.fillRect(-w,-w,2*w,2*w);g.restore();if(!own)g.drawImage(c,-w/2,-h*.56,w,h);g.restore();if(own)shade(b,1)}
function foamStrip(){const w=W+240,h=phone?20:34,c=mk(w*D,h*D),q=c.getContext('2d'),R=rng(21),m=h*.42;q.scale(D,D);q.lineCap='round';
 q.fillStyle='rgba(28,74,74,.5)';q.beginPath();q.moveTo(0,m);for(let x=0;x<=w;x+=14)q.lineTo(x,m+2+R()*h*.16);q.lineTo(w,m-1);q.lineTo(0,m-1);q.fill();
 for(let i=0;i<w*.95;i++){const x=R()*w,n=Math.sin(x*.019)*.5+Math.sin(x*.0073+2)*.5,b=.35+.65*clamp(n+.6,0,1),dy=(R()+R()+R()-1.5)*h*.17*b,l=(5+R()*24)*(phone?.6:1);q.globalAlpha=(.25+R()*.7)*b;q.strokeStyle=R()<.62?'#f3f3df':R()<.5?'#bfdccb':'#7fb3a6';q.lineWidth=(.8+R()*R()*4.4)*(phone?.6:1)*b+.3;q.beginPath();q.moveTo(x,m+dy);q.quadraticCurveTo(x+l/2,m+dy-1-R()*2.4,x+l,m+dy+(R()-.5)*2);q.stroke()}
 return{c,h,m}}
function wave(){ // where the glass cuts the sea
 const f=SPR.foam;if(!f)return;const st=4;for(let x=-120;x<W+20;x+=st){const X=x+120-0;const y=Math.sin(x*.018+T*.95)*2.6+Math.sin(x*.047-T*1.5)*1.3;g.drawImage(f.c,X*D,0,st*D,f.c.height,x,L.wl-f.m+y*(phone?.6:1),st,f.h)}}
function sounding(){ // a lead line down the middle, marked the old way: leather, calico, bunting
 const x=L.lead,b=L.band,k=phone?.7:1,y0=L.wl-(phone?6:18);g.save();g.strokeStyle='rgba(20,24,20,.55)';g.lineWidth=3*k;g.beginPath();g.moveTo(x+1.5,y0);g.lineTo(x+1.5,b[4]+34*k);g.stroke();
 const G=g.createLinearGradient(0,L.wl,0,b[4]);G.addColorStop(0,'#e8dcb8');G.addColorStop(.45,'#b7ad8c');G.addColorStop(1,'#6f7468');g.strokeStyle=G;g.lineWidth=2*k;g.beginPath();g.moveTo(x,y0);g.lineTo(x,b[4]+34*k);g.stroke();
 const tag=(y,col,f)=>{g.save();g.translate(x,y+Math.sin(T+y)*.6);g.scale(k,k);g.rotate(Math.sin(T*.8+y)*.05);g.fillStyle=col;g.strokeStyle='rgba(8,18,22,.6)';g.lineWidth=1.2;f();g.restore()};
 const strip=(dy,w,h)=>{g.beginPath();g.moveTo(0,dy);g.lineTo(w,dy+2);g.lineTo(w-4,dy+h/2+1);g.lineTo(w,dy+h);g.lineTo(0,dy+h-1);g.closePath();g.fill();g.stroke()};
 tag(b[1],'#d8cba4',()=>{strip(-6,24,11)});tag(b[2],'#d6d8cc',()=>{strip(-13,24,10);strip(1,24,10)});tag(b[3],'#8f3a2a',()=>{strip(-20,24,10);strip(-6,24,10);strip(8,24,10)});tag(b[4],'#4a6c86',()=>{strip(-26,24,9);strip(-13,24,9);strip(0,24,9);strip(13,24,9)});
 g.fillStyle='#59605c';g.beginPath();g.ellipse(x,b[4]+44*k,5*k,13*k,0,0,7);g.fill();g.restore()}
function curve(a,b,c,t){const u=1-t;return{x:u*u*a.x+2*u*t*c.x+t*t*b.x,y:u*u*a.y+2*u*t*c.y+t*t*b.y,an:Math.atan2(u*(c.y-a.y)+t*(b.y-c.y),u*(c.x-a.x)+t*(b.x-c.x))}}
function wake(a,b,c,t1){ // foam behind a running torpedo: long pulled strokes, then spray
 const z=phone?.55:1,R=rng(4),n=phone?26:44;g.save();g.lineCap='round';
 const at=(f,o)=>{const p=curve(a,b,c,t1*f),old=1-f,sp=(3+old*old*34)*z;return[p.x-Math.sin(p.an)*o*sp,p.y+Math.cos(p.an)*o*sp-old*old*22*z+Math.sin(f*31+T*3+o*3)*old*2.4*z]};
 for(let i=0;i<n*3;i++){const f0=R(),len=.03+R()*.12,o=(R()+R()-1)*1.15,f1=Math.min(1,f0+len),old=1-f0,m=(f0+f1)/2,A=at(f0,o),M=at(m,o*.96),B=at(f1,o*.9);g.globalAlpha=clamp((1-old*.8)*(.16+R()*.42)*(1-Math.abs(o)*.55),0,1);g.strokeStyle=R()<.6?'#f4f7e6':'#a9d3c6';g.lineWidth=(1+R()*R()*(9+old*12))*z;g.beginPath();g.moveTo(...A);g.quadraticCurveTo(...M,...B);g.stroke()}
 for(let i=0;i<n*9;i++){const f=Math.sqrt(R()),old=1-f,o=(R()+R()+R()-1.5)*1.7,[x,y]=at(f,o),s=(.5+R()*R()*2.6)*z;g.globalAlpha=(1-old*.7)*(.25+R()*.7);g.fillStyle='#fbfdf0';g.beginPath();g.arc(x,y-R()*old*20*z,s,0,7);g.fill()}
 g.restore()}
function track(a,b,c,ok=1){ // the course before you let go: a string of bubbles
 const len=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(4,len/(phone?9:15)|0);g.save();for(let i=0;i<n;i++){const t=(i+((T*1.4)%1))/n,p=curve(a,b,c,t),r=(phone?1.6:3.1)+(phone?.6:1.2)*Math.sin(i*2.4);g.globalAlpha=.55+.45*t;g.fillStyle='rgba(12,34,40,.5)';g.beginPath();g.arc(p.x+1,p.y+2,r+1,0,7);g.fill();g.fillStyle=ok?'#f4f1dc':'#d08a72';g.beginPath();g.arc(p.x,p.y,r,0,7);g.fill()}g.restore()}

function frame(now){
 const t=now/1000,dt=Math.min(.05,t-last||.016);last=t;T=t;if(!SEA||!READY){requestAnimationFrame(frame);return}
 g.setTransform(D,0,0,D,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(SEA,0,0,W,H);
 // moving light
 g.save();g.beginPath();g.rect(0,L.wl,W,H);g.clip();g.globalCompositeOperation='screen';SHAFT.forEach((s,i)=>{const a=(.5+.5*Math.sin(T*.45+i*1.9))*.15*s.s,y1=L.floor+30,d=y1-L.wl,w=s.w*1.1,G=g.createLinearGradient(0,L.wl,0,y1);G.addColorStop(0,`rgba(240,246,206,${a})`);G.addColorStop(1,'rgba(200,236,206,0)');g.fillStyle=G;g.beginPath();g.moveTo(s.x-w*.5,L.wl);g.lineTo(s.x+w*.5,L.wl);g.lineTo(s.x+w+d*s.a,y1);g.lineTo(s.x-w+d*s.a,y1);g.fill()});g.restore();
 sounding();
 if(drag&&drag.band!=null){const y=Math.max(L.band[drag.band],L.wl+30),h=(L.band[2]-L.band[1])*.62,w=L.mid*.72;g.save();g.beginPath();g.rect(0,L.wl+3,W,H);g.clip();g.translate(L.mid*.42,y);g.scale(1,h/w);const G=g.createRadialGradient(0,0,0,0,0,w);G.addColorStop(0,'rgba(226,246,214,.3)');G.addColorStop(.5,'rgba(206,238,214,.14)');G.addColorStop(1,'rgba(206,238,214,0)');g.globalCompositeOperation='screen';g.fillStyle=G;g.fillRect(-w,-w,2*w,2*w);g.restore()}
 for(const k in shake)if((shake[k]-=dt*1.6)<=0)delete shake[k];
 // boats
 for(const b of S.boats){const h=home(b),v=V[b.id]||(V[b.id]={x:h.x+(b.me?-60:60),y:h.y,vx:0,vy:0,rot:0});let tx=h.x,ty=h.y,k=60;
  if(drag&&drag.b==b){if(drag.aim){const a=Math.atan2(drag.y-h.y,drag.x-h.x);tx=h.x+Math.cos(a)*14;ty=h.y+Math.sin(a)*8;v.want=clamp(a*.3,-.14,.14)}else{tx=drag.x-drag.dx;ty=drag.y-drag.dy;k=260;v.want=0}}else v.want=P.on&&P.on[b.id]&&P.on[b.id].h===0?(b.me?-.1:.1):0;
  if(b.new){k=36}
  spring(v,tx,ty,dt,k,2*Math.sqrt(k)*.8);if(b.sink!=null){b.sink+=dt*.55;v.y+=b.sink*46*dt*3;v.want=(b.me?1:-1)*-.35}
  v.rot=mix(v.rot,(v.want||0)+clamp(v.vy*.0011,-.3,.3)*(b.me?1:-1),1-Math.exp(-dt*7));v.bob=Math.sin(T*.9+h.x)*(b.b?2.4:1.4)}
 S.boats=S.boats.filter(b=>!(b.sink>1.25));
 const order=[...S.boats].sort((a,b)=>(a.me||0)-(b.me||0)||(b.b-a.b));
 const foc=drag&&drag.aim&&drag.t?[drag.b.id,drag.t.id]:S.incoming?[S.incoming.by,S.incoming.at]:[],one=b=>{if(ping&&ping.id==b.id)return;if(b.me||seen(b)||b.rev)drawBoat(b);else drawGloom(b)};S.dim=ping?0:foc.length?(S.incoming?.3:.36):0;P.foc=foc;for(const b of order)if(!foc.includes(b.id))one(b);
 if(S.dim){S.dimv=mix(S.dimv||0,S.dim,1-Math.exp(-dt*5));}else S.dimv=mix(S.dimv||0,0,1-Math.exp(-dt*5));
 if(S.dimv>.01&&!ping){g.fillStyle=`rgba(3,14,24,${S.dimv})`;g.fillRect(0,L.wl+3,W,H)}
 for(const b of order)if(foc.includes(b.id))one(b);
 if(ping)drawPing(dt);
 wave();
 if(drag&&drag.ghost)drawBoat(drag.ghost,.96);
 // specks in the water
 if(!motes.length){const R=rng(8);for(let i=0;i<(phone?50:130);i++)motes.push({x:R()*W,y:L.wl+R()*(H-L.wl),s:.6+R()*1.5,p:R()*7,v:2+R()*6})}
 for(const m of motes){m.y+=m.v*dt*.6;m.x+=Math.sin(T*.3+m.p)*4*dt;if(m.y>H)m.y=L.wl+8;g.globalAlpha=.16+.16*Math.sin(T+m.p);g.fillStyle='#e3efdc';g.fillRect(m.x,m.y,m.s,m.s)}g.globalAlpha=1;
 // courses and torpedoes
 if(drag&&drag.aim){const b=drag.b,a=bow(b),e=drag.tp||(drag.tp={x:a.x,y:a.y,vx:0,vy:0});spring(e,drag.tx??drag.x,drag.ty??drag.y,dt,340,26);const c={x:mix(a.x,e.x,.5),y:a.y+(e.y-a.y)*.12},q=curve(a,e,c,1);track(a,{x:e.x-Math.cos(q.an)*(phone?30:62),y:e.y-Math.sin(q.an)*(phone?30:62)},c,drag.ok!==0);const tl=phone?74:148;torp(g,e.x-Math.cos(q.an)*tl*.42,e.y-Math.sin(q.an)*tl*.42,tl,q.an,.78);drag.mid=curve(a,e,c,.5)}
 for(const o of torps){if(!o.hold)o.t+=dt/o.dur;else o.t=mix(o.t,o.hold,1-Math.exp(-dt*2.6));const e=Math.min(o.t,1),p=curve(o.a,o.b,o.c,o.hold?e:e*e*(1.6-.6*e));wake(o.a,o.b,o.c,o.hold?e:e*e*(1.6-.6*e));torp(g,p.x,p.y,phone?90:176,p.an,Math.abs(p.an)>1.57?-.78:.78);o.p=p;if(o.t>=1&&!o.done){o.done=1;burst(o.b.x,o.b.y,o.pow||1);o.end&&o.end()}}
 torps=torps.filter(o=>!o.done);
 foam=foam.filter(f=>(f.l-=dt)>0);for(const f of foam){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.95;f.vy=f.vy*.95-22*dt;const q=f.l/f.m;g.globalAlpha=q*.85;g.fillStyle=f.c;g.beginPath();g.arc(f.x,f.y,f.s*(1.4-q*.6),0,7);g.fill()}g.globalAlpha=1;
 // tokens follow
 for(const id in TK){const e=TK[id];let x,y,ax=.5;if(P.free&&P.free[id]){const f=P.free[id];x=typeof f.x=='function'?f.x():f.x;y=typeof f.y=='function'?f.y():f.y;if(f.ax!=null)ax=f.ax}
  else{const b=boat(id),v=V[id];if(!b||!v)continue;const c=card(b),s=scaleOf(b);x=v.x;y=v.y+(v.bob||0);if(!b.me&&!seen(b)&&!b.rev){y-=0}else{const off=c.flag?0:(phone?s*.06:s*.1);x+=(b.me?1:-1)*(b.c=='triton'?s*.2:b.c=='post'?-s*.02:off);y+=b.c=='diesel'?s*(b.b==0?.385:.18):b.c=='triton'?s*.125:s*(b.c=='snork'||b.c=='phantom'?.085:c.flag?.12:.13);}
   e.style.opacity=b.sink?clamp(1-b.sink*2,0,1):(ping&&ping.id!=id&&!ping.over?(ping.fade||.4):P.foc&&P.foc.length&&!P.foc.includes(id)&&!(P.on&&P.on[id])&&!(S.incoming&&b.me)?.38:1)}
  e.style.transform=`translate(${x}px,${y}px) translate(${-ax*100}%,-50%)`}
 hand(dt);requestAnimationFrame(frame)}

function hand(dt){CEL.forEach((c,i)=>{const r=restCard(i,CEL.length);let tx=r.x,ty=r.y,tr=r.r,k=1;if(S.foeTurn)ty+=phone?26:44;if(ping)ty+=L.cw*(phone?.12:.62)*Math.min(1,(ping.k||0)*1.5);
 if(drag&&drag.card==c){tx=drag.x-L.cw/2;ty=drag.y-H-L.cw*.55;tr=clamp(c.vx*.012,-14,14);k=drag.over?.4:1.06}
 else if(hover&&hover.card==c&&!drag){ty-=phone?26:34;tr=0;k=1.12}
 if(c.x==null){c.x=tx;c.y=ty+120}
 const K=drag&&drag.card==c?420:170,C=2*Math.sqrt(K)*.82;c.vx+=((tx-c.x)*K-c.vx*C)*dt;c.vy+=((ty-c.y)*K-c.vy*C)*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.r=mix(c.r,tr,1-Math.exp(-dt*12));c.k=mix(c.k,k,1-Math.exp(-dt*14));
 c.e.style.transform=`translate(${c.x}px,${c.y}px) rotate(${c.r}deg) scale(${c.k})`;c.e.style.opacity=drag&&drag.card==c&&drag.over&&!CARDS[c.id].act?0:1;c.e.style.zIndex=drag&&drag.card==c?20:hover&&hover.card==c?10:i})}
function burst(x,y,p=1){const R=Math.random;for(let i=0;i<70*p;i++){const a=R()*6.283,v=(40+R()*260)*(phone?.55:1);foam.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7,s:(1.4+R()*6)*(phone?.6:1),l:.4+R()*.9,m:1.3,c:R()<.16?'#f2c26a':R()<.5?'#ffffff':'#cfe6dc'})}}

/* the ping: the game's own moment */
function drawPing(dt){
 const b=boat(ping.id),v=V[b.id];ping.t+=dt*(ping.rate||1);const o=ping.o,d=Math.hypot(v.x-o.x,v.y-o.y),s=scaleOf(b),t=ping.t;
 const near=d-s*.5,far=d+s*.62; // it runs to the hull, crawls over it, then is gone
 const A0=mix(near,far,.52),A1=mix(near,far,.72),r=t<.5?A0*Math.sin(t/.5*1.5708):t<3?mix(A0,A1,1-Math.pow(1-(t-.5)/2.5,1.8)):mix(A1,far*1.7,ss(3,4.6,t));ping.r=r;
 const dk=ping.k=.74*ss(0,.4,t)*(1-ss(3.3,4.7,t));ping.fade=1-dk*1.15;
 g.fillStyle=`rgba(2,12,22,${dk})`;g.fillRect(0,L.wl+3,W,H);g.fillStyle=`rgba(2,12,22,${dk*.45})`;g.fillRect(0,0,W,L.wl+3);
 const y1=v.y,big=ping.big;
 // still dark beyond the ring
 g.save();g.beginPath();g.rect(0,0,W,H);g.arc(o.x,o.y,Math.max(r,1),0,7,true);g.clip('evenodd');shade(b);g.restore();
 // the water the ring has just been through
 const G=g.createRadialGradient(o.x,o.y,Math.max(0,r-(phone?170:380)),o.x,o.y,r+2),q=1-ss(3.4,4.6,t);G.addColorStop(0,'rgba(90,170,160,0)');G.addColorStop(.72,`rgba(96,176,164,${.13*q})`);G.addColorStop(.97,`rgba(190,232,206,${.34*q})`);G.addColorStop(1,'rgba(220,245,220,0)');g.save();g.beginPath();g.rect(0,L.wl+3,W,H);g.clip();g.globalCompositeOperation='screen';g.fillStyle=G;g.fillRect(0,0,W,H);g.restore();
 g.save();g.beginPath();g.arc(o.x,o.y,Math.max(r,1),0,7);g.clip();drawBoat(b);g.globalCompositeOperation='screen';g.globalAlpha=.5*q;drawBoatRaw(b);g.restore();
 // the rings, as the paintings have them: dotted, broken, thinning as they go
 g.save();g.beginPath();g.rect(0,L.wl+3,W,H);g.clip();g.lineCap='round';const N=phone?7:11,z=phone?.6:1;
 for(let i=1;i<N;i++){const rr=r-i*(phone?26:54)-i*i*(phone?.8:2);if(rr<20)break;g.strokeStyle=`rgba(196,230,212,${q*.6*Math.pow(1-i/N,1.3)})`;g.lineWidth=mix(2.8,1,i/N)*z;g.setLineDash([.1,7+i*1.3]);g.lineDashOffset=-i*31;g.beginPath();g.arc(o.x,o.y,rr,-1.15,1.15);g.stroke()}
 g.setLineDash([]);const R=rng(31);for(let i=0;i<520;i++){const a=-1.15+R()*2.2,l=.015+R()*R()*(phone?.2:.11),dr=(1-Math.pow(R(),.45))*-46*z+(R()-.5)*3*z,al=(.12+R()*.6)*(1+dr/(60*z));g.strokeStyle=`rgba(${R()<.6?'250,252,232':'176,226,208'},${clamp(al*q,0,1)})`;g.lineWidth=(.6+R()*R()*(2.6-dr*.09/z))*z;g.beginPath();g.arc(o.x,o.y,Math.max(1,r+dr),a,a+l);g.stroke()}g.restore();
 b.rev=r>Math.hypot(v.x-s*.2-o.x,v.y+s*.1-o.y);if(b.rev!=ping.was){ping.was=b.rev;tokens()}
 if(t>4.7){b.f=1;b.rev=0;const e=ping.end;ping=null;S.dim=0;tokens();e&&e()}}
function drawBoatRaw(b){const c=card(b),v=V[b.id],sp=SPR[b.c],s=scaleOf(b);g.save();g.translate(v.x,v.y+(v.bob||0));g.rotate(v.rot||0);g.scale((b.me?1:-1)*(c.left?-1:1),1);g.drawImage(sp.dark,-s/2,-s*c.cy,s,s);g.restore()}
const inkCache={};
function shade(b,soft){const id=b.c,sp=SPR[id],z=sp.sz;if(!inkCache[id]){const c=mk(z,z),q=c.getContext('2d');if(soft){q.shadowColor='#01080f';q.shadowOffsetX=3*z;for(const n of [z*.045,z*.016]){q.shadowBlur=n;q.drawImage(sp.dark,-3*z,0)}}else{q.drawImage(sp.dark,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#010910';q.fillRect(0,0,z,z)}inkCache[id]=c}const c=card(b),v=V[b.id],s=scaleOf(b);g.save();g.translate(v.x,v.y+(v.bob||0));g.rotate(v.rot||0);g.scale(b.me?1:-1,1);g.globalAlpha=soft?.9:.97;g.drawImage(inkCache[id],-s/2,-s*c.cy,s,s);g.restore()}
function sonar(b,end){const m=boat('umbra'),o=phone?{x:V.umbra.x,y:V.umbra.y-8}:bow(m);ping={id:b.id,t:0,o,end,rate:end&&mode!=4?2.1:1}}

/* ── touching it ─────────────────────────────────────────────────────────── */
let hover=null,hoverT=0,NUM;
const snap=()=>JSON.stringify(S);
function refresh(all){buildHandIf(all);meters();gauges();others();tokens()}
function buildHandIf(all){if(all||CEL.length!=S.hand.length||CEL.some((c,i)=>c.id!=S.hand[i])){const old=CEL;buildHand();CEL.forEach(c=>{const o=old.find(q=>q.id==c.id);if(o){c.x=o.x;c.y=o.y;c.r=o.r}})}else CEL.forEach(c=>c.e.classList.toggle('no',!can(c.id)||!!S.foeTurn))}
function boatAt(x,y,f){let best=null,bd=1e9;for(const b of S.boats){if(b.sink!=null||(f&&!f(b)))continue;const v=V[b.id];if(!v)continue;const s=b.me||seen(b)?scaleOf(b):L.u*.24,dx=Math.abs(x-v.x)/(s*.5),dy=Math.abs(y-v.y-(card(b).wl&&b.b==0?s*.15:0))/(phone?40:66);if(dx<1&&dy<1&&dx+dy<bd){bd=dx+dy;best=b}}return best}
function clearP(){P.on=P.free=null}
function aimAt(d){ // everything that would happen, on both sides, while it is still in your hand
 const b=d.b,t=boatAt(d.x,d.y,q=>!q.me);d.t=t;clearP();d.tx=d.ty=null;d.ok=1;
 const z=phone?30:42,mid=()=>d.mid||{x:0,y:0};
 if(!t){P.free={};return tokens()}
 const pr=price(t),q=shot(b,t);d.ok=pr<=S.s&&q.hit?1:0;d.price=pr;d.q=q;
 const v=V[t.id];d.tx=v.x+scaleOf(t)*(seen(t)?-.17:-.1);d.ty=v.y+(phone?0:4);
 P.on={};P.on[b.id]={seen:1};P.on[t.id]=seen(t)||card(t).flag?{h:Math.max(0,t.h-q.hit)}:{q:1};
 const z2=phone?25:38,num=t=>`<span class="d" style="font-size:${z2}px;line-height:1;color:#f6efd8;text-shadow:0 2px 6px #04202a,0 0 3px #04202a">${t}</span>`,
  plus=(q.un?`<span class="mod">${num('+'+q.un)}${eye(0,z2*.72)}</span>`:'')+(q.d?`<span class="mod">${num('-'+q.d)}<svg style="height:${z2*.86}px;filter:drop-shadow(0 1px 3px #06202a)" viewBox="0 0 22 30"><path d="M11 3V27M4 9L11 2L18 9M4 21L11 28L18 21" fill="none" stroke="#f1ead3" stroke-width="3.400"/></svg></span>`:'');
 P.free={line:{ax:phone?1:.5,html:(pr?tk('son',pr,{s:z*1.3,c:d.ok?'':'gone'}):'')+plus+tk('atk',q.hit,{s:z*1.6}),x:()=>phone?d.tx-scaleOf(t)*.36:mid().x,y:()=>phone?d.ty-4:mid().y-66}};
 meters(pr,0);tokens()}
function down(e){
 if(e.target.closest('button'))return;const x=e.clientX,y=e.clientY;hideLook();if(ping)return;
 const ce=CEL.find(c=>c.e.contains(e.target));
 if(ce&&!S.foeTurn){if(e.pointerType=='touch'){lpX=x;lpY=y;lpT=setTimeout(()=>{ce.e.classList.remove('held');drag=null;refresh();look(ce.id,x,y-60)},430)}if(!can(ce.id)){ce.vx=420;return}drag={card:ce,x,y};ce.e.classList.add('held');return}
 const b=boatAt(x,y,q=>q.me);
 if(e.pointerType=='touch'){const id=ce?ce.id:null,q=ce?0:boatAt(x,y);if(ce||q){lpX=x;lpY=y;lpT=setTimeout(()=>{drag=null;clearP();refresh();if(q&&!q.me&&!seen(q)&&!card(q).flag)look(0,x,y,'Something is down here. This much Sonar shows you what.');else look(id||q.c,x,y-30)},430)}}
 if(b&&S.incoming){if(!inWay(b))return;drag={b,x,y,dx:x-V[b.id].x,dy:y-V[b.id].y,guard:1};return}
 if(b&&!S.foeTurn){drag={b,x,y,dx:x-V[b.id].x,dy:y-V[b.id].y,from:b.b}}}
let lpT=0,lpX=0,lpY=0;
function move(e){
 const x=e.clientX,y=e.clientY;if(lpT){if(Math.hypot(x-lpX,y-lpY)<9)return;clearTimeout(lpT);lpT=0}if(!drag){hoverAt(e);return}drag.x=x;drag.y=y;
 if(drag.card){const c=CARDS[drag.card.id],over=y<L.hy-10;if(over!=drag.over){drag.over=over}
  if(over&&!c.act){drag.band=Math.min(bandAt(y-10),c.fl);const gx=Math.min(x,L.mid-W*.05);if(!drag.ghost){drag.ghost={id:'ghost',c:drag.card.id,me:1,b:drag.band,h:c.h,r:0,new:1};V.ghost={x:gx,y,vx:0,vy:0,rot:0}}drag.ghost.b=drag.band;drag.gx=gx;
   P.free={cost:{html:costHTML(c,phone?32:44)+bodyHTML(c,phone?32:44),x:()=>V.ghost.x,y:()=>V.ghost.y-(phone?56:112)}};meters(c.s,c.t);tokens()}
  else{drag.ghost=null;drag.band=null;clearP();const q=over&&c.act?boatAt(x,y,q=>q.me&&!card(q).flag):null;drag.on=q;meters(over?c.s:0,0);if(q){drag.band=Math.min(q.b+1,card(q).fl);P.free={cost:{html:tk('son',c.s,{s:phone?34:50})+ICON.dive.replace('<svg','<svg style="height:'+(phone?26:38)+'px"')+eye(0,phone?20:28),x:()=>V[q.id].x,y:()=>V[q.id].y-(phone?40:74)}}}tokens()}return}
 const b=drag.b;if(drag.guard){const o=torps[0];const i=S.incoming,f=boat(i.by);if(o&&Math.hypot(o.p.x-x,o.p.y-y)<(phone?90:170)){P.on={[b.id]:{h:Math.max(0,b.h-shot(f,b).hit)},[f.id]:{h:Math.max(0,f.h-shot(b,f).hit)}};drag.block=1}else{P.on={[i.at]:{h:Math.max(0,boat(i.at).h-i.hit)}};drag.block=0}tokens();return}
 const aim=b.r&&card(b).a&&(x>L.mid-(phone?6:10)||x-V[b.id].x>scaleOf(b)*.62);
 if(aim){drag.aim=1;drag.band=null;aimAt(drag)}
 else{if(drag.aim){drag.aim=0;drag.tp=null;clearP();meters();drag.dx=0;drag.dy=0}
  const nb=b.mv?drag.from:clamp(bandAt(y-drag.dy),drag.from-1,Math.min(card(b).fl,drag.from+1));drag.band=nb;const pr=nb>drag.from?1:0;P.on={};P.free=pr?{cost:{html:tk('son',1,{s:phone?34:50}),x:()=>V[b.id].x,y:()=>V[b.id].y-(phone?40:70)}}:null;meters(pr,0);tokens()}}
function up(e){
 clearTimeout(lpT);lpT=0;if(e.pointerType=='touch')hideLook();if(!drag)return;const d=drag;drag=null;clearP();
 if(d.card){d.card.e.classList.remove('held');const c=CARDS[d.card.id];if(d.over&&(!c.act||d.on)){undo.push(snap());S.t-=c.t;S.s-=c.s;S.hand.splice(S.hand.indexOf(d.card.id),1);if(!c.act){const id=d.card.id+S.turn;S.boats.push({id,c:d.card.id,me:1,b:d.band,h:c.h,r:0,x:clamp(d.gx/W,.1,.46)});V[id]={...V.ghost};burst(V.ghost.x,V.ghost.y,.5)}else{const q=d.on;q.b=Math.min(q.b+1,card(q).fl);q.g=0;burst(V[q.id].x,V[q.id].y,.4)}}return refresh()}
 if(d.guard){if(d.block){const b=d.b,o=torps[0];o.hold=0;o.a={...o.p};o.b={x:V[b.id].x,y:V[b.id].y};o.c={x:(o.a.x+o.b.x)/2,y:(o.a.y+o.b.y)/2};o.t=0;o.dur=.5;const f=boat(S.incoming.by),q=shot(f,b).hit,k=shot(b,f).hit,a=bow(b);b.r=0;b.g=1;o.end=()=>{b.h=Math.max(0,b.h-q);if(!b.h)b.sink=0;shake[b.id]=1;after()};if(k)torps.push({a,b:{x:V[f.id].x-scaleOf(f)*.3,y:V[f.id].y},c:{x:mix(a.x,V[f.id].x,.5),y:mix(a.y,V[f.id].y,.5)-20},t:0,dur:.62,end(){f.h=Math.max(0,f.h-k);if(!f.h)f.sink=0;shake[f.id]=1;refresh()}});S.incoming=0}else if(S.incoming)P.on={[S.incoming.at]:{h:boat(S.incoming.at).h-S.incoming.hit}};if(S.incoming)P.free=TAG();return refresh()}
 const b=d.b;
 if(d.aim){if(d.t&&d.ok){undo.push(snap());fire(b,d.t,d.tp,d.price)}return refresh()}
 if(d.band!=null&&d.band!=b.b){const pr=d.band>b.b?1:0;if(pr<=S.s){undo.push(snap());S.s-=pr;b.b=d.band;b.mv=1;if(pr)b.g=0}}
 refresh()}
function fire(b,t,from,pr){
 const q=shot(b,t),go=()=>{const a=from&&!pr?{x:from.x-60,y:from.y}:bow(b),e={x:V[t.id].x-scaleOf(t)*.25,y:V[t.id].y+6};b.r=0;b.g=1;torps.push({a,b:e,c:{x:mix(a.x,e.x,.5),y:a.y+(e.y-a.y)*.15},t:0,dur:from&&!pr?.42:.85,end(){t.h=Math.max(0,t.h-q.hit);shake[t.id]=1;if(!t.h)t.sink=0;refresh()}});refresh()};
 if(pr){S.s-=pr;undo=[];sonar(t,go)}else go()}
function doUndo(){if(!undo.length)return;const s=undo.pop();S=JSON.parse(s);torps=[];foam=[];ping=null;refresh()}
function endTurn(){if(S.incoming){const o=torps[0];if(o){o.hold=0;o.t=Math.sqrt(o.t*.8);o.dur=1.1;}return}if(mode==3)return set(1);foeMove()}
function foeMove(){ // out of the dark: it fires, and the torpedo hangs there until you have answered
 S.foeTurn=1;undo=[];const b=boat('shadow'),may=b&&b.sink==null?S.boats.filter(q=>q.me&&seen(q)&&shot(b,q).hit):[],t=may.find(q=>card(q).flag)||may.sort((p,q)=>shot(b,q).hit-shot(b,p).hit)[0];if(!t)return after();
 const q=shot(b,t),a=bow(b),v=V[t.id],s=scaleOf(t),e=phone?{x:v.x+s*.12,y:v.y-6}:{x:v.x+s*.4,y:v.y-2};b.f=1;S.ft=2;S.incoming={by:b.id,at:t.id,hit:q.hit,d:q.d};
 torps=[{a,b:e,c:phone?{x:mix(a.x,e.x,.35),y:mix(a.y,e.y,.6)}:{x:mix(a.x,e.x,.5),y:a.y+(e.y-a.y)*.18},t:0,hold:phone?.42:.42,dur:1,pow:1.4,end(){t.h=Math.max(0,t.h-q.hit);shake[t.id]=1;if(!t.h)t.sink=0;S.incoming=0;after()}}];
 P.on={[t.id]:{h:t.h-q.hit}};P.free=TAG();refresh()}
const DEEPER=(n,z)=>`<span class="mod"><span class="d" style="font-size:${z}px;line-height:1;color:#f6efd8;text-shadow:0 2px 6px #04202a,0 0 3px #04202a">-${n}</span><svg style="height:${z*.86}px;filter:drop-shadow(0 1px 3px #06202a)" viewBox="0 0 22 30"><path d="M11 3V27M4 9L11 2L18 9M4 21L11 28L18 21" fill="none" stroke="#f1ead3" stroke-width="3.400"/></svg></span>`;
const TAG=()=>({inc:{html:tk('atk',S.incoming.hit,{l:1,s:phone?40:64})+(S.incoming.d?DEEPER(S.incoming.d,phone?22:36):''),x:()=>(torps[0]&&torps[0].p||{x:-99}).x+(phone?0:30),y:()=>(torps[0]&&torps[0].p||{y:-99}).y-(phone?34:58)}});
const GUARD=s=>`<svg class="grd" style="height:${s}px;filter:drop-shadow(0 2px 4px #06202a)" viewBox="0 0 48 50"><path d="M5 5H43V21C43 36 34 45 24 45S5 36 5 21Z" fill="#2d7377" stroke="#f1ead3" stroke-width="3.6"/><path d="M14 22H32M25 14L33 22L25 30" fill="none" stroke="#f1ead3" stroke-width="4"/></svg>`;
function after(){clearP();refresh();setTimeout(()=>{if(S.incoming||!S.foeTurn)return;S.foeTurn=0;S.turn++;S.sink--;S.boats.forEach(b=>{if(b.me){b.r=1;b.mv=0;if(b.c=='post')S.s++}});if(S.draw.length&&S.hand.length<6)S.hand.push(S.draw.shift());if(S.sink<=0&&S.light<3){S.light++;S.sink=3;layout();paintSea()}S.t=Math.min(10,S.t+2+S.light);S.s=Math.min(10,S.s+2);mode=1;refresh()},900)}

/* hover: painting, name, what it does */
function look(id,x,y,tip){const l=$('#look');if(tip){l.className='tip on';l.innerHTML=`<p>${tip}</p>`;l.style.left=clamp(x+14,8,W-280)+'px';l.style.top=clamp(y-90,36,H-120)+'px';return}
 const c=CARDS[id],w=phone?250:330;l.className='on';l.style.width=w+'px';l.innerHTML=`<div class="r">${costHTML(c,38)}${bodyHTML(c,38)}</div><h2>${c.n.toUpperCase()}</h2><p>${c.x}</p>`;const q=mk(10,10);l.prepend(q);thumb(id,Math.round(w*D)).then(t=>{q.width=t.width;q.height=t.height;q.getContext('2d').drawImage(t,0,0)});
 l.style.left=clamp(x-w/2,8,W-w-8)+'px';l.style.top=clamp(y-(w+150),36,H-w-150)+'px'}
function hideLook(){clearTimeout(hoverT);const l=$('#look');l.classList.remove('on');l._k=null}
function hoverAt(e){if(e.pointerType=='touch')return;const c=CEL.find(c=>c.e.contains(e.target)),tip=e.target.closest&&e.target.closest('[data-tip]'),b=!c&&!tip&&boatAt(e.clientX,e.clientY),k=c?c.id:tip?tip.dataset.tip:b?(b.me||seen(b)||card(b).flag?b.c:'?'):null;hover=c?{card:c}:null;document.body.style.cursor=b&&b.me?'grab':'';
 if(k==$('#look')._k)return;hideLook();if(!k)return;$('#look')._k=k;hoverT=setTimeout(()=>{if(drag)return;if(c){const r=c.e.getBoundingClientRect();look(c.id,r.x+r.width/2,r.y-10)}else if(tip)look(0,e.clientX,e.clientY,k);else if(k=='?')look(0,e.clientX,e.clientY,'Something is down here. This much Sonar shows you what.');else look(b.c,V[b.id].x+(b.me?1:-1)*scaleOf(b)*.75,V[b.id].y+200)},c?420:520)}

/* ── the four moments ────────────────────────────────────────────────────── */
function set(m){mode=m;drag=null;ping=null;torps=[];foam=[];undo=[];clearP();hideLook();const f=S.light;S=fresh();if(f!=S.light){layout();paintSea()}for(const k in V)if(!boat(k))delete V[k];
 for(const b of S.boats){const h=home(b);V[b.id]=Object.assign(V[b.id]||{vx:0,vy:0,rot:0},{x:h.x,y:h.y})}
 if(m<3){const q=JSON.parse(snap());q.s++;Object.assign(q.boats.find(b=>b.id=='snork'),{b:1,mv:0});undo=[JSON.stringify(q)]}
 refresh();
 if(m==2){const b=boat('snork'),t=boat('diver');drag={b,x:V[t.id].x,y:V[t.id].y,dx:0,dy:0,from:b.b,aim:1};const a=bow(b);drag.tp={x:mix(a.x,V[t.id].x,.6),y:mix(a.y,V[t.id].y,.6),vx:0,vy:0};aimAt(drag)}
 if(m==3)foeMove();
 if(m==4){S.s-=3;meters();$('#mine .dial b').style.color='#ffd9a0';sonar(boat('triton'),()=>refresh());tokens()}
 history.replaceState(null,'','?m='+m)}
addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('keydown',e=>{if('1234'.includes(e.key))set(+e.key);if(e.key=='u')doUndo();if(e.key=='e')endTurn()});
let READY=0,rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(start,120)});
async function start(){layout();const c=$('#sea');c.width=W*D;c.height=H*D;motes=[];for(const k in inkCache)delete inkCache[k];await Promise.all([paintSea(),bakeAll(),document.fonts.load('20px Draft')]);$('#mine').dataset.k='';$("#act").dataset.k="";READY=1;set(+new URLSearchParams(location.search).get('m')||mode)}
requestAnimationFrame(frame);start();
