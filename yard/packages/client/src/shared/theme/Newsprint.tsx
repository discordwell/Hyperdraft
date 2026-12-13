const press = `
[data-edition=classic] :is([data-region=backdrop], [data-asset]) {
  filter: grayscale(1) brightness(1.34) url(#press-ink);
}
[data-edition=classic] :is([data-region=backdrop], [data-whole-picture])::after {
  content: ''; position:absolute; inset:0; pointer-events:none; mix-blend-mode:overlay;
  background:radial-gradient(circle,#000 0.8px,transparent 1.1px) 0 0/4px 4px,
    radial-gradient(circle,#000 0.8px,transparent 1.1px) 2px 2px/4px 4px;
}
[data-edition=classic] [data-region=title] [data-picture-figure] { display:none }
[data-edition=classic] [data-region=title] [data-whole-picture] { height:100%; width:100%; background:#080808 }
[data-edition=classic] [data-region=title] > .col { background:#101011f5!important; border-right:4px double #fff!important }
[data-edition=classic] [data-region=title] h1 { color:#fff; transform:skew(-6deg); text-shadow:3px 3px #111,4px 4px #eee }
[data-edition=classic] [data-region=title] .spot { color:#efe9d9 }
[data-edition=classic] [data-region=title] button:is([data-selected=true],.spot-fill) { background:#f6f2e7; color:#101010; border-color:#fff!important }
[aria-label=edition] button { flex:auto; padding:6px 8px; white-space:nowrap; text-transform:uppercase }
`;

export function Newsprint() {
  return <>
    <style>{press}</style>
    <svg width="0" height="0" aria-hidden="true" style={{position:"absolute"}}>
      <filter id="press-ink" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues=".02 .045 .16 .29 .45 .67 .83 .93 .98 1" />
          <feFuncG type="discrete" tableValues=".02 .045 .16 .29 .45 .67 .83 .93 .98 1" />
          <feFuncB type="discrete" tableValues=".02 .045 .16 .29 .45 .67 .83 .93 .98 1" />
        </feComponentTransfer>
      </filter>
    </svg>
  </>;
}

export function CoverInk() {
  return <svg aria-hidden="true" viewBox="0 0 720 800" preserveAspectRatio="xMaxYMax meet"
    style={{position:"absolute",right:0,bottom:0,height:"96%",maxWidth:"70%",pointerEvents:"none"}}>
    <defs>
      <pattern id="hatch" width="5" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <path d="M0 0V8" stroke="#080808" strokeWidth="3" />
      </pattern>
    </defs>
    <g fill="#080808" stroke="#fff" strokeWidth="5" strokeLinejoin="round">
      <path d="M32 820 101 627Q124 568 229 524L195 439 332 405 531 355 664 407 605 494Q714 512 772 594V820Z" />
      <path d="M291 231 556 226 524 377 546 441 383 615 334 506 274 501 249 477 254 446 234 432 245 417 225 410 234 386 192 375 258 303Z" />
      <path d="M217 263 273 83Q285 43 316 56L391 70 520 48Q548 50 557 97L601 272Z" />
      <path d="M74 327Q95 284 266 254Q471 202 674 247Q603 299 374 313Q138 344 74 327Z" />
    </g>
    <g fill="#fff">
      <path d="M286 81 341 102 392 78 320 63 300 66ZM247 201Q384 163 565 181L575 217Q408 206 236 242Z" />
      <path d="M457 72 520 57 538 66 556 141 518 80 483 149 496 76Z M105 315Q329 228 611 244Q357 239 105 315Z" />
      <path d="M265 309 342 307 303 319 271 316 241 358Z M269 338 305 330 297 343 286 344 289 335 284 344Z" />
      <path d="M262 345 270 367 259 379 205 371 247 359 218 371 256 370Z M279 362 362 332 309 377 288 399 320 390 266 408 237 401 246 386 262 385Z" />
      <path d="M236 423 308 412 326 419 296 418 251 431Z M264 440 290 435 267 448 259 472 295 490 337 474 322 495 275 492 257 472Z" />
      <path d="M410 323Q465 270 458 334L431 372 403 376 427 363 446 320 436 308Z M410 340 434 321 417 355Z" />
      <path d="M357 428 404 386 382 431 347 468Z M364 492 476 405 396 507 389 553Z" />
      <path d="M208 447 237 442 281 548 347 686 228 554 252 548Z M113 613 187 568 225 563 137 612 62 779Z" />
      <path d="M332 509 367 565 349 593 312 531Z M384 575 482 462 417 586 398 624Z M362 618 375 610 385 650 369 755 367 660Z" />
      <path d="M381 727 532 378 631 408 511 409 549 437 479 503Z M401 745 593 504 682 553 572 535Z M649 610 573 683 690 622 612 711 706 649 694 684 719 642 720 580Z" />
      <path d="M184 587 264 626 231 642 337 776 188 637 232 626Z" />
    </g>
    <path fill="url(#hatch)" d="M250 186 381 152 349 230 233 246Z M264 449 361 418 317 500 258 475Z M410 739 611 475 682 548Z M104 671 200 564 230 571Z" />
    <path fill="#080808" d="M244 404 300 385 262 407Z M260 330 322 311 338 315 284 330Z" />
  </svg>;
}
