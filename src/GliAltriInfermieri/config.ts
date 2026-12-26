import aghiCaptions from "./aghi.captions.json";
import mounjaroCaptions from "./mounjaro.captions.json";
import febbreCaptions from "./febbre.captions.json";
import ozonoCaptions from "./ozono.captions.json";
import OT from "./ozono.timing.json";
import cortisoloCaptions from "./cortisolo.captions.json";
import veneCaptions from "./vene.captions.json";
import disinfCaptions from "./disinf.captions.json";
import papCaptions from "./pap.captions.json";
import esamiCaptions from "./esami.captions.json";
import { FPS } from "./brand";

export type Word = { t: number; text: string; style: "white" | "lime" | "red" };
export type CaptionGroup = { start: number; end: number; words: Word[] };

export type HookLine = { text: string; kind: "small" | "big"; color?: "white" | "lime"; dot?: boolean };

export type Sticker = (
  | { kind: "img"; src: string; from: number; to: number; w: number; rot?: number; xAt?: number; wrong?: boolean }
  | { kind: "photo"; src: string; from: number; to: number; w: number; rot?: number }
  | { kind: "badge"; from: number; to: number; big: string }
  | { kind: "scale"; from: number; to: number; rows: { at: number; range: string; label: string; color: "lime" | "white" | "red" }[] }
) & { y?: number; h?: number; x?: number };

/** focus keyframe: zoom s onto point (x, y) of the frame at time t */
export type FocusKey = { t: number; x: number; y: number; s: number };

/** bw: false keeps the footage in colour (no grayscale, no speed lines) */
export type Flash = { from: number; to: number; num?: string; title: string[]; bw?: boolean };

/** f = first frame of the new framing; instant = lands on a hard cut, so no easing */
export type Zoom = { f: number; s: number; instant: boolean };

export type ReelConfig = {
  video: string;
  /** frames of the cut video */
  videoFrames: number;
  /** freeze the last frame for this long so the closing line can breathe */
  tail: number;
  captions: CaptionGroup[];
  /** vertical centre of captions, fraction of height (chest level, below every face) */
  captionY: number;
  hook: { from: number; to: number; y: number; lines: HookLine[]; hideCaptions: boolean; riserPeak?: number };
  stickers: Sticker[];
  stickerY: number;
  flashes: Flash[];
  zooms: Zoom[];
  /** close-up shots (face at the top edge): [firstFrame, endFrame) */
  closeups: [number, number][];
  slogan: { a: number; b: number; y: number };
  /** [from, to, y]: move captions out of the way (e.g. to the top while zoomed on the hands) */
  captionWindows?: [number, number, number][];
  focus?: FocusKey[];
  /** several separate zoom/pan moments */
  focusWindows?: FocusKey[][];
  /** moments where the picture slides in sideways (whip) with a swoosh */
  slides?: number[];
  /** where the focus point should sit on screen (fraction of height) */
  focusScreenY?: number;
};

/**
 * Scale changes sit exactly on the hard cuts of the footage (frame-accurate, instant),
 * plus quick punches on sentence starts that are well inside a shot.
 */
const buildZooms = (cuts: number[], mids: number[], big = 1.12): Zoom[] => {
  const pts: { f: number; instant: boolean }[] = [{ f: 0, instant: true }, ...cuts.map((f) => ({ f, instant: true }))];
  for (const t of mids) {
    const f = Math.round(t * FPS);
    if (cuts.every((c) => Math.abs(c - f) > 0.8 * FPS) && f > 0) pts.push({ f, instant: false });
  }
  pts.sort((a, b) => a.f - b.f);
  return pts.map((p, i) => ({ ...p, s: i % 2 === 0 ? 1.0 : big }));
};

export const CORTISOLO: ReelConfig = {
  video: "gai/cortisolo_cut.mp4",
  videoFrames: 1244,
  tail: 0.9,
  captions: cortisoloCaptions as CaptionGroup[],
  captionY: 0.735,
  stickerY: 0.585,
  hook: {
    from: 0.04,
    to: 3.18,
    y: 0.6,
    hideCaptions: true,
    riserPeak: 3.1,
    lines: [
      { text: "Il test che", kind: "small" },
      { text: "TUTTI", kind: "big" },
      { text: "SBAGLIANO", kind: "big", color: "lime", dot: true },
    ],
  },
  stickers: [
    { kind: "img", src: "gai/img/kit.png", from: 3.6, to: 5.22, w: 600, rot: -4 },
    { kind: "photo", src: "gai/img/casa.jpg", from: 7.4, to: 9.7, w: 540, rot: 3 },
    { kind: "img", src: "gai/img/provette.png", from: 11.06, to: 12.9, w: 600, rot: -3 },
    { kind: "img", src: "gai/img/orologio.png", from: 12.92, to: 14.25, w: 330, rot: 4 },
    { kind: "img", src: "gai/img/orologio.png", from: 21.8, to: 24.5, w: 330, rot: -4 },
    { kind: "img", src: "gai/img/frigo.png", from: 26.24, to: 27.9, w: 520, rot: 3 },
    { kind: "img", src: "gai/img/provettina.png", from: 29.82, to: 31.62, w: 560, rot: -3 },
    { kind: "badge", from: 35.55, to: 37.38, big: "30 MIN PRIMA" },
    { kind: "img", src: "gai/img/spazzolino.png", from: 37.4, to: 38.32, w: 640, rot: -8, xAt: 37.55 },
    { kind: "img", src: "gai/img/panino.png", from: 38.36, to: 39.12, w: 460, rot: 4, xAt: 38.5 },
    { kind: "img", src: "gai/img/bicchiere.png", from: 39.14, to: 39.77, w: 260, rot: -4, xAt: 39.28 },
    { kind: "img", src: "gai/img/sigaretta.png", from: 39.8, to: 40.66, w: 640, rot: -6, xAt: 39.96 },
  ],
  flashes: [{ from: 27.92, to: 29.8, title: ["ERRORI", "COMUNI"] }],
  zooms: buildZooms(
    [233, 342, 499, 588, 670, 829, 1039, 1137, 1177],
    [3.2, 29.82, 37.4, 38.36, 39.14, 39.8, 40.72, 45.82],
  ),
  closeups: [],
  slogan: { a: 47.58, b: 49.06, y: 0.68 },
};

export const AGHI: ReelConfig = {
  video: "gai/aghi_cut.mp4",
  videoFrames: 1078,
  tail: 0.9,
  captions: aghiCaptions as CaptionGroup[],
  captionY: 0.72,
  stickerY: 0.53,
  hook: {
    from: 0.04,
    to: 4.6,
    y: 0.555,
    hideCaptions: false,
    lines: [
      { text: "Ozonoterapia e simili:", kind: "small" },
      { text: "L'AGO RESTA", kind: "big" },
      { text: "IN VENA?", kind: "big", color: "lime" },
    ],
  },
  stickers: [],
  flashes: [
    { from: 9.58, to: 10.9, num: "1", title: ["AGOCANNULA"] },
    { from: 24.96, to: 26.2, num: "2", title: ["BUTTERFLY"] },
  ],
  zooms: buildZooms(
    [252, 399, 564, 694, 802, 968],
    [2.68, 5.0, 7.72, 14.64, 17.82, 20.74, 25.94, 30.64, 36.14, 38.3, 42.0],
  ),
  closeups: [
    [399, 564],
    [694, 802],
  ],
  slogan: { a: 40.53, b: 42.0, y: 0.68 },
};

// Tirzepatide pen: how to inject. Demonstration parts (no speech) are kept and zoomed.
const P = 1.9; // zoom on the pen
export const MOUNJARO: ReelConfig = {
  video: "gai/mounjaro_cut.mp4",
  videoFrames: 1252,
  tail: 0.9,
  captions: mounjaroCaptions as CaptionGroup[],
  captionY: 0.4,
  captionWindows: [
    [0, 3.1, 0.625], // between the hook and the pen in his hands
    [11.79, 13.89, 0.585], // chest, under the chin; pen photo is on the side
    [13.89, 18.67, 0.585], // under the dose badges, above his hands
    [20.02, 43.3, 0.77], // zoomed on the pen: face is out of frame, captions below the hands
    [43.3, 47.58, 0.62], // full figure: between the zone image and the pen on the belly
  ],
  stickerY: 0.43,
  hook: {
    from: 0.04,
    to: 3.04,
    y: 0.455,
    hideCaptions: false,
    lines: [
      { text: "Tirzepatide:", kind: "small" },
      { text: "COME SI FA", kind: "big" },
      { text: "L'INIEZIONE?", kind: "big", color: "lime" },
    ],
  },
  stickers: [
    { kind: "img", src: "gai/img/penna.png", from: 11.79, to: 13.89, w: 380, rot: 0, h: 420, x: 0.76, y: 0.4 }, // over his left shoulder, away from the face
    { kind: "badge", from: 13.89, to: 16.53, big: "1 PENNA = 4 DOSI" },
    { kind: "badge", from: 16.53, to: 18.6, big: "1 DOSE A SETTIMANA" },
    { kind: "img", src: "gai/img/zone.png", from: 45.98, to: 47.5, w: 480, rot: 3, y: 0.165 }, // above his head (he leans down)
  ],
  flashes: [{ from: 18.67, to: 20.02, title: ["COME SI", "SOMMINISTRA?"] }],
  zooms: buildZooms([240, 263, 448, 479, 1142, 1180], [3.04, 7.76, 13.89, 16.53]),
  closeups: [],
  focus: [
    { t: 20.02, x: 0.5, y: 0.56, s: 1 },
    { t: 20.7, x: 0.5, y: 0.56, s: P }, // loading the dose
    { t: 29.9, x: 0.52, y: 0.56, s: P + 0.08 },
    { t: 30.8, x: 0.62, y: 0.58, s: P }, // cap off
    { t: 33.5, x: 0.62, y: 0.57, s: P },
    { t: 35.0, x: 0.53, y: 0.57, s: P + 0.1 }, // needle on
    { t: 38.2, x: 0.55, y: 0.58, s: P },
    { t: 42.3, x: 0.58, y: 0.6, s: P }, // needle cap off, disinfectant
    { t: 43.3, x: 0.58, y: 0.6, s: P },
    { t: 43.9, x: 0.5, y: 0.5, s: 1 }, // "iniezione sottocutanea": back to full figure, no zoom
    { t: 47.54, x: 0.5, y: 0.5, s: 1 },
  ],
  focusScreenY: 0.42,
  slogan: { a: 47.76, b: 49.22, y: 0.68 },
};

// Fever: how to measure it and when it really is a fever.
export const FEBBRE: ReelConfig = {
  video: "gai/febbre_cut.mp4",
  videoFrames: 924,
  tail: 0.9,
  captions: febbreCaptions as CaptionGroup[],
  captionY: 0.6, // chest, under his chin (head sits between 22% and 50%)
  captionWindows: [
    [0, 4.25, 0.7], // opening sketch: under the hook
    [13.21, 21.93, 0.13], // temperature bands panel on the chest: captions above his head
  ],
  stickerY: 0.66,
  hook: {
    from: 0.04,
    to: 102 / FPS, // until the cut, so no caption flashes in the last frame of the sketch
    y: 0.5,
    hideCaptions: true, // no captions under the opening title
    riserPeak: 4.2,
    lines: [
      { text: "La febbre:", kind: "small" },
      { text: "COME SI", kind: "big" },
      { text: "MISURA?", kind: "big", color: "lime" },
    ],
  },
  stickers: [
    // the two thermometers flank his head, where there is only backdrop
    { kind: "img", src: "gai/img/termometro_ir.png", from: 10.21, to: 13.21, w: 250, h: 360, rot: -8, x: 0.16, y: 0.36 },
    { kind: "img", src: "gai/img/termometro_dig.png", from: 11.83, to: 13.21, w: 400, rot: -62, x: 0.85, y: 0.36 },
    {
      kind: "scale",
      from: 14.25,
      to: 21.9,
      y: 0.69,
      rows: [
        { at: 14.25, range: "FINO A 37,5°", label: "NORMALE", color: "lime" },
        { at: 16.59, range: "37,5° – 38°", label: "FEBBRICOLA", color: "white" },
        { at: 19.55, range: "OLTRE 38°", label: "FEBBRE", color: "red" },
      ],
    },
    { kind: "badge", from: 31.85, to: 33.9, big: "SOPRA 39° CHIAMA IL MEDICO", y: 0.155 },
  ],
  flashes: [{ from: 21.93, to: 24.6, title: ["NON È", "IL NEMICO"] }],
  zooms: buildZooms([102, 526, 814, 852], [2.4, 7.43, 13.21, 24.67, 29.41]),
  closeups: [],
  slides: [2.4, 102 / FPS], // "Fermati, partiamo da come la misuri" and the cut right after "la misuri"
  slogan: { a: 34.11, b: 35.77, y: 0.68 },
};

// Ozone therapy FAQ: no black-and-white moments, questions are colour cards that spin in.
const Q = (from: number, num: string, title: string[]): Flash => ({ from, to: from + 1.7, num, title, bw: false });
const BAG = (a: number, b: number): FocusKey[] => [
  { t: a, x: 0.5, y: 0.5, s: 1 },
  { t: a + 0.6, x: 0.22, y: 0.1, s: 1.8 },
  { t: b, x: 0.22, y: 0.1, s: 1.88 },
];
// Tight, faster cut (pauses shrunk to their quiet core, x1.15 speed) of the short version: no
// contraindications and no cannula/pressure ending, it closes on "...valutazione clinica".
// Every time below comes from the word timestamps of that cut (ozono.timing.json).
export const OZONO: ReelConfig = {
  video: "gai/ozono5_cut.mp4",
  videoFrames: OT.frames,
  tail: 0.9,
  captions: ozonoCaptions as CaptionGroup[],
  captionY: 0.57, // chest of the nurse in the chair, under both faces
  captionWindows: [
    [OT.ml[0], OT.ml[1] + 0.3, 0.76], // "150 ML" badge on the chest
    [OT.bag1[0] - 0.2, OT.bag1[1] - 0.06, 0.4], // zoom on the bag (ends before the next sentence starts)
    [OT.bag2[0] - 0.2, OT.bag2[1] - 0.06, 0.4], // zoom on the bag (ends before the next sentence starts)
  ],
  stickerY: 0.58,
  hook: {
    from: 0.04,
    to: OT.hookTo - 0.02,
    y: 0.58,
    hideCaptions: true,
    riserPeak: OT.hookTo - 0.1,
    lines: [
      { text: "Ozonoterapia:", kind: "small" },
      { text: "LE DOMANDE", kind: "big" },
      { text: "PIÙ FREQUENTI", kind: "big", color: "lime" },
    ],
  },
  stickers: [{ kind: "badge", from: OT.ml[0], to: OT.ml[1] + 0.3, big: "150 ML DI SANGUE", y: 0.6 }],
  flashes: [
    Q(OT.q[0] - 0.05, "1", ["QUANTO", "SANGUE?"]),
    Q(OT.q[1] - 0.05, "2", ["PERCHÉ CAMBIA", "COLORE?"]),
    Q(OT.q[2] - 0.05, "3", ["ME LO RIDATE", "TUTTO?"]),
    Q(OT.q[3] - 0.05, "4", ["È UN CIRCUITO", "CHIUSO?"]),
  ].map((f) => ({ ...f, to: f.from + 1.5 })),
  zooms: buildZooms(OT.cuts, OT.mids),
  closeups: [],
  focusWindows: [
    BAG(OT.bag1[0] - 0.2, OT.bag1[1] - 0.06), // "all'interno di quel palloncino e trattati con l'ozono"
    BAG(OT.bag2[0] - 0.2, OT.bag2[1] - 0.06), // "avremo un colorito molto più chiaro"
  ],
  // no spoken closing line in this video: no slogan card
  slogan: { a: 9999, b: 9999, y: 0.68 },
};

// Difficult veins: three tips (arm down, water, time) and what not to do. The standing nurse speaks;
// faces sit between 25% and 45%, arms and the tourniquet around 55-65%, white trousers below 70%.
export const VENE: ReelConfig = {
  video: "gai/vene_cut.mp4", // main take (pauses cut) + the spoken "Noi siamo gli altri infermieri" outro from the fever shoot
  videoFrames: 780,
  tail: 0.9,
  captions: veneCaptions as CaptionGroup[],
  captionY: 0.735, // on the white trousers, below both pairs of hands
  stickerY: 0.165, // backdrop above the heads
  hook: {
    from: 0.04,
    to: 2.08,
    y: 0.165,
    hideCaptions: true,
    riserPeak: 2.0,
    lines: [
      { text: "Vene difficili?", kind: "small" },
      { text: "3 CONSIGLI", kind: "big" },
      { text: "PER TROVARLE", kind: "big", color: "lime", dot: true },
    ],
  },
  stickers: [
    { kind: "badge", from: 2.1, to: 4.82, big: "NEL 90% È FRETTA", y: 0.165 },
    { kind: "img", src: "gai/img/vene_braccio.png", from: 7.33, to: 9.5, w: 520, rot: 8 },
    { kind: "img", src: "gai/img/vene_acqua.png", from: 10.6, to: 12.9, w: 300, rot: -4 },
    { kind: "img", src: "gai/img/vene_orologio.png", from: 15.0, to: 17.58, w: 320, rot: 4 },
    { kind: "img", src: "gai/img/vene_x.png", from: 17.61, to: 18.95, w: 300, rot: -3, wrong: true },
    { kind: "img", src: "gai/img/vene_x.png", from: 19.98, to: 21.0, w: 300, rot: 3, wrong: true },
  ],
  flashes: [
    { from: 6.31, to: 7.32, num: "1", title: ["BRACCIO", "IN BASSO"] },
    { from: 9.54, to: 10.58, num: "2", title: ["BEVI", "ACQUA"] },
    { from: 13.64, to: 15.0, num: "3", title: ["IL TEMPO"] },
  ],
  zooms: buildZooms([116, 161, 229, 327, 361, 455, 504, 670, 708], [2.1, 19.98, 22.46, 24.74]),
  closeups: [],
  // whip transitions: into the tips, into "what I don't do", into the closing line
  slides: [116 / FPS, 455 / FPS, 22.46],
  // spoken outro starts at frame 670: the card follows their voice
  slogan: { a: 28.11, b: 29.77, y: 0.68 },
};

export const DISINF: ReelConfig = {
  video: "gai/disinf_cut.mp4", // main take (pauses cut) + the spoken "Noi siamo gli altri infermieri" outro from the fever shoot
  videoFrames: 781,
  tail: 0.9,
  captions: disinfCaptions as CaptionGroup[],
  captionY: 0.735,
  stickerY: 0.165,
  hook: {
    from: 0.04,
    to: 3.04,
    y: 0.57, // between the face and the bottles
    hideCaptions: true,
    riserPeak: 2.95,
    lines: [
      { text: "Ti sei tagliato?", kind: "small" },
      { text: "QUALE", kind: "big" },
      { text: "DISINFETTANTE?", kind: "big", color: "lime" },
    ],
  },
  stickers: [
    { kind: "img", src: "gai/img/vene_x.png", from: 5.25, to: 6.6, w: 260, rot: -3, wrong: true },
    { kind: "badge", from: 6.68, to: 9.25, big: "SOLO PELLE INTEGRA", y: 0.085 },
    { kind: "img", src: "gai/img/vene_x.png", from: 11.8, to: 13.06, w: 260, rot: 3, wrong: true },
    { kind: "img", src: "gai/img/vene_x.png", from: 17.17, to: 17.94, w: 260, rot: -3, wrong: true },
    { kind: "img", src: "gai/img/check.png", from: 21.25, to: 24.1, w: 280, rot: -4 },
    { kind: "badge", from: 24.12, to: 27.9, big: "OCCHIO A GRAVIDANZA E TIROIDE" },
  ],
  flashes: [
    { from: 3.06, to: 4.0, num: "1", title: ["ALCOL"] },
    { from: 9.31, to: 10.5, num: "2", title: ["ACQUA", "OSSIGENATA"] },
    { from: 13.1, to: 14.1, num: "3", title: ["CLOREXIDINA"] },
    { from: 17.98, to: 19.06, num: "4", title: ["IODIO"] },
  ],
  zooms: buildZooms([24, 73, 159, 223, 314, 431, 509, 579, 671], [6.68, 13.19, 21.25, 24.12]),
  closeups: [],
  slides: [73 / FPS, 431 / FPS],
  // spoken outro starts at frame 671: the card follows their voice
  slogan: { a: 28.15, b: 29.81, y: 0.68 },
};

export const PAPILLOMA: ReelConfig = {
  video: "gai/pap_cut.mp4", // main take (pauses cut) + the spoken "Noi siamo gli altri infermieri" outro from the fever shoot
  videoFrames: 1397,
  tail: 0.9,
  captions: papCaptions as CaptionGroup[],
  captionY: 0.735,
  stickerY: 0.12, // backdrop above the heads
  hook: {
    from: 0.04,
    to: 4.3,
    y: 0.47, // on the chests
    hideCaptions: true,
    riserPeak: 4.2,
    lines: [
      { text: "Papilloma virus:", kind: "small" },
      { text: "RIGUARDA", kind: "big" },
      { text: "TUTTI", kind: "big", color: "lime", dot: true },
    ],
  },
  stickers: [
    { kind: "badge", from: 4.37, to: 6.78, big: "QUASI TUTTI LO INCONTRANO" },
    { kind: "badge", from: 12.28, to: 14.78, big: "ANO BOCCA GOLA UTERO" },
    { kind: "badge", from: 14.92, to: 18.72, big: "NON SOLO RAGAZZE" },
    {
      kind: "scale",
      from: 19.71,
      to: 25.85,
      y: 0.5,
      rows: [
        { at: 19.71, range: "DONNE", label: "FINO A 26 ANNI", color: "lime" },
        { at: 22.89, range: "UOMINI", label: "FINO A 18 ANNI", color: "lime" },
        { at: 24.71, range: "DOPO", label: "SI PUÒ FARE", color: "white" },
      ],
    },
    {
      kind: "scale",
      from: 29.19,
      to: 35.2,
      y: 0.5,
      rows: [
        { at: 29.19, range: "1ª DOSE", label: "TEMPO ZERO", color: "lime" },
        { at: 30.71, range: "2ª DOSE", label: "DOPO 2 MESI", color: "lime" },
        { at: 32.29, range: "3ª DOSE", label: "DOPO 6 MESI", color: "lime" },
      ],
    },
    { kind: "badge", from: 37.99, to: 39.9, big: "15 MINUTI SEDUTI" },
    { kind: "badge", from: 46.86, to: 49.8, big: "HPV TEST E PAP TEST" },
  ],
  // a single black-and-white card: more would be too many
  flashes: [{ from: 18.77, to: 19.69, title: ["È GRATIS"] }],
  zooms: buildZooms([104, 163, 355, 450, 626, 845, 953, 1047, 1196, 1287], [7.04, 9.2, 11.05, 22.89, 29.19, 37.99, 39.96, 46.86, 51.32]),
  closeups: [],
  slides: [450 / FPS, 845 / FPS],
  // spoken outro starts at frame 1287: the card follows their voice
  slogan: { a: 53.82, b: 55.48, y: 0.68 },
};

export const ESAMI: ReelConfig = {
  video: "gai/esami_cut.mp4", // one continuous take (pauses cut) + the spoken "Noi siamo gli altri infermieri" outro from the fever shoot
  videoFrames: 562,
  tail: 0.9,
  captions: esamiCaptions as CaptionGroup[],
  captionY: 0.81,
  stickerY: 0.5,
  hook: {
    from: 0.04,
    to: 2.8,
    y: 0.64, // on the legs, below both faces
    hideCaptions: true,
    riserPeak: 2.7,
    lines: [
      { text: "Esami del sangue perfetti", kind: "small" },
      { text: "MA SEI", kind: "big" },
      { text: "STANCO?", kind: "big", color: "lime", dot: true },
    ],
  },
  stickers: [
    {
      kind: "scale",
      from: 2.87,
      to: 6.1,
      y: 0.635,
      rows: [
        { at: 2.87, range: "EMOCROMO", label: "OK", color: "lime" },
        { at: 3.31, range: "GLICEMIA", label: "OK", color: "lime" },
        { at: 4.01, range: "COLESTEROLO", label: "OK", color: "lime" },
        { at: 4.83, range: "FEGATO", label: "OK", color: "lime" },
      ],
    },
    { kind: "badge", from: 8.08, to: 9.7, big: "STANCHEZZA SENZA MOTIVO", y: 0.635 },
    {
      kind: "scale",
      from: 10.28,
      to: 14.98,
      y: 0.635,
      rows: [
        { at: 10.32, range: "DIFESE ANTIOSSIDANTI", label: "BAP", color: "lime" },
        { at: 11.34, range: "STRESS OSSIDATIVO", label: "D-ROMS", color: "lime" },
        { at: 12.46, range: "STRESS", label: "CORTISOLO", color: "lime" },
        { at: 13.44, range: "INFIAMMAZIONE", label: "IL-6", color: "lime" },
      ],
    },
    { kind: "badge", from: 15.6, to: 18.75, big: "ESAMI STANDARD NON BASTANO", y: 0.635 },
  ],
  // a single black-and-white card, on his deadpan "No."
  flashes: [{ from: 15.09, to: 15.58, title: ["MAI SENTITI?"] }],
  zooms: buildZooms([58, 158, 181, 233, 372, 452], [6.18, 9.76, 15.6]),
  closeups: [],
  slides: [452 / FPS],
  // spoken outro starts at frame 452: the card follows their voice
  slogan: { a: 19.02, b: 20.68, y: 0.68 },
};
