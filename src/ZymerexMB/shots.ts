// Who is talking, by source time: the interviewer (left) asks the questions,
// the doctor (right) answers.
const W_TALKS: [number, number][] = [
  [0, 9.3],
  [33.3, 36.2],
  [47.1, 50.1],
  [74.6, 77.4],
];
export const interviewerTalks = (src: number) => W_TALKS.some(([a, b]) => src >= a && src < b);

