import { useCurrentFrame, useVideoConfig } from "remotion";

// Edit of the Magnesio PMS "malinteso" interview (C9834 30/11, source seconds).
// The question becomes a blurred question card with a music bed; only real
// pauses (>=0.3 s below -29 dB) and the stumble "su tante, tanti aspetti"
// are cut.
export type Item = { kind: "seg"; a: number; b: number } | { kind: "card"; q: number };

export const ITEMS: Item[] = [
  { kind: "seg", a: 0.0, b: 7.28 },
  { kind: "seg", a: 7.62, b: 21.83 },
  { kind: "seg", a: 22.72, b: 31.77 },
  { kind: "seg", a: 31.95, b: 32.96 },
  { kind: "seg", a: 33.27, b: 36.18 },
  { kind: "seg", a: 36.69, b: 44.62 },
  { kind: "seg", a: 44.94, b: 57.09 },
  { kind: "seg", a: 57.32, b: 59.84 },
  { kind: "seg", a: 60.13, b: 74.37 },
  { kind: "seg", a: 74.6, b: 77.38 },
  { kind: "seg", a: 77.54, b: 81.55 },
  { kind: "seg", a: 82.02, b: 90.65 },
  { kind: "seg", a: 90.85, b: 100.95 },
];

export const CARD_SECONDS = 3.0;

/** Items (index into ITEMS) that start with a zoom-blur + whoosh: topic changes. */
export const TRANSITION_ITEMS = [];

const dur = (it: Item) => (it.kind === "card" ? CARD_SECONDS : it.b - it.a);
export const ITEM_OUT_STARTS: number[] = [];
{
  let acc = 0;
  for (const it of ITEMS) {
    ITEM_OUT_STARTS.push(acc);
    acc += dur(it);
  }
}
export const EDIT_END = ITEM_OUT_STARTS[ITEMS.length - 1] + dur(ITEMS[ITEMS.length - 1]);

const nextSegStart = (i: number) => {
  for (let k = i + 1; k < ITEMS.length; k++) {
    const it = ITEMS[k];
    if (it.kind === "seg") return it.a;
  }
  return 0;
};

export const itemAt = (out: number) => {
  let idx = 0;
  ITEM_OUT_STARTS.forEach((s, i) => {
    if (out >= s) idx = i;
  });
  return idx;
};

/** Output -> source. A card maps onto the (cut) seconds just before the next segment. */
export const outToSrc = (out: number) => {
  const i = itemAt(out);
  const it = ITEMS[i];
  const local = out - ITEM_OUT_STARTS[i];
  if (it.kind === "card") return nextSegStart(i) - (CARD_SECONDS - local);
  return i === ITEMS.length - 1 ? it.a + local : Math.min(it.a + local, it.b);
};

export const srcToOut = (src: number) => {
  let last = 0;
  for (let i = 0; i < ITEMS.length; i++) {
    const it = ITEMS[i];
    if (it.kind !== "seg") continue;
    if (src < it.a) return ITEM_OUT_STARTS[i];
    if (src <= it.b) return ITEM_OUT_STARTS[i] + (src - it.a);
    last = i;
  }
  const it = ITEMS[last] as { a: number; b: number };
  return ITEM_OUT_STARTS[last] + (src - it.a);
};

export const useSrcSec = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return outToSrc(frame / fps);
};
