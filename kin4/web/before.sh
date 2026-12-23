export PORT=8391; A="node /tmp/kin4/web/act.mjs"; cd ~/wt/mend2-kindling; mkdir -p shots; T=${1:-b}
$A desk 910002 $T-grow shot=1 'eval=(()=>{const f=[...document.querySelectorAll("[data-place]")].find(e=>e.dataset.place==="form_twinbough"),r=f.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [h.className,getComputedStyle(h).cursor,r.x,r.y,r.width,r.height]})()' hover=place:form_twinbough shot=2 tap=place:form_twinbough shot=3 wait=500 tap=place:form_twinbough wait=900 shot=4 last
$A phone 910006 $T-plights shot=1
$A desk 910006 $T-lights shot=1
$A desk 910008 $T-thieves shot=1
$A desk 910010 $T-fen shot=1
