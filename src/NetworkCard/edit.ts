// Edit decision list for the Network Card reel. Word indexes refer to WORDS.

export type LineStyle = "plain" | "big" | "red";

export type Block = {
  at: number;
  // [number of words, style] per line, consumed in order from `at`
  lines: [number, LineStyle][];
  icon?: "pin";
};

export type Scene = "health" | "card" | "clinic" | "services";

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
      [2, "big"],
      [2, "red"],
    ],
  },
  {
    at: 19,
    lines: [
      [1, "plain"],
      [2, "red"],
    ],
  },
  {
    at: 22,
    lines: [
      [2, "plain"],
      [4, "plain"],
      [2, "plain"],
      [1, "big"],
    ],
  },
  {
    at: 31,
    lines: [
      [3, "plain"],
      [2, "plain"],
      [1, "big"],
    ],
  },
  {
    at: 37,
    lines: [
      [1, "plain"],
      [2, "red"],
    ],
  },
  {
    at: 40,
    lines: [
      [3, "plain"],
      [2, "big"],
    ],
  },
  {
    at: 45,
    lines: [
      [2, "plain"],
      [1, "red"],
    ],
  },
  {
    at: 48,
    lines: [[2, "big"]],
  },
  {
    at: 50,
    lines: [[2, "red"]],
  },
  {
    at: 52,
    lines: [[4, "plain"]],
  },
  {
    at: 56,
    lines: [
      [2, "plain"],
      [2, "big"],
    ],
  },
  {
    at: 68,
    lines: [
      [2, "plain"],
      [1, "red"],
    ],
  },
  {
    at: 71,
    lines: [
      [2, "plain"],
      [3, "big"],
    ],
  },
  {
    at: 76,
    lines: [[3, "plain"]],
  },
  {
    at: 79,
    lines: [
      [4, "plain"],
      [3, "plain"],
      [1, "red"],
    ],
  },
  {
    at: 87,
    lines: [
      [2, "plain"],
      [1, "big"],
      [2, "plain"],
    ],
  },
  {
    at: 98,
    lines: [
      [1, "plain"],
      [1, "big"],
      [3, "red"],
    ],
    icon: "pin",
  },
  {
    at: 103,
    lines: [[2, "big"]],
  },
];

// Single words shown in a red box instead of plain white.
export const RED_WORDS: number[] = [];

// Name lower third replaces captions for these words.
export const NAME_CARD = {
  from: 93,
  to: 97,
  name: "Federica Di Stefano",
  role: "Consulente junior · Generali Frascati",
};

export const CUTAWAYS: { from: number; to: number; scene: Scene }[] = [
  { from: 4, to: 11, scene: "health" },
  { from: 19, to: 30, scene: "card" },
  { from: 31, to: 44, scene: "clinic" },
  { from: 45, to: 55, scene: "services" },
];
