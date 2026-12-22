// Edit decision list for the Sara (sub agenzia Santa Maria delle Mole) reel. Word indexes refer to WORDS.

export type LineStyle = "plain" | "big" | "red";

export type Block = {
  at: number;
  // [number of words, style] per line, consumed in order from `at`
  lines: [number, LineStyle][];
  icon?: "pin";
};

export type Scene = "experience" | "clients" | "since" | "values" | "map";

export const BLOCKS: Block[] = [
  {
    at: 11,
    lines: [
      [2, "plain"],
      [2, "red"],
    ],
  },
  {
    at: 15,
    lines: [
      [3, "plain"],
      [1, "big"],
      [1, "plain"],
    ],
  },
  {
    at: 20,
    lines: [
      [2, "plain"],
      [1, "red"],
      [2, "big"],
    ],
  },
  {
    at: 25,
    lines: [
      [2, "plain"],
      [1, "red"],
    ],
  },
  {
    at: 28,
    lines: [
      [3, "plain"],
      [2, "plain"],
    ],
  },
  {
    at: 33,
    lines: [
      [1, "plain"],
      [2, "big"],
      [2, "red"],
    ],
  },
  {
    at: 38,
    lines: [
      [4, "plain"],
      [3, "big"],
    ],
  },
  {
    at: 48,
    lines: [
      [1, "red"],
      [1, "red"],
      [3, "plain"],
      [1, "big"],
    ],
  },
  {
    at: 54,
    lines: [
      [2, "plain"],
      [4, "plain"],
    ],
  },
  {
    at: 60,
    lines: [
      [2, "plain"],
      [1, "red"],
    ],
  },
  {
    at: 63,
    lines: [[5, "plain"]],
  },
  {
    at: 68,
    lines: [
      [3, "plain"],
      [1, "big"],
    ],
  },
  {
    at: 72,
    lines: [
      [3, "plain"],
      [2, "big"],
      [2, "red"],
    ],
    icon: "pin",
  },
  {
    at: 79,
    lines: [
      [3, "plain"],
      [1, "big"],
    ],
  },
  {
    at: 83,
    lines: [
      [3, "plain"],
      [2, "red"],
    ],
    icon: "pin",
  },
  {
    at: 88,
    lines: [[2, "big"]],
  },
];

// Single words shown in a red box instead of plain white.
export const RED_WORDS: number[] = [];

// Name lower third replaces captions for these words.
export const NAME_CARD = {
  from: 2,
  to: 10,
  name: "Sara",
  role: "Consulente assicurativa · Generali Frascati",
};

export const CUTAWAYS: { from: number; to: number; scene: Scene }[] = [
  { from: 11, to: 14, scene: "experience" },
  { from: 15, to: 24, scene: "clients" },
  { from: 25, to: 37, scene: "since" },
  { from: 48, to: 53, scene: "values" },
  { from: 72, to: 87, scene: "map" },
];
