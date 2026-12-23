export PORT=8391; A="node /tmp/kin4/web/act.mjs"; cd ~/wt/mend2-kindling; mkdir -p shots; T=${1:-a}
W=place:form_twinbough
$A desk 910002 $T-grow 'eval=(()=>{const f=[...document.querySelectorAll("[data-place]")].find(e=>e.dataset.place==="form_twinbough"),r=f.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [h.className,getComputedStyle(h).cursor]})()' hover=$W shot=2 tap=$W last shot=3 wait=500 tap=$W wait=1200 shot=4 last
$A desk 910002 $T-held tap=Twiglet to=$W shot=1 tap=$W wait=1200 last
$A phone 910002 $T-pgrow shot=1 tap=$W last shot=2 wait=400 tap=$W wait=1500 last shot=3
$A phone 910002 $T-pheld tap=Twiglet tap=$W shot=1 last tap=$W wait=1200 last
$A phone 910006 $T-plights shot=1 tap=Petal shot=2 'drag=Petal>place:mouth_a102' shot=3
