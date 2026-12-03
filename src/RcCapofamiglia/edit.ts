// Edit decision list for the "RC capofamiglia" reel. Word indexes refer to
// WORDS.

export type LineStyle = "plain" | "big" | "red";

export type Block = {
  at: number;
  // [number of words, style] per line, consumed in order from `at`
  lines: [number, LineStyle][];
  icon?: "pin";
  // a line not spoken in the audio, shown first (e.g. the town name)
  prefix?: [string, LineStyle];
};

export type Scene =
  | "window"
  | "dog"
  | "bill"
  | "shield"
  | "who"
  | "parachute"
  | "ski"
  | "agency";

export const BLOCKS: Block[] = [
  {
    at: 0,
    lines: [
      [2, "plain"],
      [2, "red"],
    ],
  },
  {
    at: 4,
    lines: [
      [4, "plain"],
      [1, "big"],
      [2, "red"],
    ],
  },
  {
    at: 11,
    lines: [
      [3, "plain"],
      [2, "big"],
      [3, "red"],
    ],
  },
  {
    at: 19,
    lines: [
      [2, "plain"],
      [3, "red"],
    ],
  },
  {
    at: 24,
    lines: [
      [2, "plain"],
      [1, "big"],
      [2, "red"],
    ],
  },
  {
    at: 29,
    lines: [
      [4, "plain"],
      [2, "plain"],
      [1, "big"],
    ],
  },
  {
    at: 36,
    lines: [[3, "plain"]],
  },
  {
    at: 39,
    lines: [
      [1, "plain"],
      [2, "big"],
      [1, "red"],
    ],
  },
  {
    at: 51,
    lines: [
      [1, "plain"],
      [1, "big"],
      [1, "red"],
      [2, "plain"],
    ],
  },
  {
    at: 56,
    lines: [
      [2, "plain"],
      [3, "plain"],
      [2, "red"],
    ],
  },
  {
    at: 63,
    lines: [
      [3, "plain"],
      [2, "red"],
    ],
  },
  {
    at: 68,
    lines: [
      [2, "plain"],
      [1, "big"],
    ],
  },
  {
    at: 71,
    lines: [
      [2, "plain"],
      [2, "red"],
    ],
  },
  {
    at: 75,
    lines: [
      [4, "plain"],
      [1, "big"],
      [3, "red"],
    ],
  },
  {
    at: 92,
    lines: [
      [2, "plain"],
      [3, "red"],
    ],
  },
  {
    at: 97,
    lines: [
      [3, "plain"],
      [1, "big"],
    ],
  },
  {
    at: 101,
    lines: [
      [3, "plain"],
      [1, "red"],
    ],
  },
  {
    at: 105,
    lines: [
      [1, "plain"],
      [2, "big"],
      [1, "red"],
    ],
  },
  {
    at: 115,
    lines: [
      [3, "plain"],
      [2, "big"],
    ],
  },
  {
    at: 120,
    prefix: ["Frascati", "big"],
    lines: [
      [2, "plain"],
      [2, "red"],
    ],
    icon: "pin",
  },
];

// Single words shown in a red box instead of plain white.
export const RED_WORDS: number[] = [47];

// Name lower third replaces captions for these words.
export const NAME_CARD = {
  from: 111,
  to: 114,
  name: "Ilenia Rubino",
  role: "Consulente assicurativo · Generali",
};

// `hold` keeps the graphic on until the end card (it hides the light change
// on the last line).
export const CUTAWAYS: {
  from: number;
  to: number;
  scene: Scene;
  hold?: boolean;
}[] = [
  { from: 4, to: 18, scene: "window" },
  { from: 19, to: 28, scene: "dog" },
  { from: 39, to: 42, scene: "bill" },
  { from: 51, to: 55, scene: "shield" },
  { from: 63, to: 74, scene: "who" },
  { from: 75, to: 82, scene: "parachute" },
  { from: 92, to: 96, scene: "ski" },
  { from: 115, to: 123, scene: "agency", hold: true },
];
