// Edit decision list for the Venus aftermovie (30 fps), traced from the
// "Hana." aftermovie reference shot by shot. Every reference shot (24 fps)
// is placed on the same beat of our song, its tempo scaled from 123 to 129
// BPM (reference frame f lands on frame
// 12 + ((f / 24 - 0.488) / 0.4876 - beats skipped) * 13.932), with the same kind of
// picture (a person where it has a person, the room and its lights where it
// has lights) and the same effect on the same frame: person silhouettes
// flickering in, negative frames, black frames, a cream flash, overexposed
// frames, two black & white frames, motion-blurred cuts, two-frame
// dissolves, and the negative film burn opening onto the logo. Its seven
// shots of the venue's signs and screens, which we have no footage for, are
// left out. The picture itself is never moved. No clip moment is shown twice.

import silhouettes from "./silhouettes.json";

export const VENUS3_FPS = 30;

// Frame 0 is 119.65 s into "I Want Your Soul" (scripts/venus3_audio.py): the
// music starts at once and its drop at 2:00.05 lands on frame 12, right after
// the opening flicker, as the reference's beat does.
export const DROP = 12;
export const END_CARD = 870;
export const VENUS3_DURATION = 940;

export const CLIPS = {
  A: "venus3/clips/A.mp4", // two girls dancing, 11 s
  B: "venus3/clips/B.mp4", // girl in black, dark, 1.8 s
  C: "venus3/clips/C.mp4", // blonde blowing a kiss, 1.2 s
  D: "venus3/clips/D.mp4", // two friends, 0.8 s
  E: "venus3/clips/E.mp4", // dancer in purple corset, 2.6 s
  F: "venus3/clips/F.mp4", // dancer in purple corset, 6.7 s
  G: "venus3/clips/G.mp4", // girl in a blue coat with a drink, 1.6 s
  H: "venus3/clips/H.mp4", // girl in a strapless black dress, 2 s
  I: "venus3/clips/I.mp4", // blonde in black lace, 3.7 s
  J: "venus3/clips/J.mp4", // brunette in a black V dress, 2.9 s
  J2: "venus3/clips/J2.mp4", // blonde in black, 0.9 s
  K: "venus3/clips/K.mp4", // girl with braids, dark, 3.6 s
  L: "venus3/clips/L.mp4", // girl in a black halter, 2.3 s
  M: "venus3/clips/M.mp4", // group with hands up, 2 s
  N: "venus3/clips/N.mp4", // girl in glasses, 3.5 s
  O: "venus3/clips/O.mp4", // dancing bodies, dark, 1.3 s
  P: "venus3/clips/P.mp4", // girl in a white dress, 1.9 s
  Q: "venus3/clips/Q.mp4", // girl with a drink, black top, 1.8 s
  R: "venus3/clips/R.mp4", // the same girl, smiling, 1.9 s
  S: "venus3/clips/S.mp4", // girl in a black halter, 1.3 s
  T: "venus3/clips/T.mp4", // the crowd in smoke and lights, 5.3 s
  U: "venus3/clips/U.mp4", // blonde in a black V, 1 s
  V: "venus3/clips/V.mp4", // brunette blowing a kiss, 1.9 s
  W: "venus3/clips/W.mp4", // girl with her hands up, 1.3 s
  X: "venus3/clips/X.mp4", // girl laughing, 4.1 s
  Y: "venus3/clips/Y.mp4", // girl in sequins, 3 s
} as const;

export type Cut = {
  from: number;
  clip: keyof typeof CLIPS;
  // Second of the source clip shown on the first frame of the cut.
  at: number;
  // Motion-blurred cut out of this shot into the next.
  blurOut?: boolean;
  // Two-frame dissolve from the previous shot into this one.
  dissolve?: boolean;
};

// Each cut lasts until the next one starts.
export const CUTS: Cut[] = [
  { from: 0, clip: "I", at: 0.3 }, // ref 0: selfie
  { from: 27, clip: "I", at: 1.5 }, // ref 24: selfie2
  { from: 65, clip: "T", at: 2.2, blurOut: true }, // ref 56: lights
  { from: 74, clip: "T", at: 2.55 }, // ref 64: wide
  { from: 84, clip: "N", at: 0.3, blurOut: true }, // ref 86: girl
  { from: 114, clip: "A", at: 3.4 }, // ref 111: lights
  { from: 119, clip: "P", at: 0.2, dissolve: true }, // ref 116: girl
  { from: 140, clip: "X", at: 0.5 }, // ref 133: girl
  { from: 161, clip: "U", at: 0.1 }, // ref 151: girl
  { from: 175, clip: "M", at: 0.3, blurOut: true }, // ref 163: two
  { from: 197, clip: "T", at: 2.95 }, // ref 181: lasers
  { from: 209, clip: "C", at: 0.15 }, // ref 191: girl
  { from: 225, clip: "T", at: 3.4 }, // ref 205: wide
  { from: 237, clip: "D", at: 0.0 }, // ref 215: group
  { from: 249, clip: "Y", at: 0.0 }, // ref 225: spots
  { from: 258, clip: "O", at: 0.2 }, // ref 232: group
  { from: 264, clip: "A", at: 0.3 }, // ref 237: girls
  { from: 277, clip: "Q", at: 0.2, blurOut: true }, // ref 248: person
  { from: 298, clip: "J2", at: 0.0 }, // ref 272: blonde
  { from: 317, clip: "V", at: 0.2 }, // ref 288: close
  { from: 333, clip: "T", at: 3.85 }, // ref 301: wide
  { from: 340, clip: "R", at: 0.3, dissolve: true }, // ref 319: girl
  { from: 354, clip: "F", at: 2.3 }, // ref 346: lights
  { from: 367, clip: "W", at: 0.3 }, // ref 357: crowd
  { from: 384, clip: "A", at: 5.0, dissolve: true }, // ref 376: two
  { from: 404, clip: "H", at: 0.3, blurOut: true, dissolve: true }, // ref 393: selfie
  { from: 424, clip: "E", at: 0.0 }, // ref 410: lights
  { from: 431, clip: "K", at: 2.4 }, // ref 424: lights
  { from: 443, clip: "L", at: 0.2 }, // ref 434: girl
  { from: 464, clip: "A", at: 7.5 }, // ref 451: group
  { from: 481, clip: "S", at: 0.2 }, // ref 466: two
  { from: 496, clip: "T", at: 4.15 }, // ref 478: wide
  { from: 512, clip: "G", at: 0.4 }, // ref 492: beam
  { from: 522, clip: "J", at: 0.4 }, // ref 500: girl
  { from: 541, clip: "K", at: 0.3 }, // ref 516: girl
  { from: 556, clip: "A", at: 9.5 }, // ref 529: girls
  { from: 570, clip: "F", at: 0.5, blurOut: true }, // ref 540: girl
  { from: 604, clip: "A", at: 1.0 }, // ref 569: girls
  { from: 614, clip: "T", at: 0.0 }, // ref 577: wide
  { from: 679, clip: "G", at: 1.25 }, // ref 632: lights
  { from: 686, clip: "A", at: 4.0 }, // ref 638: two
  { from: 704, clip: "Y", at: 1.2, blurOut: true }, // ref 653: girl
  { from: 723, clip: "N", at: 2.0 }, // ref 669: close
  { from: 742, clip: "V", at: 1.2 }, // ref 685: close
  { from: 760, clip: "B", at: 0.5 }, // ref 700: girl
  { from: 771, clip: "A", at: 6.5 }, // ref 709: two
  { from: 779, clip: "H", at: 1.2 }, // ref 716: girl
  { from: 787, clip: "F", at: 4.5, blurOut: true, dissolve: true }, // ref 736: lights
  { from: 802, clip: "E", at: 1.2, blurOut: true }, // ref 748: lights
  { from: 816, clip: "K", at: 3.0 }, // ref 760: lights
  { from: 831, clip: "Y", at: 2.3 }, // ref 773: lights
  { from: 842, clip: "F", at: 5.5 }, // ref 782: wide
];

// Frames shown in negative.
export const NEGATIVE: [number, number][] = [
  [2, 3],
  [63, 65],
  [870, 876],
];

// Black frames between shots.
export const BLACK: [number, number][] = [
  [0, 2],
  [25, 27],
];

// Two black & white frames at the head of a shot.
export const BLACK_AND_WHITE: [number, number][] = [
  [264, 266],
  [277, 279],
];

// Overexposed, blurred frames: the picture burning out for a frame or two.
export const OVEREXPOSED: [number, number][] = [
  [139, 140],
  [174, 175],
  [236, 237],
  [365, 367],
  [441, 443],
  [539, 541],
  [759, 760],
];

// Flat cream flashes.
export const CREAM: [number, number][] = [[73, 74]];

export type Silhouette = {
  frame: number;
  color: "cream" | "white";
  // Shown over the negative of the frame rather than the frame itself.
  negative: boolean;
};

// People cut out and filled cream or white, flickering in for single frames
// (public/venus3/sil, rendered by scripts/venus3_silhouettes.py).
export const SILHOUETTES = silhouettes as (Silhouette & {
  src: string;
  t: number;
})[];

// The last shot in negative, burnt through by a growing black hole that opens
// onto the logo, white on black; then it fades.
export const END_BURN = {
  from: END_CARD,
  open: END_CARD + 6,
  fadeFrom: 912,
  to: 935,
};

// Sound effects from public/nightlife/sfx, each lined up so its loudest
// moment (`peak`, in frames from the start of the file) lands on `at`.
const sfx = (file: string, at: number, peak: number, volume: number) => ({
  file,
  from: at - peak,
  volume,
});

export const SFX: { file: string; from: number; volume: number }[] = [
  sfx("sub-drop", DROP, 28, 0.13),
  sfx("impact", DROP, 22, 0.2),
  // Swooshes on the motion-blurred cuts, fast and slow in turn.
  sfx("swoosh-fast", 74, 12, 0.35),
  sfx("swoosh-slow", 197, 41, 0.28),
  sfx("swoosh-fast", 424, 12, 0.35),
  sfx("swoosh-slow", 604, 41, 0.28),
  sfx("swoosh-fast", 802, 12, 0.35),
  sfx("camera-flash", 236, 7, 0.3),
  sfx("camera-flash", 365, 7, 0.3),
  sfx("impact", END_CARD, 22, 0.35),
];
