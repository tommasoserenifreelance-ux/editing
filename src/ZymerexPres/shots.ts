// When the shot is on Alice (right) instead of Elena (left), source seconds:
// a reaction shot while Elena introduces her, and the closing lines.
const ALICE: [number, number][] = [
  [5.3, 15.35],
  [27.8, 40],
];
export const interviewerTalks = (src: number) => ALICE.some(([a, b]) => src >= a && src < b);
