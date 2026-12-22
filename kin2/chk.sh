cd ~/wt/kin; A="node /tmp/kin2/act.mjs"
$A desk 900008 c5 "drag=Ghost of Prism Weasel@.5,.5>Dreamthief@.5,.5" shot=ghost up=1 shot=ghost2 last= log=2 "drag=Ghost of Helmbeak>Dreamthief" shot=ghost3 up=1 log=2 "eval=[...document.querySelectorAll('button,[role=button],a')].filter(b=>{const r=b.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1}).map(b=>b.className+' '+b.outerHTML.slice(0,200))" &
$A desk 900008 c7 "drag=Night Stone@.5,.3>Dreamthief@.5,.95" up=1 "drag=Night Stone@.5,.3>Dreamthief@.5,.95" shot=nofeed note= up=1 "drag=Ghost of Prism Weasel>Flitter" shot=nog note= up=1 shot=nogup log=2 &
wait
