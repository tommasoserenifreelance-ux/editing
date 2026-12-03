// Who is on screen and how tight, by source time. W = interviewer (left),
// M = doctor (right), wide = two-shot. Vertical has no two-shot: "wide"
// becomes a looser crop on whoever is talking.
export type Shot = "wide" | "W" | "M" | "Mc";

export const SHOTS: [number, Shot][] = [
  [0, "wide"],
  [4.0, "W"],
  [9.6, "M"],
  [16.84, "Mc"],
  [22.6, "wide"],
  [28.46, "Mc"],
  [33.3, "W"],
  [36.7, "M"],
  [43.34, "Mc"],
  [47.14, "W"],
  [50.2, "M"],
  [57.6, "wide"],
  [64.62, "Mc"],
  [68.72, "M"],
  [74.6, "W"],
  [77.5, "M"],
  [85.62, "Mc"],
  [90.34, "wide"],
  [97.34, "Mc"],
];

// interviewer talking (source seconds)
const W_TALKS: [number, number][] = [
  [0, 9.3],
  [33.3, 36.2],
  [47.1, 50.1],
  [74.6, 77.4],
];
export const interviewerTalks = (src: number) => W_TALKS.some(([a, b]) => src >= a && src < b);

export const shotAt = (src: number): { shot: Shot; since: number } => {
  let i = 0;
  SHOTS.forEach(([s], k) => {
    if (src >= s) i = k;
  });
  return { shot: SHOTS[i][1], since: SHOTS[i][0] };
};

// Crop windows on the 1920x1080 source: centre (cx, cy) and crop height ch.
type Crop = { cx: number; cy: number; ch: number };
export const CROPS_H: Record<Shot, Crop> = {
  wide: { cx: 960, cy: 540, ch: 1080 },
  W: { cx: 720, cy: 430, ch: 640 },
  M: { cx: 1180, cy: 470, ch: 820 },
  Mc: { cx: 1230, cy: 420, ch: 600 },
};
export const cropV = (shot: Shot, interviewer: boolean): Crop => {
  if (interviewer) return shot === "wide" ? { cx: 705, cy: 540, ch: 1080 } : { cx: 705, cy: 500, ch: 940 };
  if (shot === "wide") return { cx: 1235, cy: 540, ch: 1080 };
  if (shot === "Mc") return { cx: 1235, cy: 480, ch: 860 };
  return { cx: 1235, cy: 520, ch: 1000 };
};
