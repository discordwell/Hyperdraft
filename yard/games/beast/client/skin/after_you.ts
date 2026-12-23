import type { Drawn, Pt } from "../lines.ts";
import { box, ellipse, flat, laid, n, poly, stroke, under } from "../lines.ts";
import { greyMan } from "./shut_in.ts";

// The opening's second picture with the Doorman at his door (2026-12-22). The painting (`panel.intro_2`, 1672 by 941)
// was made when he was the Porter, a small white-haired man in a violet coat, and no picture can be painted now. So he is
// drawn over it as the fight shows him (doorman.ts), and what the Porter hid and he does not is drawn again. The cells,
// the lights, the door in his hand and the Beast stay the painting's own. All of it is in the painting's own measure.

export const INK = "#023627";
const DARK = "#023627", SOFFIT = "#23535b", LINTEL = "#5082a5", JAMB = "#2e5d72";
const TILE = "#71bcbe", TILE_HIGH = "#69b7bb", JOINT = "#26706d", JOINT_UP = "#358b87", JOINT_LIGHT = "#9fe0e1";
const LAMP = "#fbfcfb", GLOW = "#4fb67c";

const RED = "#aa1f3f", RED_SHADE = "#781737", RED_LIGHT = "#c63b56", WINE = "#6b1637", WINE_SHADE = "#4a1230";
const GOLD = "#e8ad3f", GOLD_SHADE = "#b07a2c", GOLD_LIGHT = "#f8d97c";
const BLACK = "#22304a", BLACK_SHADE = "#172238", SHINE = "#8ea6cf";
const GLOVE = "#f1f1ee", GLOVE_SHADE = "#c9d3d6";
const SKIN = "#ecd3cf", SKIN_SHADE = "#cba7b2", FRECKLE = "#b0453f";
const HAIR = "#a92a2c", HAIR_SHADE = "#7c1c2b", LOCK = "#e4502d", LOCK_LIGHT = "#f47a45", EYE = "#86f6f4";

const line = (d: string, w = 3.4): string => stroke(d, INK, w);
const inked = (d: string, fill: string, w = 6): string => flat(d, fill) + line(d, w);

/** A band of the picture `deep` px deep whose upper edge runs through `from` with a slope, from `x1` to `x2`. */
function band([x0, y0]: Pt, slope: number, x1: number, x2: number, deep: number): string {
  const at = (x: number): number => y0 + (x - x0) * slope;
  return poly([[x1, at(x1)], [x2, at(x2)], [x2, at(x2) + deep], [x1, at(x1) + deep]]);
}

/** His keys, on the ring in the hand behind his back. */
function keys(x: number, y: number): string {
  const r = 25;
  const key = (tilt: number): string =>
    `<g transform="rotate(${tilt}) translate(0 ${r})">${inked(`${ellipse(0, 9, 9, 9)}M-3.6 17H3.6V56H-3.6ZM3.6 38H13V44H3.6ZM3.6 48H11V54H3.6Z`, GOLD, 4.6)}${flat(`${ellipse(0, 9, 9, 9)}M-3.6 17H3.6V56H-3.6ZM3.6 38H13V44H3.6ZM3.6 48H11V54H3.6Z`, GOLD)}${flat(ellipse(0, 9, 3.4, 3.4), INK)}</g>`;
  return `<g transform="translate(${x} ${y})">${stroke(ellipse(0, 0, r, r), INK, 12) + stroke(ellipse(0, 0, r, r), GOLD, 6) + stroke(`M${-r * 0.7} ${-r * 0.7}A${r} ${r} 0 0 1 ${r * 0.5} ${-r * 0.86}`, GOLD_LIGHT, 2.4)}${key(24)}${key(-22)}${key(2)}</g>`;
}

/** A keyhole, as on his badge and his buttons. */
const keyhole = (x: number, y: number, r: number): string => flat(`${ellipse(x, y - r * 0.4, r * 0.62, r * 0.62)}M${n(x - r * 0.3)} ${n(y)}L${n(x + r * 0.3)} ${n(y)}L${n(x + r * 0.55)} ${n(y + r)}L${n(x - r * 0.55)} ${n(y + r)}Z`, INK);

/** His cuff and his glove round the edge of a door, at the end of an arm that comes from the left. */
function onADoor(): string {
  let out = inked("M980 322L1016 314L1034 402L1000 414Z", GOLD, 5) + flat("M1000 411L1032 400L1029 384L996 394Z", GOLD_SHADE) + stroke("M992 324L1010 408", GOLD_LIGHT, 3);
  const grip = "M1018 326C1022 306 1028 292 1030 280C1033 266 1052 266 1056 282C1058 294 1056 304 1052 312C1066 304 1086 306 1090 318C1092 325 1088 330 1084 333C1092 338 1092 350 1084 354C1090 360 1088 372 1078 375C1080 386 1066 390 1054 388C1042 390 1036 392 1030 390Z";
  out += inked(grip, GLOVE, 5.4) + flat("M1030 387C1038 389 1044 386 1054 385C1064 387 1077 384 1075 373L1062 372C1050 374 1036 368 1026 358Z", GLOVE_SHADE) + line("M1084 333C1072 330 1060 332 1050 338M1084 354C1072 352 1060 354 1050 358M1078 375C1068 372 1058 374 1050 376M1052 312C1046 318 1042 324 1040 330", 3.2);
  return out;
}

/** On both feet. */
function standing(): string {
  let out = "";
  const shoe = "M700 881C676 884 662 872 645 878C626 884 617 898 620 912C626 926 652 924 668 922L668 931L709 934L711 890Z";
  const other = "M716 884C748 888 764 872 786 878C806 884 818 898 815 912C808 926 780 925 762 922L760 933L713 935L711 890Z";
  out += inked(shoe, BLACK) + inked(other, BLACK) + line("M624 908C650 916 680 916 709 918M812 910C790 918 750 920 713 920", 3.4);
  out += flat("M632 892C638 884 650 882 658 883C652 890 642 895 634 897ZM776 882C790 882 800 888 803 897C792 896 782 890 776 882Z", SHINE);
  out += inked("M650 556L716 556L714 890L654 884C648 780 644 660 650 556Z", BLACK) + inked("M712 556L790 560C796 680 790 790 784 884L716 891Z", BLACK);
  out += flat("M690 560L713 560L711 886L700 885C704 780 700 660 690 560Z", BLACK_SHADE) + flat("M716 560L738 560C742 680 738 790 734 887L718 888Z", BLACK_SHADE);
  out += stroke("M777 566C782 680 776 790 771 883", INK, 9) + stroke("M777 566C782 680 776 790 771 883", GOLD, 5);
  return out;
}

/** The arm that holds a door, or the gate. */
function holding(): string {
  const sleeve = "M786 326C818 318 852 326 884 334C920 340 958 334 992 322L1010 406C970 424 920 440 872 448C836 454 806 444 792 416C782 390 778 356 786 326Z";
  let out = inked(sleeve, RED) + flat("M794 414C808 440 838 450 872 445C920 437 968 421 1008 404L1003 380C960 402 910 414 868 412C838 412 814 404 798 384Z", RED_SHADE) + flat("M850 334C890 346 940 344 988 330L990 338C940 354 888 354 848 342Z", RED_LIGHT) + line("M872 412C884 408 892 402 898 394", 3.4);
  return out + onADoor();
}

/** On his way: the near foot flat with its heel to us, the other a step ahead of it, and past it down the block. */
function stepping(): string {
  let out = "";
  const ahead = "M722 838C748 842 762 830 780 836C798 842 806 854 802 866C794 878 770 878 754 875L752 884L716 886L714 844Z";
  out += inked(ahead, BLACK_SHADE) + line("M800 864C778 872 744 872 716 872", 3.4) + inked("M712 552L792 560C794 660 784 760 770 844L716 848Z", BLACK);
  out += flat("M716 560L742 560C746 670 742 760 734 846L718 847Z", BLACK_SHADE) + stroke("M779 566C782 670 774 760 762 840", INK, 9) + stroke("M779 566C782 670 774 760 762 840", GOLD, 5);
  const near = "M684 893C660 896 646 884 629 890C610 896 601 910 604 924C610 938 636 936 652 934L652 943L693 946L695 902Z";
  out += inked(near, BLACK) + line("M608 920C634 928 664 928 693 930", 3.4) + flat("M616 904C622 896 634 894 642 895C636 902 626 907 618 909Z", SHINE);
  return out + inked("M648 552L722 556L700 902L640 896C634 790 638 660 648 552Z", BLACK) + flat("M694 560L720 560L698 898L684 897C692 790 698 670 694 560Z", BLACK_SHADE);
}

/** His far arm, swung forward as he walks: the elbow and the white of the glove past his coat. */
function swung(): string {
  let out = inked("M786 326C812 318 836 330 846 354C860 392 872 436 876 474C870 500 858 520 842 540L806 522C818 504 826 488 826 474C814 446 796 420 788 392Z", RED);
  out += flat("M790 392C798 420 816 446 828 474C828 488 820 504 808 520L818 527C830 510 840 494 842 476C834 440 816 404 800 372Z", RED_SHADE) + line("M828 474C840 470 850 472 858 478", 3.4) + flat("M822 340C838 352 848 392 860 440L852 442C842 402 832 368 814 346Z", RED_LIGHT);
  out += inked("M806 516L846 536L832 564L794 544Z", GOLD, 5) + flat("M797 538L835 557L832 564L794 544Z", GOLD_SHADE);
  return out + inked("M796 546L830 562C832 580 826 598 812 606C798 612 784 604 780 590C778 574 784 558 796 546Z", GLOVE, 5.4) + flat("M781 588C784 602 798 611 811 605C824 598 831 582 830 566L820 570C816 586 800 594 781 588Z", GLOVE_SHADE) + line("M800 604C802 594 800 586 796 580M814 600C816 590 814 580 810 574", 3.2);
}

/** The Doorman from behind, his face over his right shoulder, a hand in the small of his back. */
function doorman(legs: string, farArm: string): string {
  let out = legs;
  // The arm behind his back, down to the elbow.
  const upper = "M668 316C640 318 626 340 612 366C594 398 574 440 568 474C566 492 572 504 582 514L640 566L676 520L634 480C644 452 656 424 664 400Z";
  out += inked(upper, RED) + flat("M664 392C652 424 640 452 634 480L676 520L660 540L612 494C628 456 646 420 658 384Z", RED_SHADE) + line("M598 474C612 470 626 474 636 482", 3.4) + flat("M628 348C608 380 590 416 580 452L587 456C598 420 616 384 636 352Z", RED_LIGHT);
  // His tailcoat: its skirt, its back, its tails.
  out += inked("M654 484L782 494L798 580C750 594 690 592 640 576Z", RED) + flat("M756 494L782 494L796 579C784 583 772 585 760 586Z", RED_SHADE);
  out += inked("M738 296C700 296 664 304 646 320C638 344 640 384 648 424C652 450 656 470 656 494L784 504C790 470 806 436 814 398C820 366 816 340 804 324C786 306 764 298 738 296Z", RED);
  out += flat("M804 326C816 342 819 366 813 398C805 436 789 470 783 502L752 500C764 452 780 400 784 352Z", RED_SHADE) + line("M722 312C712 372 710 436 714 494", 3.4) + line("M660 330C654 366 656 400 662 430", 3.4);
  out += inked("M655 478L786 488L783 510L655 500Z", WINE, 5);
  const left = "M668 494C646 552 606 660 586 778C640 734 700 650 716 566C721 536 716 510 706 494Z", right = "M714 494C704 552 712 640 724 700C730 736 738 766 746 794C772 722 792 640 786 566C782 534 772 510 760 496Z";
  out += inked(left, WINE) + flat("M702 496C716 520 718 548 713 570C698 646 646 718 598 764C650 690 690 590 690 496Z", WINE_SHADE) + inked(right, WINE) + flat("M757 498C770 512 780 536 783 566C788 636 772 708 748 780C752 690 760 590 746 497Z", WINE_SHADE);
  for (const [x, y] of [[690, 500], [742, 504]] as const) out += inked(ellipse(x, y, 13, 13), GOLD, 5) + flat(ellipse(x - 4, y - 5, 4, 3), GOLD_LIGHT) + keyhole(x, y, 5.6);
  // The hand behind his back, with his keys.
  out += keys(716, 612);
  out += inked("M640 540L666 510L692 532L664 566Z", GOLD, 5) + flat("M664 562L689 533L681 526L655 556Z", GOLD_SHADE);
  const hand = "M676 536C694 524 716 532 732 544C746 554 752 570 748 584C745 594 736 594 732 588C738 602 732 612 724 610C722 618 712 620 706 614C698 620 690 614 688 606C674 596 662 582 662 566Z";
  out += inked(hand, GLOVE, 5.4) + flat("M664 566C666 582 676 594 689 604C691 612 698 617 705 611C711 617 720 616 722 608C716 604 700 590 694 576C684 578 672 574 664 566Z", GLOVE_SHADE) + line("M732 588C728 578 720 570 712 568M724 610C720 598 712 586 702 580M706 614C704 604 698 594 692 588", 3.2);
  out += farArm;
  // Epaulettes and collar.
  const fringe = (xs: readonly Pt[]): string => xs.map(([x, y]) => inked(ellipse(x, y, 4.6, 9), GOLD, 3.4)).join("");
  out += fringe([[640, 326], [650, 324], [660, 322]]) + inked("M626 322C626 304 650 294 684 296C688 306 684 316 672 320C656 322 640 326 626 322Z", GOLD, 5.4) + flat("M636 312C648 302 664 299 678 301L678 306C662 305 648 309 638 316Z", GOLD_LIGHT);
  out += fringe([[800, 346], [812, 349], [824, 351], [836, 352], [848, 350]]) + inked("M782 316C800 300 836 304 854 326C860 336 856 346 846 346C826 344 802 344 788 336C780 330 778 322 782 316Z", GOLD, 5.4) + flat("M794 315C810 308 830 312 844 326L838 328C824 319 808 316 796 321Z", GOLD_LIGHT) + flat("M786 332C804 341 828 341 846 343C854 343 856 337 853 331C836 338 806 336 786 332Z", GOLD_SHADE);
  out += inked("M706 236L800 240L800 286L708 286Z", SKIN_SHADE, 5);
  out += inked("M700 262C728 274 782 276 812 262L806 306C776 318 732 316 706 302Z", GOLD, 5.4) + flat("M780 272L810 264L804 304L776 311Z", GOLD_SHADE) + stroke("M704 276C732 286 780 287 808 276", GOLD_LIGHT, 4) + line("M706 292C734 304 778 305 806 293", 3);
  return out + head();
}

/** His head, a little toward us: his smile, his eyes with no white in them, his cap over one ear. */
function head(): string {
  let out = inked("M690 150C676 186 684 226 716 246C744 262 790 268 822 258C850 248 864 226 862 200C866 176 862 148 854 124L760 100Z", SKIN);
  out += flat("M688 190C690 222 712 244 742 253C776 263 806 262 824 255C800 254 772 246 752 230C736 216 728 204 722 192Z", SKIN_SHADE);
  // His mouth, all the way round.
  out += line("M776 210C784 236 820 250 852 230", 4.6) + line("M770 212C774 208 779 207 783 209", 3.4);
  // His eyes, his brow, his nose.
  out += flat("M799 184C806 166 830 162 846 174C848 186 838 198 822 199C810 199 802 193 799 184Z", INK) + flat("M807 183C813 172 830 169 840 177C841 185 833 192 822 193C814 193 809 189 807 183Z", EYE);
  out += flat("M853 176C858 168 864 168 867 174C868 184 864 194 857 196C852 192 850 184 853 176Z", INK) + flat("M857 178C860 174 863 174 864 178C864 184 862 189 859 190C856 187 855 183 857 178Z", EYE);
  out += stroke("M796 160C808 150 826 148 842 154", HAIR_SHADE, 6) + stroke("M856 156L866 158", HAIR_SHADE, 5);
  out += inked("M851 197C858 199 870 206 868 214C865 221 854 220 849 215", "#f0b9ae", 3.8);
  out += [[790, 206], [801, 210], [792, 217]].map(([x, y]) => flat(ellipse(x!, y!, 2.7, 2.7), FRECKLE)).join("");
  // His hair, and the lock over his brow.
  out += inked("M688 190C668 154 676 104 712 78C746 58 806 56 840 76C862 90 868 108 862 128C846 122 822 132 808 146C796 154 780 156 770 154C768 168 764 180 758 190C750 184 746 172 740 160C728 164 722 178 726 196C714 206 698 202 688 190Z", HAIR);
  out += flat("M690 186C676 160 680 118 708 90C700 124 704 160 722 180L724 194C712 200 698 197 690 186Z", HAIR_SHADE) + stroke("M716 96C740 78 780 74 810 82", "#c9423a", 6);
  out += inked("M730 170C734 158 752 158 757 172C760 186 754 200 744 202C734 202 727 186 730 170Z", SKIN, 5) + stroke("M738 176C742 170 750 172 750 180C749 186 745 190 742 192", SKIN_SHADE, 4);
  out += inked("M770 152C764 140 776 120 800 110C818 90 852 88 868 102C882 116 878 140 860 146C846 148 838 136 846 126C836 124 824 132 814 142C802 154 784 160 770 152Z", LOCK, 5.4);
  out += stroke("M784 140C800 124 822 110 846 108", LOCK_LIGHT, 5) + line("M846 126C852 120 861 123 861 130", 3.4);
  // His cap, with the keyhole on its badge.
  out += `<g transform="translate(792 62) rotate(13)">${inked("M-62 -30C-40 -42 40 -42 62 -30L58 20C36 34 -36 34 -58 20Z", RED) + flat("M20 -37C40 -36 54 -34 60 -29L56 19C46 26 32 29 18 30Z", RED_SHADE) + stroke("M-61 -27C-38 -14 38 -14 61 -27", GOLD, 7) + line("M-62 -30C-40 -42 40 -42 62 -30C40 -18 -40 -18 -62 -30Z", 4.4) + stroke("M-58 15C-36 28 36 28 58 15", INK, 14) + stroke("M-58 15C-36 28 36 28 58 15", GOLD, 8)}${inked(ellipse(47, 6, 14, 17), GOLD, 5) + flat(ellipse(42, 0, 4, 5), GOLD_LIGHT) + keyhole(48, 6, 7)}</g>`;
  return out;
}

/** His hand held out ("After you."). */
function heldOut(): string {
  let out = inked("M392 312C366 326 352 356 340 396C332 426 324 452 312 464C290 470 250 466 214 462L210 504C250 514 300 516 324 506C346 492 362 462 374 430C388 396 402 362 408 336Z", RED) + flat("M210 490C252 500 298 500 318 490C340 474 356 440 368 408C378 380 392 354 406 340C402 362 388 396 374 430C362 462 346 492 324 506C300 516 250 514 210 504Z", RED_SHADE) + flat("M376 338C362 356 354 382 346 408L340 406C348 376 358 348 374 334Z", RED_LIGHT);
  out += inked("M184 454L212 458L208 508L180 504Z", GOLD, 5) + flat("M181 494L209 498L208 508L180 504Z", GOLD_SHADE);
  out += inked("M182 460C170 452 156 446 146 436C138 424 122 418 118 428C116 438 126 444 132 452C120 446 104 444 98 450C92 458 100 464 110 468C98 466 86 470 86 478C87 486 98 488 110 488C102 490 96 496 100 502C106 508 122 506 136 502C152 508 170 508 180 502Z", GLOVE, 5.4) + flat("M100 500C108 506 122 505 136 501C152 507 170 507 180 502L181 486C160 494 130 494 112 490C104 492 99 496 100 500Z", GLOVE_SHADE) + line("M110 468C122 470 132 470 142 468M110 488C122 488 132 487 142 484", 3.2);
  return out;
}

/** The Doorman from the front, turned to screen-left, as his figure stands (doorman.ts): one hand on his heart, the other as `arm` has it. */
export function doormanToUs(arm: string = heldOut()): string {
  let out = "";
  // The tail of his coat behind him, his legs, his shoes.
  out += inked("M548 440C584 500 612 600 630 712C590 680 556 620 540 540Z", WINE) + flat("M566 476C592 530 612 610 624 696C606 640 580 560 556 500Z", WINE_SHADE);
  out += inked("M508 530L570 530C566 640 564 740 568 834L510 834C506 740 504 640 508 530Z", BLACK) + flat("M509 534L530 534C526 640 526 740 530 830L513 830C508 740 507 640 509 534Z", BLACK_SHADE) + stroke("M557 536C553 640 552 740 556 826", INK, 9) + stroke("M557 536C553 640 552 740 556 826", GOLD, 5);
  out += inked("M424 530L488 530C488 640 486 740 484 834L424 834C426 740 428 640 424 530Z", BLACK) + flat("M468 534L486 534C486 640 484 740 482 830L464 830C468 740 470 640 468 534Z", BLACK_SHADE) + stroke("M434 536C437 640 435 740 433 826", INK, 9) + stroke("M434 536C437 640 435 740 433 826", GOLD, 5);
  out += inked("M424 826C408 832 384 838 382 854C381 866 388 872 398 872L484 872C490 866 490 838 484 826Z", BLACK) + line("M384 860C412 866 450 866 488 860", 3.4) + flat("M398 846C404 840 414 836 422 836C420 842 408 848 400 850Z", SHINE);
  out += inked("M510 826C500 834 498 850 500 864C502 870 508 872 514 872L566 872C574 868 576 850 568 826Z", BLACK) + line("M500 860C520 866 550 866 573 860", 3.4) + flat("M510 846C512 840 518 836 526 836C526 842 518 848 512 850Z", SHINE);
  // His coat.
  out += inked("M432 490L560 490L578 540C530 548 474 548 426 538Z", RED) + flat("M536 490L560 490L576 538C566 541 554 542 544 542Z", RED_SHADE);
  out += inked("M470 280C436 282 402 296 388 316C392 356 408 412 436 470L556 470C574 420 588 370 594 316C574 292 510 280 470 280Z", RED) + flat("M594 318C588 370 574 420 555 468L528 468C548 420 560 360 558 300C572 304 586 310 594 318Z", RED_SHADE);
  out += line("M424 292C416 330 430 420 458 470M500 292C504 340 502 410 496 470", 3.4) + inked("M434 462L558 462L560 496L432 494Z", WINE, 5);
  for (const [x, y] of [[412, 342], [502, 340], [430, 396], [501, 394], [451, 444], [497, 442]] as const) out += inked(ellipse(x, y, 12, 13), GOLD, 5) + flat(ellipse(x - 4, y - 5, 3.6, 3), GOLD_LIGHT) + keyhole(x, y, 5.6);
  out += keys(548, 530);
  out += arm;
  // The hand on his heart.
  out += inked("M592 314C620 338 654 380 676 416C688 438 682 458 662 462C626 458 588 436 556 418L570 378C594 388 612 396 626 398C612 380 596 362 584 348Z", RED) + flat("M584 350C598 366 612 382 626 398L640 412C652 424 640 430 622 424C600 416 580 408 562 400L556 418C588 436 626 458 662 462C682 458 688 438 676 416C672 408 668 402 662 394C662 410 640 404 626 398C612 384 598 368 584 350Z", RED_SHADE) + flat("M612 340C632 362 650 386 664 408L658 412C644 392 626 368 606 346Z", RED_LIGHT);
  out += inked("M546 368L572 376L558 422L532 412Z", GOLD, 5) + flat("M556 372L571 377L558 421L546 416Z", GOLD_SHADE);
  out += inked("M546 372C532 356 516 350 502 348C488 338 470 322 460 324C452 330 462 344 476 354C462 348 440 340 428 344C420 352 432 362 454 370C440 368 420 370 418 378C420 388 440 390 462 390C454 396 452 406 460 412C476 416 506 414 534 410Z", GLOVE, 5.4) + flat("M458 408C456 402 458 396 464 391C484 398 516 396 540 388L534 410C506 414 476 416 460 412Z", GLOVE_SHADE) + line("M476 354C486 360 494 364 502 367M454 370C468 374 480 376 492 377M462 390C474 391 484 390 494 388", 3.2);
  // Epaulettes and collar.
  const fringe = (xs: readonly Pt[]): string => xs.map(([x, y]) => inked(ellipse(x, y, 5, 9), GOLD, 3.4)).join("");
  out += fringe([[362, 324], [373, 325], [384, 324]]) + inked("M348 318C348 298 378 282 410 282C424 284 426 294 416 304C398 314 370 322 348 318Z", GOLD, 5.4) + flat("M360 308C368 296 390 288 408 288L406 294C390 294 374 302 366 312Z", GOLD_LIGHT);
  out += fringe([[556, 316], [568, 318], [580, 318], [592, 316]]) + inked("M526 288C536 272 584 274 602 296C606 306 598 312 586 312C562 312 536 308 526 296Z", GOLD, 5.4) + flat("M538 286C552 278 578 282 592 296L586 298C572 290 554 286 542 292Z", GOLD_LIGHT);
  out += inked("M430 236L508 236L508 270L430 270Z", SKIN_SHADE, 5) + inked("M414 256C444 268 496 266 524 250L518 290C492 302 446 302 420 294Z", GOLD, 5.4) + flat("M494 262L522 253L516 289L490 297Z", GOLD_SHADE) + stroke("M418 268C446 278 494 276 520 264", GOLD_LIGHT, 4);
  return out + headToUs();
}

/** The arm that holds a door behind him, over the head of whoever comes through it: his limbs are too long (doorman.ts). */
export function overheadArm(): string {
  const sleeve = "M361 338L226 136C217 122 206 118 190 113L76 77L92 28L230 75C250 82 260 90 268 102L407 306Z";
  return inked(sleeve, RED, 5.6) + flat("M361 338L226 136C217 122 206 118 190 113L76 77L80 64L196 100C214 106 226 114 234 126L372 330Z", RED_SHADE) + flat("M94 34L228 80C244 86 252 92 259 104L330 208L324 212L252 108C246 98 238 92 226 88L92 42Z", RED_LIGHT) + line("M250 128C240 118 232 112 220 108", 3.4) + `<g transform="translate(66 50) rotate(6) scale(-.75 .75) translate(-1010 -362)">${onADoor()}</g>`;
}

/** His head turned to screen-left: both his eyes, his smile, his cap on the back of his curls. */
function headToUs(): string {
  let out = inked("M376 140C368 176 372 214 390 236C408 256 442 266 474 258C508 248 530 218 534 180C538 140 520 104 484 92L400 98Z", SKIN);
  out += flat("M533 184C529 218 507 247 474 257C446 264 418 258 400 246C430 252 462 244 484 224C500 208 508 190 512 170Z", SKIN_SHADE);
  out += line("M396 222C404 248 446 252 464 216", 4.6) + line("M458 214C463 212 467 214 470 219", 3.4);
  out += flat("M398 190C404 170 432 164 448 180C448 194 434 206 418 206C406 204 400 198 398 190Z", INK) + flat("M406 189C412 175 430 172 440 181C439 191 430 199 418 199C411 198 407 194 406 189Z", EYE);
  out += flat("M373 172C378 164 388 168 390 180C391 192 388 202 383 204C376 200 372 186 373 172Z", INK) + flat("M377 177C380 172 385 175 386 183C386 191 384 196 382 197C379 194 377 186 377 177Z", EYE);
  out += stroke("M400 160C414 148 432 148 446 156", HAIR_SHADE, 6) + stroke("M374 154L386 158", HAIR_SHADE, 5) + inked("M394 196C386 202 380 212 386 217C394 222 402 220 406 215", "#f0b9ae", 3.8);
  out += [[440, 214], [451, 210], [450, 221]].map(([x, y]) => flat(ellipse(x!, y!, 2.7, 2.7), FRECKLE)).join("");
  out += inked("M494 196C486 180 482 166 470 154C450 150 436 138 432 118C448 92 486 84 510 100C536 116 546 150 534 190C526 210 504 212 494 196Z", HAIR) + flat("M534 188C526 208 508 210 497 197L500 180C518 174 524 140 512 104C534 118 545 150 534 188Z", HAIR_SHADE);
  out += inked("M492 188C490 172 508 164 517 174C524 186 516 206 504 210C496 208 492 200 492 188Z", SKIN, 5) + stroke("M500 190C500 180 508 176 511 182C512 190 508 198 504 200", SKIN_SHADE, 4);
  out += inked("M446 146C462 160 478 164 500 162C500 140 490 118 468 112C446 110 434 128 446 146Z", LOCK, 5.4) + stroke("M452 130C462 124 474 130 482 142", LOCK_LIGHT, 5);
  out += inked("M438 138C420 128 398 130 384 138C390 146 386 156 376 156C358 154 348 132 356 114C368 92 398 84 424 92C446 98 452 122 438 138Z", LOCK, 5.4) + stroke("M368 116C382 102 404 100 422 108", LOCK_LIGHT, 5) + line("M384 138C376 132 368 136 370 144", 3.4);
  out += `<g transform="translate(454 74) rotate(4)">${inked("M-64 -22L-58 24C-34 38 36 38 60 24L64 -22Z", RED) + flat("M24 -14L63 -20L59 24C50 30 36 33 22 34Z", RED_SHADE) + inked(ellipse(0, -22, 64, 18), RED_LIGHT, 5) + stroke(ellipse(0, -22, 60, 15), GOLD, 4) + stroke("M-59 18C-34 32 36 32 61 18", INK, 14) + stroke("M-59 18C-34 32 36 32 61 18", GOLD, 8)}${inked(ellipse(-46, 10, 14, 17), GOLD, 5) + flat(ellipse(-51, 4, 4, 5), GOLD_LIGHT) + keyhole(-46, 10, 7)}</g>`;
  return out;
}

/**
 * Him for the pages with no 3D and the story's own pictures, in their hand (2026-12-22): a still of his 3D figure stood
 * among the painted people as if from another game. His feet are in the middle of the box, which is 212 high.
 */
export const DOORMAN_DRAWN = { box: "0 0 200 212", body: `<g transform="scale(.25) translate(-78 -28)">${doormanToUs()}</g>` } as const;

/** The Doorman with his hand on a door before him. */
export const doormanHolding = (): string => doorman(standing(), holding());

/** The light on the floor where the Porter stood, down the picture: at the next doorway's lamp, at his own door's, and past the edge of that one's light. */
const LIT: readonly number[] = [772, 800, 836, 868, 900, 918, 941];
const LIT_LEFT = ["#c0f6d4", "#a2e3c2", "#8dccb7", "#72b5a6", "#6eb2a6", "#69ada1", "#69ada3"], LIT_RIGHT = ["#c4f6d6", "#aeeaca", "#a0e2c3", "#90d6bc", "#88ccb5", "#74b9a4", "#74b8a4"], LIT_EDGE = ["#c7f8d7", "#c7f8d7", "#c7f8d7", "#c0f5d3", "#aeedca", "#7abda7", "#7bbfa6"];

/** That floor in columns, as the painting's own light falls on it. */
function litFloor(): string {
  const mixed = (a: string, b: string, t: number): string => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("")}`;
  const column = (id: string, x: number, w: number, inks: readonly string[]): string =>
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${LIT[0]}" x2="0" y2="941">${inks.map((ink, i) => `<stop offset="${n(((LIT[i]! - LIT[0]!) / (941 - LIT[0]!)) * 100)}%" stop-color="${ink}"/>`).join("")}</linearGradient>${flat(box(x, 735, w, 206), `url(#${id})`)}`;
  const across = 8, w = (805 - 602) / across;
  return Array.from({ length: across }, (_, i) => column(`lit-${i}`, 602 + i * w, w + 1.6, LIT_LEFT.map((ink, k) => mixed(ink, LIT_RIGHT[k]!, i / (across - 1))))).join("") + column("lit-edge", 805, 27, LIT_EDGE);
}

/** The block where the Porter stood in the opening's painting, all of it: the wall, the next doorway, the leaf he held, the floor. Every edge runs on from the painting's own. */
export function whereThePorterStood(): string {
  let out = litFloor();
  // The wall's foot, its two lamps, and the floor's edge under it.
  out += stroke("M600 755.4H652", "#4a8f7c", 2) + flat(poly([[602, 672], [745, 720], [839, 751], [839, 819], [745, 786], [602, 733]]), "#3a8870") + stroke("M600 737L745 790.2L832 822.6", "#7cc1ac", 4) + stroke("M603 733.6L745 786L833 818", "#054836", 5);
  out += flat("M602 679L640 692Q648 695 647 703L644 730Q642 738 634 736L602 725Z", GLOW) + flat("M602 685.4L633 696.6Q639 699 638.4 705L636 725Q635 731 629 729.4L602 719.6Z", LAMP);
  out += flat("M839 757L808 747.6Q797 745 797 756L796 790Q796 799 805 802L839 813Z", GLOW) + flat("M841 769L812 759.6Q805 758 805 766L804 787Q804 793.6 811 796L841 806Z", LAMP);
  // The next cell's doorway: its frame, the dark in it, and the wall over it.
  out += flat(poly([[640, 122], [712, 70], [800, 46], [812, 70], [760, 90]]), TILE_HIGH) + stroke("M709.5 60V90", JOINT, 2.6);
  out += flat(poly([[606, 142], [760, 62], [760, 96], [606, 171]]), LINTEL) + flat(poly([[596, 176], [760, 96], [760, 130], [597, 196]]), SOFFIT) + flat(poly([[593, 197], [614, 188], [760, 126], [760, 723], [593, 671]]), DARK);
  out += line("M606 142.5L760 62", 3.6) + line("M606 168.5L760 93", 3.6) + stroke("M596 671L748 723", INK, 4);
  out += flat(box(577, 425, 16, 112), JAMB) + flat(box(571.5, 425, 5.5, 112), INK);
  // Its far post, and the tiles from there to the leaf.
  out += flat(poly([[748, 40], [812, 62], [874, 100], [874, 226], [866.5, 240], [860, 256], [860, 292], [852, 304], [840, 306], [839, 751], [748, 721]]), TILE) + flat(poly([[748, 40], [812, 62], [874, 100], [874, 226], [866.5, 226], [748, 226]]), "#6cbcbd");
  out += flat(poly([[840, 306], [874, 300], [874, 440], [840, 440]]), "#6cbcbd") + flat(poly([[866.5, 226], [874, 226], [874, 300], [840, 306], [852, 304], [860, 292], [860, 256], [866.5, 240]]), "#6cbcbd");
  out += stroke("M787 52V734M840 60V440", JOINT_UP, 2.4) + stroke("M748 268L874 217M748 292L874 278M748 366L874 342M748 436L874 428", JOINT_UP, 2.2) + stroke("M748 270.4L874 219.4M748 294.4L874 280.4M748 368.4L874 344.4M748 438.4L874 430.4", JOINT_LIGHT, 1.6);
  for (const [y, slope] of [[514.6, 0.09], [601.6, 0.15], [682, 0.18]] as const) out += flat(band([839, y], slope, 748, 839, 2.8), JOINT) + flat(band([839, y + 2.8], slope, 748, 839, 2.2), JOINT_LIGHT);
  out += flat(band([839, 750.6], 0.33, 748, 839, 4), "#0b5744");
  out += flat(poly([[716, 90], [748, 74], [748, 724], [716, 714]]), "#5480a3") + flat(poly([[708, 124], [716, 120], [716, 714], [708, 711]]), "#2e5d72") + line("M716 90V714M748 74V724", 3.6);
  // The leaf of his cell's door, and the post past it.
  out += flat(box(881, 316, 37.6, 152), "#638eaf") + flat(box(923, 316, 132, 130), "#4b7599") + flat(box(1016, 268, 39, 60), "#4b7599") + flat(box(1059, 268, 21, 118), "#305e73") + flat(box(1080, 292, 9, 96), "#023629");
  return out + stroke("M878 310V470", INK, 6) + stroke("M920.6 312V430", INK, 4) + stroke("M1057 266V390", INK, 5);
}

/** His cell with nobody in it: the wall he sat against, his bunk with the dip he has made in it, the floor. */
export function emptyCell(): string {
  const wall: readonly Pt[] = [[605, 228], [700, 196], [748, 196], [748, 162], [1046, 162], [1046, 219], [1068, 227], [1166, 228], [1166, 312], [1190, 328], [1268, 328], [1268, 1510], [222, 1424], [222, 1000], [322, 1000], [322, 880], [334, 868], [334, 760], [376, 756], [376, 640], [400, 612], [486, 612], [486, 345], [572, 345], [605, 326]];
  let out = flat(poly(wall.map(([x, y]) => [x / 2 + 972, y / 2])), "#023629");
  out += flat(poly([[1084, 711], [1605, 753], [1605, 852], [1227, 787], [1084, 800]]), "#1f6056") + flat(poly([[1084, 711], [1605, 753], [1605, 786], [1084, 738]]), "#0b483a");
  out += inked("M1106 618H1120V716H1106Z", "#618cab", 5) + inked("M1552 680H1576V800H1552Z", "#6990a7", 5) + inked("M1546 798C1546 790 1582 790 1582 798V812C1582 822 1546 822 1546 812Z", "#6990a7", 5);
  out += inked("M1084 602L1605 662V694L1084 624Z", "#4f7c9d", 5) + flat("M1084 612L1605 675V694L1084 624Z", "#336073");
  out += inked("M1084 553C1170 546 1220 583 1330 592C1450 602 1500 566 1605 580V666L1084 607Z", "#e6e1d0", 5) + flat("M1084 577C1170 572 1230 606 1330 615C1450 626 1500 604 1605 622V664L1084 605Z", "#a3aca1");
  return out + line("M1180 568C1210 578 1240 592 1262 598M1500 588C1480 596 1450 604 1424 606", 3);
}

/**
 * "After you." "No, after you.": the Beast stands at his own door with his hand out to the block, and the Doorman, who
 * cannot say no to that, is on his way up it ahead of him (the coordinator, 2026-12-23, ADDENDUM-289: shown, not told).
 */
export const noAfterYou: Drawn = (painting, size, him) => {
  const k = 0.6;
  let out = laid(painting, size) + whereThePorterStood() + emptyCell();
  out += under(452, 770, 104, "#3b7d76") + `<g data-who="villain" transform="translate(${n(452 - 700 * k)} ${n(770 - 936 * k)}) scale(${k})">${doorman(stepping(), swung())}</g>`;
  return out + under(1290, 906, 250, "#0b483a") + him("idle", 1290, 905, 800, true);
};

/** The block at night, as the opening's third picture has it. */
const SKY = "#063244", FAR = "#0e424b", FLOOR_FAR = "#2b696a", FLOOR_BAND = "#34727a", FLOOR_LINE = "#235c62", FLOOR_MID = "#3f8482", FLOOR_NEAR = "#69a799", SHADOW = "#2c6967";
const WALL: readonly (readonly [x: number, ink: string])[] = [[1350, "#1b595e"], [1400, "#215f65"], [1420, "#27686e"], [1440, "#2d737b"], [1470, "#307f82"], [1492, "#378a8c"], [1512, "#45999a"]];
const WALL_LIGHT = "#7ed6a1", WALL_JOINT = "#1f676b", JOINT_NIGHT = "#54a6a5", WALL_FOOT = "#28716a", FOOT_EDGE = "#0a5145";
const LEAF = "#365f7a", LEAF_LIGHT = "#6b91ae", POST = "#2e586c", POST_LIGHT = "#44708d", HINGE = "#7393a2";

/** The block where the Porter walked, a little of it on each side of the Doorman. */
function behindHisBack(): string {
  let out = flat(poly([[1173, 490], [1222, 490], [1222, 548], [1173, 548]]), SKY) + flat(poly([[1173, 548], [1222, 548], [1222, 602], [1162, 602], [1166, 575]]), FAR);
  out += flat(poly([[1162, 602], [1216, 602], [1229, 613], [1238, 660], [1222, 664], [1222, 703], [1184, 703], [1184, 664], [1169, 660], [1169, 638], [1161, 632]]), FLOOR_FAR) + flat(box(1176, 664, 46, 13), FLOOR_BAND) + flat(box(1169, 648, 66, 1.4) + box(1176, 677, 46, 1.4), FLOOR_LINE);
  return out + flat(poly([[1216, 580], [1229, 586], [1229, 614], [1216, 606]]), "#0b4149") + flat(ellipse(1201, 698, 56, 6), "#22575b");
}

/** The Doorman from behind, on his way up the block with a hand on one more door. */
function doormanAway(): string {
  const inked = (d: string, fill: string, w = 4): string => flat(d, fill) + line(d, w);
  let out = "";
  // His legs, one before the other, and the heels of his shoes.
  out += inked("M1201 606L1217 606L1217 687L1206 687Z", BLACK_SHADE) + inked("M1204 684C1208 681 1215 681 1218 684L1220 692C1219 696 1205 696 1204 692Z", BLACK_SHADE) + stroke("M1214 610L1213.6 680", GOLD_SHADE, 2);
  out += inked("M1184 606L1202 606L1200 692L1187 692Z", BLACK) + inked("M1185 689C1190 685 1198 685 1202 689L1204 699C1202 704 1185 704 1183 699Z", BLACK) + flat("M1187 698H1200V701C1196 702 1190 702 1187 701Z", INK) + stroke("M1187.6 610L1190 686", GOLD, 2.4);
  // The arm at his side, with his keys.
  out += `<g transform="translate(1169 643) scale(.34)">${keys(0, 0)}</g>`;
  out += inked("M1180 549C1170 556 1164 580 1162 609L1177 611C1178 597 1181 586 1185 575Z", RED) + inked("M1162 607L1178 609L1177 617L1161.5 615Z", GOLD, 3) + inked("M1163 617L1177 618C1181 625 1180 634 1175 638C1167 640 1162 631 1163 617Z", GLOVE, 3.4) + line("M1171 637C1173 632 1173 628 1172 625", 2);
  // His jacket, its tails, its buttons.
  out += inked("M1184 594L1217 594L1221 616C1210 620 1190 620 1180 616Z", RED);
  out += inked("M1200 541C1188 541 1179 544 1176 550C1173 562 1180 584 1183 598L1218 598C1221 584 1228 562 1225 550C1222 544 1212 541 1200 541Z", RED) + flat("M1225 551C1228 562 1221 584 1217.6 596L1208 596C1213 580 1216 562 1214 545C1220 546 1224 548 1225 551Z", RED_SHADE) + line("M1200 546V592", 2);
  out += inked("M1187 594C1179 612 1171 632 1167 655C1184 642 1198 620 1200 594Z", WINE) + inked("M1201 594C1203 620 1217 642 1233 653C1230 632 1223 612 1215 594Z", WINE) + flat("M1215 596C1222 612 1228 630 1231 649C1224 634 1214 614 1209 596Z", WINE_SHADE) + flat("M1200 596C1197 616 1187 634 1173 648C1184 632 1192 614 1194 596Z", WINE_SHADE);
  for (const x of [1193.5, 1208.5]) out += inked(ellipse(x, 598, 4, 4), GOLD, 2.4);
  // The arm that holds the door.
  out += inked("M1219 549C1230 555 1240 566 1251 568L1264 568L1264 588L1244 589C1234 588 1226 583 1219 575Z", RED) + flat("M1222 574C1230 582 1238 586 1246 586L1262 585.5L1262 580C1246 582 1232 576 1222 568Z", RED_SHADE);
  out += inked("M1262 566L1272 566L1273 590L1263 590Z", GOLD, 3) + inked("M1273 569C1275 562 1279 559 1284 562L1291 563C1295 564 1296 569 1293 570C1297 572 1297 576 1293 577.4C1296 581 1293 586 1288 586L1274 587Z", GLOVE, 3.4) + line("M1293 570L1285 570M1293 577.4L1285 577.4", 2);
  for (const x of [1179, 1222]) out += inked(ellipse(x, 550, 9.5, 5.5), GOLD, 3.4) + stroke(`M${x - 5} 548.4C${x - 2} 546.6 ${x + 2} 546.6 ${x + 5} 548.4`, GOLD_LIGHT, 1.8);
  // His head from behind: the back of his hair, an ear, the lock over his brow, his cap.
  out += inked("M1190 520H1211V535H1190Z", SKIN_SHADE, 3) + inked("M1187 530C1194 534 1207 534 1214 530L1212.6 542C1206 545 1195 545 1188.4 542Z", GOLD, 3.4) + stroke("M1190 534.6C1196 537 1205 537 1211 534.6", GOLD_LIGHT, 1.8);
  for (const x of [1178.6, 1221.4]) out += inked(ellipse(x, 511, 4.4, 6.4), SKIN, 3);
  out += inked("M1217 504C1227 501 1232 494 1229 487C1226 480 1214 480 1211 487Z", LOCK, 3.4) + stroke("M1216 487C1220 484 1225 486 1225 490", LOCK_LIGHT, 2);
  out += inked("M1179 505C1178 515 1183 522 1190 525C1196 527.4 1204 527.4 1210 525C1217 522 1222 515 1221 505C1221 492 1212 483 1200 483C1188 483 1179 492 1179 505Z", HAIR) + flat("M1181 506C1180.6 514 1184.6 520.6 1190 523.4L1194 524.6C1187 514 1186 498 1193 486.4C1186 489.6 1181 497 1181 506Z", HAIR_SHADE);
  out += `<g transform="translate(1202.6 478) rotate(6)">${inked("M-17.6 -6C-11 -9 11 -9 17.6 -6L17 5.4C10 9 -10 9 -17 5.4Z", RED) + flat("M7 -7L16.4 -4.8L15.8 4.8C13 6.2 10 6.8 7 7Z", RED_SHADE) + stroke("M-17 -4C-10 -1.6 10 -1.6 17 -4", GOLD, 2.2) + stroke("M-16.6 4.6C-10 8.2 10 8.2 16.6 4.6", GOLD, 3)}</g>`;
  return out;
}

/** The door the Doorman holds, open on a dark cell, and the wall past it: where the giant stood in the painting. */
function cellLetOut(): string {
  const wall = poly([[1436, 480], [1346, 480], [1346, 472], [1352, 463], [1361, 452], [1380, 440], [1400, 430], [1425, 424.5], [1450, 430], [1456, 434.6], [1475, 424.6], [1506.4, 408.4], [1506.4, 685], [1492, 683], [1436, 676]]);
  let out = `<defs><linearGradient id="block-wall" gradientUnits="userSpaceOnUse" x1="1350" y1="0" x2="1512" y2="0">${WALL.map(([at, ink]) => `<stop offset="${n((at - 1350) / 1.62)}%" stop-color="${ink}"/>`).join("")}</linearGradient><linearGradient id="block-light" gradientUnits="userSpaceOnUse" x1="0" y1="605" x2="0" y2="690"><stop offset="0" stop-color="${WALL_LIGHT}" stop-opacity="0"/><stop offset="1" stop-color="${WALL_LIGHT}" stop-opacity=".9"/></linearGradient></defs>`;
  out += flat(wall, "url(#block-wall)") + flat(wall, "url(#block-light)");
  // The tiles' joints, on from the painting's own.
  for (const [y, from, slope] of [[471.4, 1508, -0.39], [552.2, 1508, -0.1], [616.6, 1508, 0.11]] as const) out += flat(band([from, y + 1.4], slope, 1436, from, 1.8), JOINT_NIGHT) + flat(band([from, y - 1.4], slope, 1436, from, 2.8), WALL_JOINT);
  out += flat(band([1456, 432], -0.53, 1436, 1456, 2.8), WALL_JOINT) + flat(poly([[1472.8, 425], [1475.2, 424], [1475.2, 679], [1472.8, 678]]) + poly([[1506.4, 409], [1508.8, 408], [1508.8, 686], [1506.4, 685.6]]), WALL_JOINT);
  // The foot of the wall.
  out += flat(poly([[1436, 671], [1492, 684], [1492, 729], [1467, 718], [1436, 705]]), WALL_FOOT) + flat(poly([[1436, 669.6], [1492, 682], [1492, 685], [1436, 673]]), FOOT_EDGE) + flat(poly([[1436, 702.6], [1467, 714.6], [1493, 726.4], [1493, 729.6], [1467, 718], [1436, 706]]), FOOT_EDGE);
  // The floor before the doorway.
  out += flat(poly([[1350, 685], [1417, 700], [1417, 719], [1390, 717], [1360, 709], [1350, 700]]), FLOOR_NEAR) + flat(poly([[1417, 700], [1440, 706], [1466, 718], [1488, 727], [1470, 721], [1440, 720], [1417, 719]]), FLOOR_MID);
  // The doorway: the dark in it, its lintel, its posts, and the leaf's side of it.
  out += flat(poly([[1350, 482], [1433, 434], [1433, 704], [1350, 686]]), INK) + flat(poly([[1350, 482], [1433, 434], [1433, 446], [1350, 492]]), "#1d4655");
  out += inked(poly([[1341, 475], [1442, 416], [1442, 430], [1350, 483], [1341, 486]]), POST_LIGHT, 3.4) + inked(poly([[1433, 435], [1442, 430], [1442, 707], [1433, 704.6]]), POST_LIGHT, 3.4) + inked(poly([[1341, 484], [1350, 482], [1350, 566], [1341, 566]]), POST, 3) + flat(poly([[1342.6, 556], [1348.4, 556], [1348.4, 572], [1342.6, 572]]), POST);
  out += flat(poly([[1326, 474], [1339.6, 478], [1339.6, 562], [1332.4, 562], [1332.4, 502], [1326, 500]]), LEAF) + stroke("M1322 472.6L1339 478", LEAF_LIGHT, 3) + stroke("M1322 469L1341 474.6", INK, 3) + flat(poly([[1325.4, 502], [1332.4, 503.4], [1332.4, 556.8], [1325.4, 555.8]]), INK) + inked(box(1337.4, 500, 7.4, 23), HINGE, 2.6);
  return out;
}

/** Where The Grey Man stands, a step out of the cell. */
const OUT = { x: 1396, y: 707, k: 0.8 } as const;

/** The painting with the Doorman on his way up the block, and The Grey Man out of the door he holds. */
export function greyManLetOut(painting: string, { w, h }: { readonly w: number; readonly h: number }): string {
  return (
    `<image href="${painting}" width="${w}" height="${h}"/>${behindHisBack()}<g data-who="villain">${doormanAway()}</g>${cellLetOut()}${flat(ellipse(OUT.x + 6, OUT.y + 1, 50, 7), SHADOW)}` +
    `<g data-who="boss-1" transform="translate(${OUT.x} ${OUT.y}) scale(${OUT.k})">${greyMan(1.6)}</g>`
  );
}
