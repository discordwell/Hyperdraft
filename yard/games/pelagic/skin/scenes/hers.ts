import { animal, arm, at, beams, blob, bubbles, coat, eye, falling, flesh, freckles, inked, line, marenEye, oval, p,
  path, scene, shape, stroke, type Scenes } from './kit.ts'

/** The tricks with no colour: Maren's own. */
export const hers: Scenes = {
  // Something small hangs by its teeth from the hunter's tail, and one bite of the tail is gone already.
  nip: () => scene(['#9fd0d4','#5fa0b4','#2c5f7c'],beams(500,900,5) +
    shape('M1640 270Q1380 300 1230 250Q1080 180 960 20Q930 100 960 190Q880 190 890 262Q826 284 868 346Q700 400 640 470Q760 500 900 480Q1010 520 1040 760Q1130 700 1200 590Q1330 500 1640 520Z',coat('#54647e','#8ea3b8')) +
    stroke('M1560 400Q1330 410 1190 380M1120 250Q1060 200 1020 140M1120 510Q1100 600 1080 660',line(),12,.5) +
    animal('bristlemouth','blue',430,400,820,4) + path('M960 180Q990 250 950 330L1000 260Z','#d8394a') +
    [[1010,300,22],[960,560,26],[900,620,18],[1040,220,14]].map(([x,y,r]) => oval(x!,y!,r!,r!,'#d8394a')).join('') +
    stroke('M560 120L620 190M730 70L740 160M400 130L480 190',p.foam,16),p.foam),
  // What is left of a fish somebody has cleaned, and two crumbs of it.
  scraps: () => scene(['#5d86b0','#34588a','#1c2f5c'],beams(700,900,5) + at(760,380,
    stroke('M-160 0H470',line(),50) + stroke('M-60 -110Q-20 -60 -30 0T-60 110M60 -130Q100 -60 90 0T60 130M180 -120Q220 -60 210 0T180 120M300 -90Q330 -50 320 0T300 90',line(),50) +
    stroke('M-160 0H470M-60 -110Q-20 -60 -30 0T-60 110M60 -130Q100 -60 90 0T60 130M180 -120Q220 -60 210 0T180 120M300 -90Q330 -50 320 0T300 90',p.cream,24) +
    shape('M440 0Q520 -60 600 -170Q640 -90 570 0Q640 90 600 170Q520 60 440 0Z',coat('#eeb24a','#d97f3c')) +
    shape('M-150 -150Q-110 0 -150 150Q-380 190 -500 50L-430 20L-510 -20Q-400 -190 -150 -150Z',coat('#eeb24a','#fbe3a4')) + stroke('M-200 -120Q-250 0 -200 120',line(),14,.7) +
    eye(-330,-40,54,[.1,.16],p.foam),-9) + falling(620,640,54,200,p.cream) + falling(1010,610,70,240,p.pink),'#9cc6f0'),
  // An arm feels about in a hole. There is somebody in the hole.
  feel_around: () => scene(['#7f9a98','#5d7a7c','#3d565c'],shape(blob([[380,420],[480,190],[760,70],[1120,60],[1440,170],[1570,400],[1450,650],[1130,760],[760,750],[470,650]]),coat('#4a6066','#2f4248')) +
    path(blob([[480,420],[560,240],[800,140],[1110,130],[1380,220],[1480,410],[1370,600],[1100,690],[800,680],[560,600]]),'#0f1420') +
    eye(1080,300,66,[-.12,.12],'#e9f07a') + eye(1290,320,48,[-.16,.1],'#e9f07a') + path('M900 500Q1130 620 1390 480L1366 540L1330 512L1290 580L1244 540L1196 604L1146 556L1096 604L1050 548L1000 578L966 520Z',p.foam) +
    arm([[-60,640],[190,470],[420,500],[620,560],[790,470],[850,340],[760,270],[690,330]],96,18,1) + bubbles([980,200,22],[1020,150,14])),
  // She is off, with a little one under her arm, and the jaws shut on water.
  jet_away: () => scene(['#d6f2ea','#9fd8cf','#5fa9a6'],inked('blue',() => path('M700 300Q1000 330 1560 250L1500 330L1620 400L1480 460L1560 560Q1000 470 700 500Z',p.foam,'none').replace('/>',' opacity=".8"/>') +
    '<g id="trail">' + arm([[640,300],[820,220],[980,260],[1130,200],[1260,240]],52,10,1) + '</g><use href="#trail" transform="matrix(1 0 0 -1 -16 824)"/>' +
    animal('fry','blue',900,404,360,6,true) + arm([[660,350],[820,320],[960,350],[1080,310],[1190,350]],56,10,-1) + arm([[660,480],[800,520],[930,470],[1010,400],[950,360]],58,14,1) +
    shape('M700 280C640 180 330 170 60 390C30 420 40 440 70 450C330 640 640 620 710 520Q760 400 700 280Z',coat(flesh.back,'#d9a9c6')) + freckles([[200,390],[290,330],[380,280],[330,430],[450,370],[240,460],[520,280],[420,500]],26) +
    marenEye(620,372,66,-8,.34) + stroke('M80 250L260 180M40 620L250 640M330 90L520 80',p.foam,16,.9) +
    shape('M1640 60Q1420 90 1300 330L1360 340L1380 400L1430 346L1460 420L1510 350L1540 430L1640 350ZM1640 740Q1420 720 1310 470L1370 450L1400 400L1440 460L1480 410L1520 470L1560 420L1640 480Z',coat('#54647e','#8ea3b8')) + eye(1500,190,40,[-.2,.1],p.hunt)),p.foam),
}
