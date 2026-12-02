import {
  buildPhrases,
  timeline,
  TimedWords,
  wordFinder,
} from "../Bonaccorso/phrases";
import words from "./words.json";

export const FPS = 25;

// The footage arrives already cut tight, with no pauses left between the
// sentences, so it plays as one take; the overlays carry the shot changes.
export const SEGMENTS: [number, number][] = [[0, 61.35]];
export const CLIPS = SEGMENTS.map(([s, e]) => Math.round((e - s) * FPS));
export const TRANSITION = 6;
const time = timeline(FPS, CLIPS, TRANSITION);
export const { duration: DURATION, at } = time;

const PHRASES: string[][][] = [
  [
    ["s:Ti hanno sempre detto", "s:che dimagrire", "x:lentamente"],
    ["s:protegge dal", "c:recupero del peso"],
    ["s:ma uno", "b:studio clinico", "s:randomizzato"],
    ["s:pubblicato su", "x:The Lancet"],
    ["s:racconta una", "c:storia diversa"],
    ["n:200", "s:persone"],
    ["s:sono state assegnate"],
    ["s:a un percorso di dimagrimento", "x:rapido"],
    ["s:con una dieta", "c:fortemente ipocalorica"],
    ["s:di", "n:12", "s:settimane"],
    ["s:oppure a un percorso", "x:graduale"],
    ["s:di", "n:36", "s:settimane"],
    ["s:chi ha seguito il percorso", "c:rapido"],
    ["s:ha raggiunto l'obiettivo", "s:di perdita di peso"],
    ["n:nell'81%", "s:dei casi"],
    ["s:chi ha seguito il percorso", "x:graduale"],
    ["s:solo nel", "n:50%"],
    ["s:E dopo", "b:tre anni", "s:di mantenimento"],
    ["s:entrambi i gruppi", "s:avevano recuperato"],
    ["s:una quota", "x:simile", "s:del peso perso"],
    ["s:intorno al", "n:70%"],
    ["s:Quindi la vera", "c:domanda"],
    ["s:non è", "b:quanto velocemente", "s:perdo peso"],
    ["s:ma quale percorso", "x:riesco davvero"],
    ["s:a portare", "c:a termine"],
    ["s:e cosa mi aiuta a", "b:mantenere"],
    ["s:il risultato", "i:nel tempo"],
  ],
];

const timed = words as TimedWords;
export const phrases = buildPhrases(PHRASES, timed, CLIPS, time);
export const wordFrame = wordFinder(timed, time);
