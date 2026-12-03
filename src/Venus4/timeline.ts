// Edit decision list for the Venus4 reel (30 fps), traced from the "KOVA
// club" reference on its own soundtrack, its first 20 seconds. Every cut
// lands where the reference cuts (reference frame f at 23.976 fps is our
// frame round(f * 30 / 23.976)); its motion-blur and light-streak passages
// are its own frames, played where it has them; between them, a crowd shot
// where it has the crowd, a person where it has a person, and a strobe of
// sixteen faces where it has one. Shots alternate between colour and black
// & white. No clip moment is shown twice, and a clip
// never comes back within six shots. Right after its light streak at 19.6 s
// the logo comes in over the crowd as the music is low-passed to the end.

export const VENUS4_FPS = 30;
export const LOGO = 593;
export const VENUS4_DURATION = 630; // public/venus4/music.m4a

export const CLIPS = {
  A: "venus3/clips/A.mp4",
  B: "venus3/clips/B.mp4",
  C: "venus3/clips/C.mp4",
  D: "venus3/clips/D.mp4",
  E: "venus3/clips/E.mp4",
  F: "venus3/clips/F.mp4",
  G: "venus3/clips/G.mp4",
  H: "venus3/clips/H.mp4",
  I: "venus3/clips/I.mp4",
  J: "venus3/clips/J.mp4",
  J2: "venus3/clips/J2.mp4",
  K: "venus3/clips/K.mp4",
  L: "venus3/clips/L.mp4",
  M: "venus3/clips/M.mp4",
  N: "venus3/clips/N.mp4",
  O: "venus3/clips/O.mp4",
  P: "venus3/clips/P.mp4",
  Q: "venus3/clips/Q.mp4",
  R: "venus3/clips/R.mp4",
  S: "venus3/clips/S.mp4",
  T: "venus3/clips/T.mp4",
  U: "venus3/clips/U.mp4",
  V: "venus3/clips/V.mp4",
  W: "venus3/clips/W.mp4",
  X: "venus3/clips/X.mp4",
  Y: "venus3/clips/Y.mp4",
  // The reference itself, upscaled: only its motion-blur passages are used.
  ref: "venus4/ref-blur.mp4",
} as const;

export type Cut = {
  from: number;
  clip: keyof typeof CLIPS;
  // Second of the source clip shown on the first frame of the cut.
  at: number;
  // Shown in black & white.
  bw?: boolean;
};

// Each cut lasts until the next one starts. Reference frames in comments.
export const CUTS: Cut[] = [
  { from: 0, clip: "T", at: 0.15 }, // ref 0: crowd
  { from: 9, clip: "ref", at: 0.292 }, // ref 7: reference's motion blur
  { from: 11, clip: "A", at: 0.15, bw: true }, // ref 9: crowd
  { from: 24, clip: "W", at: 0.8 }, // ref 19: crowd
  { from: 35, clip: "ref", at: 1.1678 }, // ref 28: reference's motion blur
  { from: 45, clip: "X", at: 0.15, bw: true }, // ref 36: crowd
  { from: 56, clip: "ref", at: 1.8769 }, // ref 45: reference's motion blur
  { from: 66, clip: "I", at: 0.15 }, // ref 53: strobe
  { from: 68, clip: "N", at: 0.15, bw: true }, // ref 54: strobe
  { from: 69, clip: "J", at: 0.15 }, // ref 55: strobe
  { from: 70, clip: "P", at: 0.15, bw: true }, // ref 56: strobe
  { from: 71, clip: "V", at: 0.15 }, // ref 57: strobe
  { from: 73, clip: "B", at: 0.15, bw: true }, // ref 58: strobe
  { from: 74, clip: "R", at: 0.15 }, // ref 59: strobe
  { from: 75, clip: "Q", at: 0.15, bw: true }, // ref 60: strobe
  { from: 76, clip: "S", at: 0.15 }, // ref 61: strobe
  { from: 78, clip: "C", at: 0.15, bw: true }, // ref 62: strobe
  { from: 79, clip: "U", at: 0.15 }, // ref 63: strobe
  { from: 80, clip: "H", at: 0.15, bw: true }, // ref 64: strobe
  { from: 81, clip: "L", at: 0.15 }, // ref 65: strobe
  { from: 83, clip: "K", at: 0.15, bw: true }, // ref 66: strobe
  { from: 84, clip: "Y", at: 0.15 }, // ref 67: strobe
  { from: 85, clip: "F", at: 0.15, bw: true }, // ref 68: strobe
  { from: 86, clip: "ref", at: 2.8779 }, // ref 69: reference's motion blur
  { from: 94, clip: "E", at: 0.15 }, // ref 75: crowd
  { from: 110, clip: "ref", at: 3.6703 }, // ref 88: reference's motion blur
  { from: 114, clip: "T", at: 4.2, bw: true }, // ref 91: crowd
  { from: 130, clip: "ref", at: 4.3377 }, // ref 104: reference's motion blur
  { from: 134, clip: "G", at: 0.15 }, // ref 107: person
  { from: 150, clip: "W", at: 0.15, bw: true }, // ref 120: person
  { from: 164, clip: "K", at: 0.3 }, // ref 131: crowd
  { from: 178, clip: "Y", at: 0.3, bw: true }, // ref 142: crowd
  { from: 190, clip: "ref", at: 6.3397 }, // ref 152: reference's motion blur
  { from: 204, clip: "J2", at: 0.15 }, // ref 163: person
  { from: 210, clip: "D", at: 0.15, bw: true }, // ref 168: person
  { from: 215, clip: "F", at: 0.3 }, // ref 172: person
  { from: 244, clip: "ref", at: 8.1331 }, // ref 195: reference's motion blur
  { from: 250, clip: "H", at: 0.3, bw: true }, // ref 200: crowd
  { from: 255, clip: "L", at: 0.34 }, // ref 204: crowd
  { from: 265, clip: "A", at: 0.7, bw: true }, // ref 212: crowd
  { from: 285, clip: "T", at: 0.57 }, // ref 228: crowd
  { from: 300, clip: "ref", at: 10.01 }, // ref 240: reference's motion blur
  { from: 315, clip: "X", at: 0.64, bw: true }, // ref 252: crowd
  { from: 320, clip: "K", at: 0.89 }, // ref 256: crowd
  { from: 325, clip: "Y", at: 1.9, bw: true }, // ref 260: crowd
  { from: 334, clip: "ref", at: 11.1361 }, // ref 267: reference's motion blur
  { from: 340, clip: "N", at: 0.3 }, // ref 272: person
  { from: 358, clip: "J", at: 0.3, bw: true }, // ref 286: person
  { from: 373, clip: "ref", at: 12.4291 }, // ref 298: reference's motion blur
  { from: 379, clip: "P", at: 0.3 }, // ref 303: person
  { from: 399, clip: "R", at: 0.3, bw: true }, // ref 319: person
  { from: 420, clip: "ref", at: 14.014 }, // ref 336: reference's motion blur
  { from: 427, clip: "I", at: 0.34 }, // ref 341: person
  { from: 444, clip: "B", at: 0.3, bw: true }, // ref 355: person
  { from: 450, clip: "Q", at: 0.3, bw: true }, // ref 360: person
  { from: 459, clip: "ref", at: 15.307 }, // ref 367: reference's motion blur
  { from: 468, clip: "C", at: 0.3, bw: true }, // ref 374: person
  { from: 473, clip: "ref", at: 15.7658 }, // ref 378: reference's motion blur
  { from: 478, clip: "U", at: 0.3 }, // ref 382: person
  { from: 489, clip: "V", at: 0.34, bw: true }, // ref 391: person
  { from: 503, clip: "ref", at: 16.7668 }, // ref 402: reference's motion blur
  { from: 506, clip: "A", at: 1.49 }, // ref 404: crowd
  { from: 516, clip: "H", at: 0.59, bw: true }, // ref 412: crowd
  { from: 533, clip: "S", at: 0.34 }, // ref 426: person
  { from: 541, clip: "B", at: 0.62, bw: true }, // ref 432: person
  { from: 557, clip: "ref", at: 18.5602 }, // ref 445: reference's motion blur
  { from: 563, clip: "X", at: 0.93 }, // ref 450: person
  { from: 576, clip: "F", at: 1.39, bw: true }, // ref 460: person
  { from: 587, clip: "ref", at: 19.5612 }, // ref 469: reference's motion blur
  { from: 593, clip: "T", at: 1.19 }, // the logo
];

// The logo fades in over the last shot, then the picture fades out.
export const END_LOGO = { in: LOGO + 5, fadeFrom: VENUS4_DURATION - 10 };
