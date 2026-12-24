import { n, stroke } from "../lines.ts";

// People cut out of the story's paintings along their own ink line, to stand in a picture that has no painting of its
// own (2026-12-23): no picture can be painted now, and two of a page's people drawn by two hands read as two games.
// Each outline is in its painting's own measure (1672 by 941).

const INK = "#04332e";

/** Somebody of a painting: the painting's name in the art run, and his outline in it. */
export type CutOut = { readonly painting: string; readonly d: string };

/** Ruth with the book open before her, looking up to screen-right, down to the book's foot (`panel.act1_close`). */
export const RUTH_READING: CutOut = {
  painting: "panel.act1_close",
  d: "M132.3 501.3L152.3 501.7L160 504L167.3 503.7L179 507L189.3 506.7L193.3 507.7L198.3 510L204.3 514.7L212 522.3L213.3 524.7L215 534.3L214.7 538.3L212.3 546L212.7 553.3L210.7 559.7L210.7 565.3L212.7 572L213.7 579.7L218.3 588L219.7 593L219.7 597.3L220.7 600L219.7 611.3L217.7 618.7L211.3 630.7L206.7 635L199.7 637L196 639L194 641L192.3 645.3L195.3 651L197.3 652.7L199.7 653.3L217.3 671L221.3 680L224.3 683L228.7 692L232.3 697L238.7 709L239.7 713L239 717.3L241.7 725.7L244.3 730L248 733L252.7 734L257 736L261.7 740.3L265 741L268.7 739.7L277.3 733.3L289.3 726.3L297.7 722.7L302 718.3L307.3 714.7L317.7 709.7L323.3 705.3L329.3 703.3L334.7 704.3L339 707.3L350.3 719.7L352 722.7L352 729L349 735.7L350 741.7L348.7 747.3L343.3 753L341.3 757.7L341.3 760L343.7 764.7L345.7 771.3L345.7 774.3L343.7 783L344.7 793.3L343 798.3L338 803.3L332 806.7L329 809.3L303 826.3L248.7 858.3L239.3 863.7L234 865L222.7 864L211 861.3L207.7 861.7L204.7 861L149 839L112.3 830.7L94 825L78.3 824.7L74.3 823.7L60.3 823.7L52.3 821.7L49 819.7L44.3 819.7L32.3 816.7L26.3 811L23.7 804.7L21.7 796.7L21.7 789.3L24.7 776.3L31 761.3L32.7 759L41 738.3L42.7 736L43 732L42 729.7L39.7 727.3L30.3 725L26.3 721L25.7 719.3L25 716.3L25.7 712.3L26.3 710.7L30 707L31 704.7L31 702L28.3 696L23.7 688.7L21 679.3L20.7 674.3L21.7 671L20.7 668.3L20.7 664L23 655L27 646L31 640L34 636L42.7 627.3L51.7 621.7L61 618.7L64.7 614.7L64.7 609.7L59 599.3L55.7 588L55.7 572.3L59 559L63.3 549.7L69 540L73 535L89.7 519.3L92 515L97.7 509.3L103 507.7L108.7 508.7L115.7 506.7L118 505L122 503.7Z",
};

/** `who` out of the painting at `href`, moved to (`x`, `y`) at `k` times its size, the other way round when `turned`; `id` keeps two of one picture apart. */
export const cutOut = (who: CutOut, href: string, id: string, x: number, y: number, k: number, turned = false): string =>
  `<defs><clipPath id="${id}"><path d="${who.d}" clip-rule="evenodd"/></clipPath></defs><g transform="translate(${n(x)} ${n(y)}) scale(${turned ? -k : k} ${k})"><g clip-path="url(#${id})"><image href="${href}" width="1672" height="941"/></g>${stroke(who.d, INK, 4)}</g>`;
