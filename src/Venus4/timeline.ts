// Edit decision list for the Venus4 reel (30 fps), traced from the "KOVA
// club" reference on its own soundtrack. Its build-up is cut short: we start
// SKIP frames in, so the drop comes after three seconds, and run up to its 20th
// second. Every cut lands where the reference cuts (reference frame f at 23.976
// fps is our frame round(f * 30 / 23.976) - SKIP); its motion-blur and
// light-streak passages are its own frames, played where it has them; between
// them, a crowd shot where it has the crowd, a person where it has a person.
// Every clip is shown once only; two clips are left out altogether.
// The build-up is in black & white, colour bursts in on the drop with a white
// flash, and two more black & white stretches come back later; white flashes
// mark the big beats. Right after the reference's light streak at 19.6 s the
// logo comes in over the crowd as the music is low-passed to the end.

export const SKIP = 150; // reference frames skipped, at 30 fps (5 s)
export const VENUS4_FPS = 30;
export const LOGO = 443;
export const VENUS4_DURATION = 480; // public/venus4/music.m4a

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
  { from: 0, clip: "W", at: 0.15, bw: true }, // ref 120: person
  { from: 28, clip: "Y", at: 0.3, bw: true }, // ref 142: crowd
  { from: 54, clip: "J2", at: 0.15, bw: true }, // ref 163: person
  { from: 65, clip: "F", at: 0.3, bw: true }, // ref 172: person
  { from: 94, clip: "ref", at: 8.1331 }, // ref 195: reference's motion blur
  { from: 100, clip: "H", at: 0.3 }, // ref 200: crowd
  { from: 105, clip: "L", at: 0.34 }, // ref 204: crowd
  { from: 115, clip: "A", at: 0.7 }, // ref 212: crowd
  { from: 150, clip: "ref", at: 10.01 }, // ref 240: reference's motion blur
  { from: 165, clip: "X", at: 0.64 }, // ref 252: crowd
  { from: 175, clip: "K", at: 1.2 }, // ref 260: crowd
  { from: 184, clip: "ref", at: 11.1361 }, // ref 267: reference's motion blur
  { from: 190, clip: "N", at: 0.3 }, // ref 272: person
  { from: 208, clip: "J", at: 0.3 }, // ref 286: person
  { from: 223, clip: "ref", at: 12.4291 }, // ref 298: reference's motion blur
  { from: 229, clip: "P", at: 0.3 }, // ref 303: person
  { from: 249, clip: "R", at: 0.3 }, // ref 319: person
  { from: 270, clip: "ref", at: 14.014, bw: true }, // ref 336: reference's motion blur
  { from: 277, clip: "I", at: 0.34, bw: true }, // ref 341: person
  { from: 294, clip: "B", at: 0.3, bw: true }, // ref 355: person
  { from: 300, clip: "Q", at: 0.3, bw: true }, // ref 360: person
  { from: 309, clip: "ref", at: 15.307, bw: true }, // ref 367: reference's motion blur
  { from: 318, clip: "C", at: 0.3 }, // ref 374: person
  { from: 323, clip: "ref", at: 15.7658 }, // ref 378: reference's motion blur
  { from: 328, clip: "U", at: 0.3 }, // ref 382: person
  { from: 339, clip: "V", at: 0.34 }, // ref 391: person
  { from: 353, clip: "ref", at: 16.7668 }, // ref 402: reference's motion blur
  { from: 356, clip: "E", at: 0.8 }, // ref 404: crowd
  { from: 383, clip: "S", at: 0.34 }, // ref 426: person
  { from: 407, clip: "ref", at: 18.5602 }, // ref 445: reference's motion blur
  { from: 413, clip: "G", at: 0.3 }, // ref 450: person
  { from: 426, clip: "D", at: 0.15 }, // ref 460: person
  { from: 437, clip: "ref", at: 19.5612 }, // ref 469: reference's motion blur
  { from: 443, clip: "T", at: 1.78 }, // ref 474: the logo
];

// The logo fades in over the last shot, then the picture fades out.
// White flashes: a full white frame fading out over three more, on the big
// beats, the cut into colour and the logo.
export const FLASHES = [94, 175, 241, 339, LOGO];

export const END_LOGO = { in: LOGO + 5, fadeFrom: VENUS4_DURATION - 10 };

// Sound effects cut from the earlier Venus reel's own soundtrack
// (public/venus4/sfx), each lined up so its loudest moment (`peak`, in frames
// from the start of the file) lands on `at`.
const sfx = (file: string, at: number, peak: number, volume: number) => ({
  file,
  from: at - peak,
  volume,
});

// Its rising whoosh into the drop, then a whoosh on each of the reference's
// motion-blur passages: the long one on the longer passages, the two short
// swishes in turn on the quick ones.
export const SFX: { file: string; from: number; volume: number }[] = [
  sfx("whoosh-riser", 94, 20, 0.5),
  ...CUTS.flatMap((cut, i) => {
    if (cut.clip !== "ref" || cut.from === 94) {
      return [];
    }
    const length = (CUTS[i + 1]?.from ?? LOGO) - cut.from;
    if (length >= 10) {
      return [sfx("whoosh-short", cut.from + 3, 12, 0.5)];
    }
    return [sfx(i % 2 ? "swish" : "swish2", cut.from + 1, 5, 0.5)];
  }),
];
