// Edit decision list for the Venus5 reel (30 fps), in the style of the
// "Circle" reference: people rising into the picture from below over the
// last shot and crashing onto it on the beat, girls cut out of their shot
// flashing over the last one in negative and white before they come in, now
// and then a whip pan, a negative frame or a shot in black and white; then
// the logo itself flying in as polished chrome over the zooming crowd and
// landing exactly on the club's neon sign. Cut to Claptone, "The Big Easy"
// (123 BPM), played from four beats before its drop
// (scripts/venus5_audio.py). Every clip is used once only; five come from
// the first two Venus reels.

import sign from "./sign.json";

export const VENUS5_FPS = 30;

// Frame of beat n; beat 0 is the drop's first kick.
const BEAT_FRAMES = (60 / 123.05) * VENUS5_FPS;
export const beat = (n: number) => Math.round(60.5 + n * BEAT_FRAMES);

// The close, as in the first Venus reels: the last shot fading to black,
// "See you Friday" in yellow on black, then the logo.
export const FADE = beat(25); // the last shot starts fading to black
export const END = beat(26); // black
export const END_TEXT = {
  from: END + 5,
  in: END + 11,
  out: END + 45,
  to: END + 53,
};
export const END_LOGO = { from: END + 57, in: END + 65 };
export const VENUS5_DURATION = END + 130; // public/venus5/music.m4a

export const CLIPS = {
  group: "venus5/clips/group.mp4", // girls dancing in purple light
  tank: "venus5/clips/tank.mp4", // brunette in a black tank top
  blazer: "venus5/clips/blazer.mp4", // girl in a black blazer
  corset: "venus5/clips/corset.mp4", // dancer in a purple corset and gloves
  offshoulder: "venus5/clips/offshoulder.mp4", // brunette, off-shoulder
  drink: "venus5/clips/drink.mp4", // girl with a cup in both hands
  burgundy: "venus5/clips/burgundy.mp4", // brunette in a burgundy dress
  pair: "venus5/clips/pair.mp4", // two friends, burgundy and white
  black: "venus5/clips/black.mp4", // brunette in a black top
  drink2: "venus5/clips/drink2.mp4", // girl in black with a drink
  crowd2: "venus5/clips/crowd2.mp4", // the Venus sign over the crowd
  purple: "venus5/clips/purple.mp4", // dancer in a purple bodysuit
  // From the first two Venus reels.
  kiss: "nightlife/clips/t4.mp4", // brunette blowing a kiss, purple light
  white: "venus2/clips/8.mp4", // girl in a white top
  dance: "venus2/clips/dance.mp4", // girl dancing, hand up, purple
  blowing: "venus2/clips/6.mp4", // girl blowing a kiss
  cross: "venus2/clips/9.mp4", // girl with a cross necklace, lights
} as const;

// How a shot comes in, as in the reference:
// rise     rising from below over the end of the last shot, smeared upwards,
//          crashing down on the cut: milky, punched in and shaking;
// cutout   the girl cut out of her shot flashing over the last one, in
//          negative and in white, then the shot crashing in, in negative;
// rgb      colour channels split apart and snapping together;
// whip     smeared sideways out of the last shot and into this one;
// flash    milky white, blurred, clearing over three frames;
// negative two frames in negative, then washed out, then clear.
export type Entry = "rise" | "cutout" | "rgb" | "whip" | "flash" | "negative";

// Frames a rising shot overlaps the end of the last one.
export const RISE = 4;
// Frames the cut-out girl flashes before her shot comes in
// (public/venus5/cutouts, scripts/venus5_mattes.py).
export const CUTOUT = 8;

export type Cut = {
  from: number;
  clip: keyof typeof CLIPS;
  // Second of the source clip shown on the first frame of the cut.
  at: number;
  entry: Entry;
  // Extra brightness for a dark clip.
  brighten?: number;
  // In black and white.
  bw?: boolean;
};

// Each cut lasts until the next one starts.
export const CUTS: Cut[] = [
  { from: 0, clip: "drink", at: 1.8, entry: "rgb" },
  { from: beat(-2), clip: "group", at: 0.6, entry: "whip" },
  { from: beat(1), clip: "crowd2", at: 1.27, entry: "flash" },
  { from: beat(4), clip: "tank", at: 3.4, entry: "rise" },
  { from: beat(6), clip: "corset", at: 9.6, entry: "whip" },
  { from: beat(8), clip: "kiss", at: 0.3, entry: "cutout" },
  { from: beat(9), clip: "burgundy", at: 1.3, entry: "rise", bw: true },
  { from: beat(10), clip: "white", at: 0.4, entry: "negative" },
  { from: beat(11), clip: "pair", at: 2.6, entry: "rise" },
  { from: beat(13), clip: "dance", at: 0.5, entry: "cutout" },
  { from: beat(14), clip: "offshoulder", at: 2.3, entry: "negative" },
  { from: beat(15), clip: "black", at: 1.6, entry: "rise", bw: true },
  { from: beat(16), clip: "blowing", at: 0.2, entry: "rise" },
  { from: beat(17), clip: "blazer", at: 2.3, entry: "whip", brighten: 1.7 },
  { from: beat(18), clip: "cross", at: 1.0, entry: "rise", bw: true },
  { from: beat(19), clip: "drink2", at: 2.3, entry: "rise" },
  { from: beat(21), clip: "purple", at: 2.0, entry: "cutout" },
];

// A white flash on the girl with the cup, and echo trails after it.
export const ECHO = beat(-3);

// The chrome logo flying in big over the crowd, zooming behind it, and
// crashing down exactly onto the club's neon sign on the next beat, then
// staying on it as the camera moves (src/Venus5/sign.json, fitted by
// scripts/venus5_fit_sign.py: for each source frame the matrix taking the
// logo image onto the sign).
export const BIG_LOGO = {
  from: beat(1),
  land: beat(2),
  to: beat(4),
  sign: sign as { from: number; fps: number; matrices: number[][] },
};

// The client's voice-over (public/venus5/voice-*.mp3) and its captions, in
// yellow as in the first reels; frames from the start of each file.
export const VOICE = [
  {
    file: "voice-intro",
    from: 4,
    captions: [
      { text: "The night breathes.", from: 1, to: 52 },
      { text: "It never sleeps.", from: 69, to: 117 },
    ],
  },
  {
    file: "voice-outro",
    from: beat(19) + 4,
    captions: [
      { text: "Every Friday in Florence", from: 2, to: 61 },
      { text: "is Venus.", from: 62, to: 96 },
    ],
  },
];

// Plain white flashes over everything.
export const WHITE: [number, number][] = [
  [ECHO, ECHO + 2],
  [beat(0), beat(0) + 2],
];

// The client's sound effects (public/venus5/sfx), each lined up so its
// loudest moment (`peak`, in frames from the start of the file) lands on `at`.
const sfx = (file: string, at: number, peak: number, volume: number) => ({
  file,
  from: at - peak,
  volume,
});

const SWOOSHES = ["swoosh-7", "swoosh-15", "swoosh-10"];

// The riser into the drop; a swoosh into every shot rising in, every whip
// pan and the logo flying in; a low boom on every shot crashing in and on
// the logo landing; a camera shutter on every negative, every cut-out flash,
// every plain white flash and the logo landing.
const crashing = CUTS.filter(
  (cut) => cut.entry === "rise" || cut.entry === "cutout",
);
export const SFX: { file: string; from: number; volume: number }[] = [
  sfx("riser", beat(0), 55, 0.45),
  ...CUTS.filter((cut) => cut.entry !== "negative" && cut.from > 0).map(
    (cut, i) => sfx(SWOOSHES[i % SWOOSHES.length], cut.from, 14, 0.4),
  ),
  ...crashing.map((cut) => sfx("boom", cut.from, 0, 0.16)),
  ...CUTS.filter((cut) => cut.entry === "cutout").flatMap((cut) =>
    [CUTOUT, CUTOUT - 2, CUTOUT - 4].map((k) =>
      sfx("shutter", cut.from - k, 1, 0.35),
    ),
  ),
  sfx("swoosh-10", BIG_LOGO.from + 3, 14, 0.6),
  sfx("swoosh-15", BIG_LOGO.land - 1, 14, 0.5),
  sfx("boom", BIG_LOGO.land, 0, 0.3),
  sfx("shutter", BIG_LOGO.land, 1, 0.5),
  ...CUTS.filter(
    (cut) => cut.entry === "negative" || cut.entry === "cutout",
  ).map((cut) => sfx("shutter", cut.from, 1, 0.45)),
  ...WHITE.map(([at]) => sfx("shutter", at, 1, 0.45)),
];
