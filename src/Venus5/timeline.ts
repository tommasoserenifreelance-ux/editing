// Edit decision list for the Venus5 reel (30 fps), in the style of the
// "Circle" reference: people rising into the picture from below over the
// last shot on the beat, now and then a whip pan or a negative frame; the
// logo held in a girl's hands in the intro; then the logo itself flying in
// as polished chrome over the zooming crowd on the drop and landing on the
// club's neon sign. Cut to Claptone, "The Big Easy" (123 BPM), played from
// four beats before its drop (scripts/venus5_audio.py). Every clip is used
// once only; five come from the first two Venus reels.

import sign from "./sign.json";
import track from "./track.json";

export const VENUS5_FPS = 30;

// Frame of beat n; beat 0 is the drop's first kick.
const BEAT_FRAMES = (60 / 123.05) * VENUS5_FPS;
export const beat = (n: number) => Math.round(60.5 + n * BEAT_FRAMES);

export const END = beat(24); // white flash onto the logo
export const VENUS5_DURATION = 440; // public/venus5/music.m4a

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
// rise     rising from below over the end of the last shot, see-through and
//          smeared upwards, landing on the cut, milky for two frames, clear;
// rgb      colour channels split apart and snapping together;
// whip     smeared sideways out of the last shot and into this one;
// flash    milky white, blurred, clearing over three frames;
// negative two frames in negative, then washed out, then clear.
export type Entry = "rise" | "rgb" | "whip" | "flash" | "negative";

// Frames a rising shot overlaps the end of the last one.
export const RISE = 4;

export type Cut = {
  from: number;
  clip: keyof typeof CLIPS;
  // Second of the source clip shown on the first frame of the cut.
  at: number;
  entry: Entry;
  // Extra brightness for a dark clip.
  brighten?: number;
};

// Each cut lasts until the next one starts.
export const CUTS: Cut[] = [
  { from: 0, clip: "group", at: 0.6, entry: "rgb" },
  { from: beat(-3), clip: "drink", at: 2.3, entry: "whip" },
  { from: beat(-1), clip: "crowd2", at: 0.3, entry: "rise" },
  { from: beat(4), clip: "tank", at: 3.4, entry: "rise" },
  { from: beat(6), clip: "corset", at: 9.6, entry: "whip" },
  { from: beat(8), clip: "kiss", at: 0.3, entry: "rise" },
  { from: beat(9), clip: "burgundy", at: 1.3, entry: "rise" },
  { from: beat(10), clip: "white", at: 0.4, entry: "negative" },
  { from: beat(11), clip: "pair", at: 2.6, entry: "rise" },
  { from: beat(13), clip: "dance", at: 0.5, entry: "rise" },
  { from: beat(14), clip: "offshoulder", at: 2.3, entry: "negative" },
  { from: beat(15), clip: "black", at: 1.6, entry: "rise" },
  { from: beat(16), clip: "blowing", at: 0.2, entry: "rise" },
  { from: beat(17), clip: "blazer", at: 2.3, entry: "whip", brighten: 1.7 },
  { from: beat(18), clip: "cross", at: 1.0, entry: "rise" },
  { from: beat(19), clip: "drink2", at: 2.3, entry: "rise" },
  { from: beat(21), clip: "purple", at: 2.0, entry: "negative" },
];

// The logo in the girl's hands: it rides on her cup (src/Venus5/track.json,
// scripts/venus5_track.py) until a white flash takes it away, and the shot
// carries on with echo trails.
export const HELD_LOGO = {
  from: beat(-3),
  flash: beat(-2),
  to: beat(-1),
  track: track as { from: number; fps: number; points: number[][] },
};

// The chrome logo flying in over the crowd, zooming behind it: in big from
// the lower right, settling in the middle, a white flash on the next beat,
// then flying up onto the club's neon sign and staying on it as the camera
// moves (src/Venus5/sign.json, scripts/venus5_track_sign.py).
export const BIG_LOGO = {
  from: beat(1),
  settle: beat(1) + 12,
  flash: beat(2),
  lift: beat(2) + 4,
  land: beat(3),
  to: beat(4),
  sign: sign as { from: number; fps: number; points: number[][] },
};

// Plain white flashes over everything.
export const WHITE: [number, number][] = [
  [HELD_LOGO.flash, HELD_LOGO.flash + 2],
  [END, END + 3],
];

// The client's sound effects (public/venus5/sfx), each lined up so its
// loudest moment (`peak`, in frames from the start of the file) lands on `at`.
const sfx = (file: string, at: number, peak: number, volume: number) => ({
  file,
  from: at - peak,
  volume,
});

const SWOOSHES = ["swoosh-7", "swoosh-15", "swoosh-10"];

// The riser into the drop; a swoosh on every shot rising in and every whip
// pan, and on the logo flying in and up onto the sign; a camera shutter on
// every negative, every plain white flash and the logo landing.
export const SFX: { file: string; from: number; volume: number }[] = [
  sfx("riser", beat(0), 55, 0.45),
  ...CUTS.filter((cut) => cut.entry === "whip" || cut.entry === "rise").map(
    (cut, i) => sfx(SWOOSHES[i % SWOOSHES.length], cut.from, 14, 0.42),
  ),
  sfx("swoosh-10", BIG_LOGO.from + 4, 14, 0.6),
  sfx("swoosh-15", BIG_LOGO.land - 2, 14, 0.5),
  sfx("shutter", BIG_LOGO.land, 1, 0.45),
  ...CUTS.filter((cut) => cut.entry === "negative").map((cut) =>
    sfx("shutter", cut.from, 1, 0.45),
  ),
  ...WHITE.map(([at]) => sfx("shutter", at, 1, 0.45)),
];
