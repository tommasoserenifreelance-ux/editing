// Edit decision list for the Venus4 reel (30 fps), traced from the "KOVA
// club" reference on its own soundtrack: every cut lands where the
// reference cuts (reference frame f at 23.976 fps is our frame
// round(f * 30 / 23.976)), people where it has people, the uploaded light
// clips where it has lights, blur and streak transitions, a one-frame
// strobe of faces, streaks laid over the crowd, and the logo over the lights
// to end. Each footage clip appears once, so the reel follows the reference
// up to its beat at 10.82 s and then jumps to its ending.

export const VENUS4_FPS = 30;
export const END_CARD = 325;
export const VENUS4_DURATION = 352; // public/venus4/music.m4a

export const CLIPS = {
  A: "venus3/clips/A.mp4", // two girls dancing
  B: "venus3/clips/B.mp4", // girl in black, dark
  C: "venus3/clips/C.mp4", // blonde blowing a kiss
  D: "venus3/clips/D.mp4", // two friends
  E: "venus3/clips/E.mp4", // dancer in purple corset
  F: "venus3/clips/F.mp4", // dancer in purple corset
  G: "venus3/clips/G.mp4", // girl in a blue coat with a drink
  H: "venus3/clips/H.mp4", // girl in a strapless black dress
  I: "venus3/clips/I.mp4", // blonde in black lace
  J: "venus3/clips/J.mp4", // brunette in a black V dress
  J2: "venus3/clips/J2.mp4", // blonde in black
  K: "venus3/clips/K.mp4", // girl with braids, dark
  L: "venus3/clips/L.mp4", // girl in a black halter
  M: "venus3/clips/M.mp4", // group with hands up
  N: "venus3/clips/N.mp4", // girl in glasses
  O: "venus3/clips/O.mp4", // dancing bodies, dark
  P: "venus3/clips/P.mp4", // girl in a white dress
  Q: "venus3/clips/Q.mp4", // girl with a drink, black top
  R: "venus3/clips/R.mp4", // the same girl, smiling
  S: "venus3/clips/S.mp4", // girl in a black halter
  T: "venus3/clips/T.mp4", // the crowd in smoke and lights
  U: "venus3/clips/U.mp4", // blonde in a black V
  V: "venus3/clips/V.mp4", // brunette blowing a kiss
  W: "venus3/clips/W.mp4", // girl with her hands up
  X: "venus3/clips/X.mp4", // girl laughing
  Y: "venus3/clips/Y.mp4", // girl in sequins
  // The uploaded light clips, used where the reference cuts to lights.
  streaks: "venus4/fx/streaks.mp4", // pink blobs and horizontal streaks
  bokeh: "venus4/fx/bokeh.mp4", // blue and purple bokeh
} as const;

export type Cut = {
  from: number;
  clip: keyof typeof CLIPS;
  // Second of the source clip shown on the first frame of the cut.
  at: number;
  // Motion-blurred out of this shot, as the reference whips.
  blurOut?: boolean;
};

// Each cut lasts until the next one starts. Reference frames in comments.
export const CUTS: Cut[] = [
  { from: 0, clip: "T", at: 0.5, blurOut: true }, // 0: the crowd and the stage
  { from: 11, clip: "M", at: 0.3 }, // 9: the crowd under red light
  { from: 24, clip: "K", at: 0.5 }, // 19: dark crowd, yellow lights
  { from: 35, clip: "streaks", at: 0.0 }, // 28: pink beam
  { from: 45, clip: "H", at: 0.3 }, // 36: silhouettes under the mirror ball
  { from: 56, clip: "bokeh", at: 0.5 }, // 45: blue streak
  // 53-68: a strobe of faces, one frame each in the reference
  { from: 66, clip: "D", at: 0.2 },
  { from: 69, clip: "J2", at: 0.4 },
  { from: 71, clip: "U", at: 0.4 },
  { from: 74, clip: "S", at: 0.7 },
  { from: 76, clip: "W", at: 0.6 },
  { from: 79, clip: "B", at: 1.0 },
  { from: 81, clip: "C", at: 0.7 },
  { from: 84, clip: "R", at: 1.0 },
  { from: 86, clip: "streaks", at: 1.5 }, // 69: orange flare
  { from: 91, clip: "bokeh", at: 1.5 }, // 73: bokeh
  { from: 94, clip: "bokeh", at: 2.5 }, // 75: the mirror ball
  { from: 110, clip: "streaks", at: 3.0 }, // 88: streak
  { from: 114, clip: "A", at: 3.0 }, // 91: spotlight over the crowd
  { from: 134, clip: "N", at: 0.3 }, // 107: the DJ from behind
  { from: 150, clip: "I", at: 0.5 }, // 120: girl in the haze
  { from: 164, clip: "E", at: 0.3 }, // 131: the crowd in pink
  { from: 178, clip: "L", at: 0.4 }, // 142: hands up under the lights
  { from: 190, clip: "streaks", at: 4.0 }, // 152: blurred light
  { from: 204, clip: "P", at: 0.3 }, // 163: blonde in yellow light
  { from: 210, clip: "V", at: 0.3 }, // 168: girl in orange light
  { from: 215, clip: "J", at: 0.3 }, // 172: girls in blue
  { from: 244, clip: "streaks", at: 5.0 }, // 195: purple beam
  { from: 250, clip: "G", at: 0.3 }, // 200: the room
  { from: 255, clip: "Y", at: 0.0 }, // 204: the crowd and the lights
  { from: 265, clip: "F", at: 1.0 }, // 212: the crowd under a pink streak
  { from: 285, clip: "X", at: 0.5 }, // 228: the crowd in red
  { from: 300, clip: "Q", at: 0.3 }, // 240: a streak across the crowd
  { from: 309, clip: "streaks", at: 2.5 }, // 247: pink leak
  { from: 315, clip: "O", at: 0.3 }, // 252: the crowd in pink
  // The reference's ending: the logo over the lights.
  { from: END_CARD, clip: "bokeh", at: 5.0 },
];

// Near-black frames between shots.
export const DARK: [number, number][] = [[130, 134]];

// The streak clip laid over a shot with a screen blend: [from, to, at].
export const OVERLAYS: [number, number, number][] = [
  [0, 3, 2.05],
  [265, 285, 0.4],
  [300, 309, 1.7],
];

// The logo fades in over the lights, holds, and the picture fades out.
export const END_LOGO = { in: END_CARD + 4, fadeFrom: VENUS4_DURATION - 8 };
