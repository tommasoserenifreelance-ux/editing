// Edit decision list for the Venus aftermovie (30 fps), using the effects of
// the "Hana." aftermovie reference frame for frame: person silhouettes
// flickering in on people, negative frames, black frames between shots, cream
// and overexposed flashes, two black & white frames at the head of a shot,
// motion-blurred cuts and short dissolves, and a negative film burn opening
// onto the logo white on black. The picture itself is never moved: no shake,
// no zooms. Cuts follow the song: a cut every two beats in the build-up, one
// on every hit of the snare roll, a slow-motion breath in the silence, then
// cuts on the beat.

import silhouettes from "./silhouettes.json";

export const VENUS3_FPS = 30;

// Frame 0 is 112.05 s into "I Want Your Soul" (scripts/venus3_audio.py): the
// bass build, a snare roll at 1:57, a breath of silence, and the drop at
// 2:00.05 here.
export const DROP = 240;
export const END_CARD = 798;
export const VENUS3_DURATION = 888;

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
  // Speed-ramped shots rendered by scripts/venus3_ramps.py, played from 0.
  "x-pause": "venus3/ramps/x-pause.mp4",
  "y-rush": "venus3/ramps/y-rush.mp4",
  "f-drop": "venus3/ramps/f-drop.mp4",
  "a-ramp": "venus3/ramps/a-ramp.mp4",
  "q-ramp": "venus3/ramps/q-ramp.mp4",
  "f-slow": "venus3/ramps/f-slow.mp4",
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
  // Build-up, a cut every two beats
  { from: 0, clip: "I", at: 0.3 },
  { from: 29, clip: "A", at: 2.0 },
  { from: 58, clip: "T", at: 0.0 },
  { from: 86, clip: "K", at: 0.4 },
  { from: 114, clip: "N", at: 0.3, blurOut: true },
  { from: 142, clip: "H", at: 0.3 },
  // A cut on every hit of the snare roll
  { from: 149, clip: "J", at: 0.4 },
  { from: 152, clip: "L", at: 0.3 },
  { from: 156, clip: "Q", at: 0.3 },
  { from: 159, clip: "S", at: 0.2 },
  { from: 163, clip: "U", at: 0.1 },
  { from: 166, clip: "W", at: 0.3 },
  { from: 170, clip: "D", at: 0.1 },
  { from: 173, clip: "O", at: 0.3 },
  { from: 177, clip: "B", at: 0.3 },
  { from: 180, clip: "G", at: 0.3 },
  // The silence before the drop, in slow motion
  { from: 184, clip: "x-pause", at: 0 },
  { from: 224, clip: "y-rush", at: 0 },
  // Drop: cuts on the beat
  { from: DROP, clip: "f-drop", at: 0 },
  { from: 268, clip: "P", at: 0.3 },
  { from: 282, clip: "M", at: 0.4 },
  { from: 296, clip: "E", at: 0.3, blurOut: true },
  { from: 324, clip: "C", at: 0.15 },
  { from: 351, clip: "a-ramp", at: 0 },
  { from: 379, clip: "V", at: 0.2 },
  { from: 407, clip: "R", at: 0.3 },
  { from: 421, clip: "G", at: 0.8 },
  { from: 435, clip: "T", at: 2.2, blurOut: true },
  { from: 463, clip: "J2", at: 0.0 },
  { from: 477, clip: "J", at: 1.2, dissolve: true },
  { from: 491, clip: "F", at: 3.6 },
  { from: 519, clip: "I", at: 2.2 },
  { from: 533, clip: "K", at: 2.4, blurOut: true },
  // Quick-fire on the half beats
  { from: 547, clip: "A", at: 8.6 },
  { from: 554, clip: "N", at: 2.3 },
  { from: 560, clip: "X", at: 2.4 },
  { from: 567, clip: "H", at: 1.3 },
  { from: 574, clip: "q-ramp", at: 0 },
  { from: 602, clip: "L", at: 1.3 },
  { from: 630, clip: "A", at: 0.2, dissolve: true },
  { from: 658, clip: "N", at: 2.5 },
  { from: 686, clip: "f-slow", at: 0 },
  { from: 714, clip: "T", at: 4.0 },
  { from: 742, clip: "Y", at: 1.5, blurOut: true },
  { from: 770, clip: "X", at: 2.9 },
];

// Frames shown in negative.
export const NEGATIVE: [number, number][] = [
  [2, 4],
  [7, 8],
  [58, 60],
  [100, 103],
  [296, 298],
  [525, 528],
  [560, 561],
  [742, 744],
  // The last shot, as the film burns.
  [794, 801],
];

// Black frames between shots.
export const BLACK: [number, number][] = [
  [0, 2],
  [27, 29],
  [419, 421],
  [712, 714],
];

// Two black & white frames at the head of a shot.
export const BLACK_AND_WHITE: [number, number][] = [
  [184, 186],
  [268, 270],
  [379, 381],
  [533, 535],
  [630, 632],
];

// Overexposed, blurred frames: the picture burning out for a frame or two.
export const OVEREXPOSED: [number, number][] = [
  [142, 143],
  [236, 240],
  [406, 407],
  [433, 435],
  [657, 658],
];

// Flat cream flashes.
export const CREAM: [number, number][] = [[85, 86]];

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
export const END_BURN = { from: 794, open: END_CARD, fadeFrom: 860, to: 882 };

// Sound effects from public/nightlife/sfx, each lined up so its loudest
// moment (`peak`, in frames from the start of the file) lands on `at`.
const sfx = (file: string, at: number, peak: number, volume: number) => ({
  file,
  from: at - peak,
  volume,
});

export const SFX: { file: string; from: number; volume: number }[] = [
  sfx("swoosh-slow", DROP, 41, 0.22),
  sfx("sub-drop", DROP, 28, 0.13),
  sfx("impact", DROP, 22, 0.2),
  // Swooshes on the motion-blurred cuts, fast and slow in turn.
  sfx("swoosh-fast", 142, 12, 0.35),
  sfx("swoosh-slow", 324, 41, 0.28),
  sfx("swoosh-fast", 463, 12, 0.4),
  sfx("swoosh-slow", 547, 41, 0.28),
  sfx("swoosh-fast", 770, 12, 0.4),
  sfx("camera-flash", 433, 7, 0.35),
  sfx("impact", 491, 22, 0.3),
  sfx("camera-flash", 657, 7, 0.3),
  sfx("impact", END_CARD, 22, 0.35),
];
