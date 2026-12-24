import type { Pt } from "../lines.ts";
import { box, ellipse, flat, n, stroke } from "../lines.ts";

// The Doorman in the hand of the story's paintings (2026-12-22), as the fight shows him (doorman.ts).

export const INK = "#023627";

const RED = "#aa1f3f", RED_SHADE = "#781737", RED_LIGHT = "#c63b56", WINE = "#6b1637", WINE_SHADE = "#4a1230";
const GOLD = "#e8ad3f", GOLD_SHADE = "#b07a2c", GOLD_LIGHT = "#f8d97c";
const BLACK = "#22304a", BLACK_SHADE = "#172238", SHINE = "#8ea6cf";
const GLOVE = "#f1f1ee", GLOVE_SHADE = "#c9d3d6";
const SKIN = "#ecd3cf", SKIN_SHADE = "#cba7b2", FRECKLE = "#b0453f";
const HAIR = "#a92a2c", HAIR_SHADE = "#7c1c2b", LOCK = "#e4502d", LOCK_LIGHT = "#f47a45", EYE = "#86f6f4";

const line = (d: string, w = 3.4): string => stroke(d, INK, w);
const inked = (d: string, fill: string, w = 6): string => flat(d, fill) + line(d, w);

/** His keys, on the ring in the hand behind his back. */
function keys(x: number, y: number): string {
  const r = 25;
  const key = (tilt: number): string =>
    `<g transform="rotate(${tilt}) translate(0 ${r})">${inked(`${ellipse(0, 9, 9, 9)}M-3.6 17H3.6V56H-3.6ZM3.6 38H13V44H3.6ZM3.6 48H11V54H3.6Z`, GOLD, 4.6)}${flat(`${ellipse(0, 9, 9, 9)}M-3.6 17H3.6V56H-3.6ZM3.6 38H13V44H3.6ZM3.6 48H11V54H3.6Z`, GOLD)}${flat(ellipse(0, 9, 3.4, 3.4), INK)}</g>`;
  return `<g transform="translate(${x} ${y})">${stroke(ellipse(0, 0, r, r), INK, 12) + stroke(ellipse(0, 0, r, r), GOLD, 6) + stroke(`M${-r * 0.7} ${-r * 0.7}A${r} ${r} 0 0 1 ${r * 0.5} ${-r * 0.86}`, GOLD_LIGHT, 2.4)}${key(24)}${key(-22)}${key(2)}</g>`;
}

/** A keyhole, as on his badge and his buttons. */
const keyhole = (x: number, y: number, r: number): string => flat(`${ellipse(x, y - r * 0.4, r * 0.62, r * 0.62)}M${n(x - r * 0.3)} ${n(y)}L${n(x + r * 0.3)} ${n(y)}L${n(x + r * 0.55)} ${n(y + r)}L${n(x - r * 0.55)} ${n(y + r)}Z`, INK);

/** His hand held out ("After you."). */
function heldOut(): string {
  let out = inked("M392 312C366 326 352 356 340 396C332 426 324 452 312 464C290 470 250 466 214 462L210 504C250 514 300 516 324 506C346 492 362 462 374 430C388 396 402 362 408 336Z", RED) + flat("M210 490C252 500 298 500 318 490C340 474 356 440 368 408C378 380 392 354 406 340C402 362 388 396 374 430C362 462 346 492 324 506C300 516 250 514 210 504Z", RED_SHADE) + flat("M376 338C362 356 354 382 346 408L340 406C348 376 358 348 374 334Z", RED_LIGHT);
  out += inked("M184 454L212 458L208 508L180 504Z", GOLD, 5) + flat("M181 494L209 498L208 508L180 504Z", GOLD_SHADE);
  out += inked("M182 460C170 452 156 446 146 436C138 424 122 418 118 428C116 438 126 444 132 452C120 446 104 444 98 450C92 458 100 464 110 468C98 466 86 470 86 478C87 486 98 488 110 488C102 490 96 496 100 502C106 508 122 506 136 502C152 508 170 508 180 502Z", GLOVE, 5.4) + flat("M100 500C108 506 122 505 136 501C152 507 170 507 180 502L181 486C160 494 130 494 112 490C104 492 99 496 100 500Z", GLOVE_SHADE) + line("M110 468C122 470 132 470 142 468M110 488C122 488 132 487 142 484", 3.2);
  return out;
}

/** The Doorman from the front, turned to screen-left, as his figure stands (doorman.ts): one hand on his heart, the other held out. */
function doormanToUs(): string {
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
  out += heldOut();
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
