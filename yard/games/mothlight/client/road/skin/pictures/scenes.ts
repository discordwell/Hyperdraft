import { background, farLand, haze, lantern, mast, pip, planks, reflection, rock, svg, warmLight, waterLines } from './kit.ts';

const quiet = `<rect x="900" y="0" width="828" height="898" fill="url(#quietFade)"/>`;
const moonGlint = (x: number, y: number, width: number) => `<path d="M${x - width / 2} ${y}q${width * .22} -7 ${width * .42} 0t${width * .58} 0" fill="none" stroke="#bfe3d5" stroke-width="3" opacity=".28"/>`;

export function falselight(): string {
  const horizon = 475;
  const body = background(horizon, 1260, 170, 64, 19) + farLand(horizon, '0 447 160 432 330 449 520 421 700 446 900 433 1120 447 1380 430 1728 446', .5)
    + haze(430, 90, .16) + `<path d="M0 520Q170 446 344 485T650 463Q781 451 932 490L930 650H0Z" fill="#07162a" opacity=".95"/>`
    + rock(370, 592, 420, 126) + rock(620, 605, 310, 106) + rock(160, 650, 240, 96)
    + mast(548, 534, 210, true)
    + `<path d="M510 454Q547 434 584 454L574 484Q548 498 520 483Z" fill="#151728" stroke="#596478" stroke-width="4"/><path d="M523 463Q547 449 571 463L563 476Q547 485 531 476Z" fill="#6e4d43"/>`
    + warmLight(548, 468, 155) + reflection(548, 531, 170, 6)
    + `<path d="M318 539Q370 512 425 534" stroke="#718b8e" stroke-width="5" opacity=".44" fill="none"/><path d="M720 504q74 -38 147 -8" stroke="#79999a" stroke-width="4" opacity=".35" fill="none"/>`
    + waterLines(horizon + 45, 31, .8) + quiet;
  return svg(body);
}

export function cat(): string {
  const horizon = 465;
  const body = background(horizon, 1294, 157, 59, 29) + farLand(horizon, '0 443 190 420 360 449 560 427 730 449 910 435 1090 452 1280 430 1728 450', .58)
    + haze(420, 96, .19) + `<path d="M0 541Q220 474 435 510T830 494L940 550V703H0Z" fill="#08162a"/>`
    + planks(110, 555, 770, 138, 16) + `<path d="M134 612Q358 587 582 608T864 594" fill="none" stroke="#819193" stroke-width="4" opacity=".34"/>`
    + `<path d="M552 586Q544 536 582 514L615 530L632 563L626 600L613 612Q625 637 617 654Q588 668 556 652L561 612L548 601Z" fill="#131b2c" stroke="#080e1d" stroke-width="6"/><path d="M565 531L573 502L592 523L613 498L618 538" fill="#17263c" stroke="#718995" stroke-width="4"/><circle cx="581" cy="543" r="5" fill="#b7d6c5"/><circle cx="601" cy="545" r="5" fill="#b7d6c5"/><path d="M613 562Q678 545 690 580Q672 612 628 599" fill="none" stroke="#121b2c" stroke-width="18"/><path d="M568 651l-14 18M608 651l13 18" stroke="#111827" stroke-width="9" stroke-linecap="round"/><path d="M595 520Q646 467 671 454" stroke="#d6a979" stroke-width="5" fill="none"/><path d="M669 454l-10 7m10-7-5 11" stroke="#dfc292" stroke-width="4"/>`
    + warmLight(356, 684, 132) + reflection(356, 748, 138, 8) + pip(314, 724, .62, 'side', true)
    + `<path d="M636 529q42 -30 73 -5" fill="none" stroke="#83a6a0" stroke-width="4" opacity=".42"/>` + waterLines(horizon + 34, 39, .74) + quiet;
  return svg(body);
}

export function window(): string {
  const horizon = 500;
  const body = background(horizon, 1290, 172, 61, 33) + farLand(horizon, '0 462 220 435 450 458 650 440 860 468 1090 449 1350 458 1728 448', .5)
    + haze(456, 90, .16) + `<path d="M75 567L112 390L340 350L551 407L586 568Z" fill="#0b1428" stroke="#293a4e" stroke-width="7"/><path d="M88 395L329 319L548 393L522 417L332 358L111 431Z" fill="#1b2941" stroke="#080e1f" stroke-width="5"/><path d="M153 472H259V560H153Z" fill="#0a1222" stroke="#4b6572" stroke-width="5"/><path d="M165 484H247V548H165Z" fill="#b4d5c2" opacity=".62"/><path d="M206 485V549M165 516H247" stroke="#17233a" stroke-width="4"/>`
    + `<path d="M385 466H501V562H385Z" fill="#0a1222" stroke="#4b6572" stroke-width="5"/><path d="M398 478H488V550H398Z" fill="#9bbfb6" opacity=".3"/>`
    + warmLight(206, 517, 145) + reflection(206, 578, 125, 10) + `<path d="M570 558Q634 507 704 545T861 542" stroke="#6e8b91" stroke-width="5" fill="none" opacity=".3"/>`
    + waterLines(horizon + 22, 43, .75) + quiet;
  return svg(body);
}

export function gap(): string {
  const horizon = 472;
  const body = background(horizon, 1288, 185, 57, 42) + farLand(horizon, '0 444 210 430 430 451 640 424 850 447 1080 431 1350 449 1728 437', .57)
    + haze(432, 102, .2) + `<path d="M0 497L180 455L330 490L453 432L590 483L665 454L795 505V721H0Z" fill="#09162b"/><path d="M736 476L832 431L910 462L1036 415L1162 475V705H736Z" fill="#08152a"/>`
    + `<path d="M487 622L509 455L554 445L579 625Z" fill="#18253a" stroke="#060b18" stroke-width="7"/><path d="M522 457L564 458" stroke="#8cb0aa" stroke-width="5" opacity=".6"/><path d="M497 543L568 528M492 570L574 553" stroke="#4a6b78" stroke-width="4" opacity=".6"/>`
    + warmLight(545, 487, 138) + reflection(545, 620, 112, 13) + pip(368, 720, .56, 'back', true)
    + waterLines(horizon + 50, 53, .8) + quiet;
  return svg(body);
}

export function fire(): string {
  const horizon = 475;
  const body = background(horizon, 1272, 166, 60, 55) + farLand(horizon, '0 449 175 426 390 452 610 432 820 452 1080 438 1360 448 1728 439', .54)
    + haze(430, 110, .19) + `<path d="M0 544Q210 490 440 522T805 515L915 585V718H0Z" fill="#07172a"/>`
    + rock(305, 638, 430, 138) + rock(690, 623, 355, 105) + `<path d="M408 574Q486 541 558 574L544 598Q476 618 418 598Z" fill="#151827" stroke="#45586a" stroke-width="4"/>`
    + warmLight(481, 559, 154) + `<path d="M481 550C454 526 474 511 480 485C497 509 514 524 489 550C511 531 526 545 514 565Q485 583 457 562C451 551 461 545 481 550Z" fill="#fff0b3" stroke="#d4864e" stroke-width="4"/><path d="M430 601q56 22 111 0" stroke="#8b6b58" stroke-width="7" opacity=".52" fill="none"/>`
    + reflection(481, 645, 190, 14) + pip(235, 724, .56, 'side', true) + waterLines(horizon + 34, 64, .78) + quiet;
  return svg(body);
}

export function net(): string {
  const horizon = 488;
  const body = background(horizon, 1280, 151, 59, 61) + farLand(horizon, '0 457 190 439 420 462 660 435 850 456 1100 442 1370 454 1728 442', .56)
    + haze(442, 82, .18) + `<path d="M0 541Q155 492 321 531T640 516Q772 498 915 536L963 706H0Z" fill="#08182c"/>`
    + `<path d="M205 570Q382 493 600 550T903 548" fill="none" stroke="#607d88" stroke-width="7" opacity=".75"/><path d="M231 594Q412 525 590 574T878 576M257 623Q423 557 569 602T850 604" fill="none" stroke="#3f6175" stroke-width="4" opacity=".7"/>`
    + `<g fill="#a4d8d0" stroke="#24364d" stroke-width="4" opacity=".82"><circle cx="394" cy="554" r="19"/><circle cx="449" cy="543" r="24"/><circle cx="511" cy="548" r="17"/><circle cx="557" cy="566" r="23"/><circle cx="636" cy="571" r="16"/></g>`
    + warmLight(680, 588, 145) + reflection(680, 682, 154, 18) + `<path d="M680 570l-11 26h22Z" fill="#fff5c7" opacity=".92"/>` + pip(169, 725, .53, 'back', true)
    + waterLines(horizon + 38, 71, .8) + quiet;
  return svg(body);
}

export function loft(): string {
  const horizon = 445;
  const body = background(horizon, 1280, 137, 57, 77) + farLand(horizon, '0 420 180 398 360 424 580 402 820 424 1080 412 1320 422 1728 412', .58)
    + haze(410, 88, .17) + `<path d="M0 495L164 420L315 443L487 398L665 441L806 418L978 474V760H0Z" fill="#071327"/><path d="M76 505L245 454L401 482L552 439L715 478L827 455L901 499" fill="none" stroke="#4c6576" stroke-width="6" opacity=".52"/>`
    + `<path d="M180 505L180 349L390 314L604 355V518" fill="#121a2d" stroke="#5a6e7a" stroke-width="6"/><path d="M227 371H554V446H227Z" fill="#071022" stroke="#83918d" stroke-width="4"/><path d="M245 389H536M245 427H536M308 371V446M397 371V446M486 371V446" stroke="#55717a" stroke-width="3" opacity=".85"/>`
    + warmLight(406, 400, 150) + reflection(406, 552, 155, 19) + `<path d="M238 493Q400 518 550 491" stroke="#9fc1b1" stroke-width="4" opacity=".35" fill="none"/>`
    + waterLines(horizon + 32, 82, .7) + quiet;
  return svg(body);
}

export function oil(): string {
  const horizon = 482;
  const body = background(horizon, 1270, 157, 58, 89) + farLand(horizon, '0 451 220 431 430 458 650 435 860 455 1080 444 1360 456 1728 445', .54)
    + haze(438, 90, .17) + `<path d="M0 572L150 517L350 552L510 514L700 562L846 535L1000 574V723H0Z" fill="#08172b"/>`
    + `<path d="M183 592Q323 535 500 568L645 622L610 682L217 663Z" fill="#151c2d" stroke="#080d1b" stroke-width="7"/><path d="M196 594Q352 551 497 577L613 619" stroke="#5d7380" stroke-width="5" fill="none"/><path d="M287 559L295 653M423 554L430 662M552 578L558 670" stroke="#27384a" stroke-width="6"/>`
    + warmLight(382, 602, 140) + `<path d="M367 583H399V623H367Z" fill="#ffdfa0" stroke="#8e704e" stroke-width="3"/>` + reflection(382, 680, 130, 22)
    + pip(108, 734, .5, 'side', true) + waterLines(horizon + 38, 96, .8) + quiet;
  return svg(body);
}

export function hermit(): string {
  const horizon = 464;
  const body = background(horizon, 1279, 164, 60, 103) + farLand(horizon, '0 440 195 420 410 449 640 429 850 449 1095 436 1370 449 1728 438', .56)
    + haze(426, 100, .18) + `<path d="M0 514Q190 463 367 505T731 489Q852 467 1010 523V722H0Z" fill="#08162b"/>`
    + rock(360, 627, 400, 168) + rock(671, 642, 250, 106) + `<path d="M335 531Q365 485 411 514L426 571Q371 598 319 568Z" fill="#171c2d" stroke="#657880" stroke-width="5"/><path d="M338 537Q369 507 405 531" fill="none" stroke="#b1c8bd" stroke-width="4"/><path d="M364 484Q374 460 391 484" fill="none" stroke="#819c98" stroke-width="6"/>`
    + warmLight(379, 540, 142) + lantern(379, 538, .75) + reflection(379, 670, 130, 24) + `<path d="M498 571Q564 548 624 570" stroke="#7c9a99" stroke-width="4" opacity=".35" fill="none"/>`
    + waterLines(horizon + 34, 111, .76) + quiet;
  return svg(body);
}

export function burnt(): string {
  const horizon = 474;
  const body = background(horizon, 1270, 165, 62, 117) + farLand(horizon, '0 447 180 428 390 450 610 431 840 452 1080 438 1370 450 1728 441', .54)
    + haze(432, 86, .16) + `<path d="M0 560Q180 501 352 543T705 526Q829 507 1005 562V720H0Z" fill="#07162a"/>`
    + `<path d="M170 603L227 486L544 493L652 607L595 663L221 653Z" fill="#151a29" stroke="#070c1a" stroke-width="7"/><path d="M197 519L252 455L556 463L617 521L551 535L250 530Z" fill="#202438"/><path d="M236 559L577 561M253 596L600 605" stroke="#475b6c" stroke-width="5" opacity=".62"/>`
    + `<path d="M318 480L405 417L490 485" fill="#0f1729" stroke="#5f6f78" stroke-width="4"/>` + warmLight(404, 523, 140) + `<path d="M387 507Q404 485 421 507V544H387Z" fill="#fff0b1" stroke="#a56d4d" stroke-width="4"/>` + reflection(404, 685, 150, 25)
    + pip(95, 724, .49, 'back', true) + waterLines(horizon + 37, 126, .78) + quiet;
  return svg(body);
}

export function moths(): string {
  const horizon = 459;
  const body = background(horizon, 1274, 150, 58, 131) + farLand(horizon, '0 430 180 413 390 435 620 414 860 434 1090 421 1375 436 1728 423', .56)
    + haze(419, 96, .17) + `<path d="M0 532Q196 459 382 504T762 489Q894 469 1030 520V718H0Z" fill="#071529"/>`
    + `<path d="M188 565Q257 500 353 530T531 531Q601 508 674 562L651 625L210 626Z" fill="#132037" stroke="#566d7b" stroke-width="5"/><path d="M239 547Q311 517 375 548M419 548Q500 515 581 550" stroke="#859c9d" stroke-width="4" opacity=".5" fill="none"/>`
    + warmLight(478, 551, 159) + lantern(478, 548, .85) + reflection(478, 654, 175, 29)
    + `<g fill="#c4d7bf" opacity=".8"><circle cx="282" cy="487" r="4"/><circle cx="326" cy="507" r="3"/><circle cx="381" cy="471" r="5"/><circle cx="426" cy="497" r="3"/><circle cx="529" cy="470" r="4"/><circle cx="574" cy="505" r="3"/><circle cx="628" cy="484" r="4"/></g>`
    + pip(93, 728, .5, 'back', true) + waterLines(horizon + 35, 138, .74) + quiet;
  return svg(body);
}

export function shark(): string {
  const horizon = 470;
  const body = background(horizon, 1278, 151, 65, 149) + farLand(horizon, '0 443 190 421 420 448 650 427 860 449 1100 433 1370 448 1728 437', .5)
    + haze(427, 96, .18) + `<path d="M0 548Q204 489 388 531T760 514Q886 492 1030 548V742H0Z" fill="#07162a"/>`
    + `<path d="M101 594Q244 517 438 574Q532 600 672 584Q546 627 414 618Q253 607 101 594Z" fill="#132b3d" stroke="#60909a" stroke-width="5"/><path d="M392 574L481 507L498 586" fill="#132b3d" stroke="#60909a" stroke-width="5"/><circle cx="309" cy="575" r="6" fill="#9fd7ce"/>`
    + warmLight(592, 595, 130) + `<path d="M589 579Q603 560 617 579V612H589Z" fill="#fff1b1" stroke="#a7704d" stroke-width="3"/>` + reflection(592, 681, 130, 31) + pip(81, 722, .49, 'side', true)
    + waterLines(horizon + 36, 154, .78) + quiet;
  return svg(body);
}

export function keeper(): string {
  const horizon = 454;
  const body = background(horizon, 1281, 139, 60, 163) + farLand(horizon, '0 426 190 405 395 429 630 409 850 431 1080 418 1375 431 1728 420', .56)
    + haze(416, 98, .17) + `<path d="M0 522Q188 462 363 508T705 492Q858 465 1035 522V739H0Z" fill="#071529"/>`
    + `<path d="M279 599L310 378L447 352L492 602Z" fill="#111b2e" stroke="#6b7e84" stroke-width="6"/><path d="M307 386L449 356L483 404L319 433Z" fill="#27374a"/><path d="M335 449H425V504H335Z" fill="#091225" stroke="#718d8e" stroke-width="4"/><path d="M350 458H410V496H350Z" fill="#8bb7ac" opacity=".34"/>`
    + warmLight(377, 477, 148) + lantern(377, 472, .74) + reflection(377, 638, 140, 33) + `<path d="M469 528q60 -30 120 -7" stroke="#839a9b" stroke-width="4" fill="none" opacity=".36"/>`
    + pip(120, 724, .5, 'back', false) + waterLines(horizon + 32, 171, .76) + quiet;
  return svg(body);
}

export function slack(): string {
  const horizon = 482;
  const body = background(horizon, 1268, 163, 62, 181) + farLand(horizon, '0 453 160 438 360 458 580 437 820 454 1070 440 1370 454 1728 442', .48)
    + haze(439, 104, .2) + `<path d="M0 548Q210 482 430 531T810 517Q932 498 1070 548V742H0Z" fill="#07172b"/>`
    + `<path d="M115 567Q322 536 512 563T888 561" fill="none" stroke="#638a91" stroke-width="6" opacity=".56"/><path d="M173 596Q363 575 563 595T921 590" fill="none" stroke="#496d7a" stroke-width="4" opacity=".46"/>`
    + warmLight(682, 595, 135) + lantern(682, 592, .7) + reflection(682, 693, 155, 37) + `<path d="M330 526q70 -29 144 -4" stroke="#8fa9a2" stroke-width="4" opacity=".34" fill="none"/>`
    + pip(190, 733, .46, 'kneel', true) + waterLines(horizon + 40, 187, .72) + quiet;
  return svg(body);
}

export function voice(): string {
  const horizon = 463;
  const body = background(horizon, 1288, 150, 63, 197) + farLand(horizon, '0 434 175 412 394 438 625 416 850 437 1090 424 1370 438 1728 427', .52)
    + haze(420, 100, .2) + `<path d="M0 532Q199 471 390 513T760 497Q895 476 1026 535V748H0Z" fill="#071529"/>`
    + `<path d="M241 587Q390 530 533 568T790 567" fill="none" stroke="#769c9c" stroke-width="5" opacity=".62"/><path d="M275 613Q421 562 553 593T805 593" fill="none" stroke="#4f7980" stroke-width="4" opacity=".5"/><path d="M480 581q-18 -36 8 -67q27 28 7 67" fill="none" stroke="#95bcb1" stroke-width="4" opacity=".55"/>`
    + warmLight(362, 582, 144) + lantern(362, 578, .77) + reflection(362, 683, 160, 39) + pip(126, 722, .51, 'side', true)
    + waterLines(horizon + 36, 201, .78) + quiet;
  return svg(body);
}

export function names(): string {
  const horizon = 471;
  const body = background(horizon, 1285, 177, 61, 211) + farLand(horizon, '0 444 200 423 420 448 640 430 860 449 1100 436 1370 449 1728 438', .55)
    + haze(430, 92, .17) + `<path d="M0 536Q199 477 395 520T760 504Q887 487 1044 540V738H0Z" fill="#07162a"/>`
    + `<path d="M182 587L252 413L620 412L708 594Z" fill="#111b2d" stroke="#576e7b" stroke-width="6"/><path d="M238 452L614 452M222 496L639 497M207 542L664 543" stroke="#627c83" stroke-width="4" opacity=".55"/><path d="M314 414L302 585M426 414L430 589M547 414L565 591" stroke="#27384d" stroke-width="6"/>`
    + warmLight(462, 500, 145) + `<path d="M445 483H479V520H445Z" fill="#fff1af" stroke="#a9794e" stroke-width="3"/>` + reflection(462, 660, 150, 43) + pip(82, 726, .49, 'back', true)
    + waterLines(horizon + 34, 217, .76) + quiet;
  return svg(body);
}

export function wreck(): string {
  const horizon = 495;
  const body = background(horizon, 1278, 157, 62, 229) + farLand(horizon, '0 468 200 449 418 470 640 448 870 470 1100 454 1370 469 1728 454', .53)
    + haze(450, 90, .19) + `<path d="M0 565Q180 512 355 550T722 535Q871 515 1040 568V756H0Z" fill="#07172b"/>`
    + rock(267, 643, 450, 154) + rock(740, 637, 310, 104)
    + `<path d="M173 584L284 491L629 522L735 602L659 654L267 638Z" fill="#192239" stroke="#070d1c" stroke-width="8"/><path d="M284 491L420 425L603 454L629 522L410 547Z" fill="#28374a" stroke="#0a1020" stroke-width="6"/><path d="M412 548L568 529L638 598L493 619Z" fill="#050914"/><path d="M422 547L564 530" stroke="#7d8c86" stroke-width="4" opacity=".4"/>`
    + warmLight(513, 560, 130) + `<path d="M496 543Q513 522 530 543V579H496Z" fill="#fff0b2" stroke="#ac724c" stroke-width="4"/>` + reflection(513, 683, 145, 44) + pip(82, 726, .46, 'back', true)
    + waterLines(horizon + 40, 233, .74) + quiet;
  return svg(body);
}

export function cove(): string {
  const horizon = 492;
  const body = background(horizon, 1300, 158, 58, 241) + farLand(horizon, '0 470 180 447 370 469 590 449 820 470 1050 451 1290 469 1728 454', .45)
    + haze(451, 95, .18) + `<path d="M0 538Q160 475 312 513T598 500Q810 477 1012 533T1340 512V760H0Z" fill="#07162a"/>`
    + rock(190, 670, 300, 240) + rock(737, 677, 340, 174) + rock(980, 668, 230, 120)
    + `<path d="M270 575Q415 506 583 572L555 610H292Z" fill="#13223a" stroke="#60767e" stroke-width="5"/><path d="M311 572L372 501L432 570M430 570L492 502L548 575" stroke="#708b8e" stroke-width="5" fill="none"/><path d="M316 594Q425 635 548 594" fill="none" stroke="#a0b3a1" stroke-width="4" opacity=".45"/><path d="M350 567Q418 542 501 568L489 590Q422 604 363 588Z" fill="#6b5360" opacity=".72"/>`
    + `<path d="M990 591L1085 549L1301 576L1370 620L1331 652L1015 644Z" fill="url(#wood)" stroke="#080d1b" stroke-width="6"/><path d="M1012 593L1091 560L1300 584" stroke="#798b84" stroke-width="4" opacity=".4"/><path d="M1088 557L1100 646M1201 569L1204 650" stroke="#111829" stroke-width="5"/>`
    + warmLight(810, 590, 156) + lantern(810, 578, .8) + reflection(810, 686, 185, 47) + `<path d="M704 622q102 -39 208 2" stroke="#b0b8a0" stroke-width="5" opacity=".38" fill="none"/>`
    + waterLines(horizon + 38, 249, .71) + quiet;
  return svg(body);
}

export function shop(): string {
  const horizon = 702;
  const body = background(horizon, 1425, 152, 58, 257) + farLand(horizon, '0 680 240 663 480 681 700 660 950 680 1190 663 1450 680 1728 667', .42)
    + haze(645, 84, .14) + `<path d="M0 736Q265 700 523 730T1000 722Q1235 704 1450 735V898H0Z" fill="#061124"/>`
    + `<path d="M78 646L126 116H1419L1454 646Z" fill="#091326" stroke="#4b6272" stroke-width="6"/><path d="M64 132Q267 57 471 122T879 122T1284 112T1430 139L1407 208Q1201 168 1026 199T628 196T229 199L95 211Z" fill="#26314a" stroke="#0a1020" stroke-width="7"/><path d="M104 149Q288 89 456 149T824 145T1197 140T1415 161" fill="none" stroke="#8a8d84" stroke-width="8" opacity=".45"/>`
    + `<path d="M92 650H1417V787H92Z" fill="#0d1526" stroke="#4c5969" stroke-width="7"/>` + planks(110, 666, 1290, 110, 261)
    + `<path d="M107 646H1410" stroke="#a17d5e" stroke-width="10" opacity=".78"/><path d="M153 229H1330V588H153Z" fill="#070e1e" opacity=".6"/>`
    + `<path d="M155 231Q420 191 695 228T1330 220" fill="none" stroke="#6b7680" stroke-width="5" opacity=".32"/>`
    + `<path d="M1508 658L1515 559L1635 559L1645 688Z" fill="#151b2b" stroke="#697477" stroke-width="5"/><path d="M1513 568L1575 520L1635 568" fill="#182235" stroke="#7a8581" stroke-width="4"/>`
    + warmLight(1458, 174, 112) + lantern(1458, 180, .72) + `<path d="M1430 208Q1458 219 1484 208" stroke="#d3a46d" stroke-width="4" fill="none"/>`
    + `<path d="M1571 558Q1588 517 1606 558V594H1571Z" fill="#ffdfa0" stroke="#b77c4d" stroke-width="4"/>` + reflection(1588, 731, 92, 51)
    + `<path d="M1367 605q28 -53 74 -4L1432 647H1368Z" fill="#1b2940" stroke="#617580" stroke-width="5"/><circle cx="1408" cy="592" r="15" fill="#95b6ad" opacity=".62"/>`
    + waterLines(horizon + 32, 263, .62) + quiet;
  return svg(body);
}

export function won(): string {
  const horizon = 500;
  const body = background(horizon, 1288, 132, 60, 277) + farLand(horizon, '0 475 190 453 380 474 580 449 790 474 1010 456 1220 474 1430 452 1728 467', .56)
    + haze(453, 90, .2) + `<path d="M0 548Q190 490 366 535T690 519Q844 499 1007 548T1350 522V898H0Z" fill="#07162a"/>`
    + `<g stroke="#6d8992" stroke-width="4" fill="#101a2d"><path d="M245 498L260 286L314 272L332 498Z"/><path d="M746 487L758 337L802 328L818 487Z"/><path d="M1123 504L1137 255L1193 241L1211 504Z"/></g>`
    + `<g fill="#d0eee0" opacity=".62"><path d="M258 301H315L306 351H265Z"/><path d="M754 352H802L796 397H759Z"/><path d="M1137 265H1197L1188 322H1145Z"/></g>`
    + `<path d="M302 309L693 360L783 370M788 363L1104 314L1173 294" stroke="#b8dfd1" stroke-width="3" opacity=".23"/>`
    + `<path d="M1014 449Q1060 400 1130 435L1197 481L1061 490Z" fill="#101929" stroke="#63818b" stroke-width="5"/><path d="M1048 439L1165 467" stroke="#779b99" stroke-width="4"/><circle cx="1119" cy="432" r="13" fill="#fff0b0"/>`
    + rock(518, 650, 450, 228) + warmLight(467, 614, 154) + reflection(467, 699, 184, 58) + pip(435, 640, .55, 'back', true)
    + waterLines(horizon + 36, 281, .65) + quiet;
  return svg(body);
}

export function lost(): string {
  const horizon = 493;
  const body = background(horizon, 1297, 141, 63, 293) + farLand(horizon, '0 468 210 448 410 470 630 449 850 472 1080 452 1370 470 1728 452', .5)
    + haze(451, 88, .17) + `<path d="M0 543Q190 488 377 533T746 516Q895 496 1063 547V898H0Z" fill="#061428"/>`
    + `<g fill="#0a1426" stroke="#405a6b" stroke-width="4"><path d="M248 499L260 308L310 299L325 499Z"/><path d="M745 496L758 351L801 343L815 496Z"/><path d="M1132 500L1144 285L1191 278L1208 500Z"/></g>`
    + `<path d="M273 323H307V373H273ZM770 365H798V404H770ZM1154 297H1190V345H1154Z" fill="#122137" opacity=".72"/>`
    + rock(498, 630, 450, 212) + `<path d="M407 591Q500 557 581 594L608 642Q503 678 398 639Z" fill="url(#rock)" stroke="#080e1d" stroke-width="6"/><path d="M477 579L516 577L522 623L478 624Z" fill="#101728" stroke="#687578" stroke-width="4"/><path d="M495 582Q503 568 510 582" stroke="#697b78" stroke-width="3"/>`
    + `<path d="M501 577Q507 527 515 500Q522 525 518 575" stroke="#a4b2a0" stroke-width="4" opacity=".45" fill="none"/>` + pip(358, 682, .46, 'side', false)
    + waterLines(horizon + 37, 299, .67) + quiet;
  return svg(body);
}

export function sea(act: 1 | 2 | 3): string {
  const presets = [
    { horizon: 462, moonX: 1290, moonY: 144, seed: 313, land: '0 438 190 418 390 440 620 420 850 440 1090 427 1370 442 1728 429' },
    { horizon: 498, moonX: 1248, moonY: 184, seed: 331, land: '0 474 210 455 430 476 660 453 870 475 1095 459 1380 474 1728 460' },
    { horizon: 433, moonX: 1310, moonY: 128, seed: 359, land: '0 412 180 392 380 415 590 394 820 414 1070 399 1360 415 1728 402' },
  ][act - 1]!;
  const body = background(presets.horizon, presets.moonX, presets.moonY, 62, presets.seed) + farLand(presets.horizon, presets.land, .54)
    + haze(presets.horizon - 18, 120, .2) + `<path d="M0 ${presets.horizon + 46}Q220 ${presets.horizon - 11} 430 ${presets.horizon + 30}T830 ${presets.horizon + 21}Q1034 ${presets.horizon - 12} 1240 ${presets.horizon + 32}T1728 ${presets.horizon + 14}V898H0Z" fill="#07162a"/>`
    + (act === 1 ? `<path d="M100 548Q280 480 438 526T767 511" fill="none" stroke="#607d89" stroke-width="6" opacity=".44"/>${moonGlint(1278, 540, 200)}` : act === 2 ? `<path d="M110 592Q316 520 505 566T868 559" fill="none" stroke="#6c8c91" stroke-width="5" opacity=".42"/>${moonGlint(1248, 592, 180)}` : `<path d="M160 503Q382 452 560 491T898 482" fill="none" stroke="#668b91" stroke-width="5" opacity=".4"/>${moonGlint(1310, 512, 190)}`)
    + warmLight(615, presets.horizon + 22, 36) + reflection(615, presets.horizon + 43, 44, presets.seed + 9)
    + waterLines(presets.horizon + 28, presets.seed + 2, .8) + quiet;
  return svg(body);
}
