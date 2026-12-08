import meta from "./surah-meta.json";
import { makeLevels, text, type AppText, type QuizQuestion } from "@/quran/lib/knowledge-types";

type Surah = { number: number; name: string; englishName: string; numberOfAyahs: number; revelationType: string };
const surahs = meta as Surah[];
const ar = (s: Surah) => s.name.replace(/^سُورَةُ\s*/, "");
const en = (s: Surah) => s.englishName;
const isMeccan = (s: Surah) => s.revelationType === "Meccan";

// Deterministic shuffle so every install gets the same questions in the same order.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)]!;

function make(id: string, prompt: AppText, correct: AppText, wrong: [AppText, AppText], why: AppText): QuizQuestion {
  const pos = Math.floor(rand() * 3);
  const options = [...wrong];
  options.splice(pos, 0, correct);
  return { id, prompt, options: options as [AppText, AppText, AppText], correct: pos, explanation: why };
}

const numText = (n: number) => text(String(n), String(n));
function nearby(n: number, spread: number): [number, number] {
  const d1 = Math.max(1, Math.round(spread * (0.5 + rand())));
  const d2 = Math.max(1, Math.round(spread * (0.5 + rand())));
  const b = n - d2 >= 1 ? n - d2 : n + d1 + d2;
  return [n + d1, b];
}

function typeQ(i: number, pool: Surah[]): QuizQuestion {
  const s = pick(pool);
  const meccan = isMeccan(s);
  const others = surahs.filter(o => isMeccan(o) !== meccan && pool.includes(o));
  const w1 = pick(others.length >= 2 ? others : surahs.filter(o => isMeccan(o) !== meccan));
  let w2 = pick(surahs.filter(o => isMeccan(o) !== meccan && o !== w1));
  if (w2 === w1) w2 = surahs.find(o => isMeccan(o) !== meccan && o !== w1)!;
  const kindAr = meccan ? "مكية" : "مدنية";
  const kindEn = meccan ? "Meccan" : "Medinan";
  return make(`quran-${i}`, text(`أيّ هذه السور ${kindAr}؟`, `Which of these surahs is ${kindEn}?`),
    text(ar(s), en(s)), [text(ar(w1), en(w1)), text(ar(w2), en(w2))],
    text(`سورة ${ar(s)} سورة ${kindAr}.`, `Surah ${en(s)} is ${kindEn}.`));
}
function ayahQ(i: number, pool: Surah[]): QuizQuestion {
  const s = pick(pool);
  const [a, b] = nearby(s.numberOfAyahs, Math.max(2, Math.round(s.numberOfAyahs * 0.15)));
  return make(`quran-${i}`, text(`كم عدد آيات سورة ${ar(s)}؟`, `How many verses are in Surah ${en(s)}?`),
    numText(s.numberOfAyahs), [numText(a), numText(b)],
    text(`عدد آيات سورة ${ar(s)} ${s.numberOfAyahs} آية.`, `Surah ${en(s)} has ${s.numberOfAyahs} verses.`));
}
function orderQ(i: number, pool: Surah[]): QuizQuestion {
  const s = pick(pool);
  const fixed: [number, number] = s.number >= 112 ? [s.number - 1 - Math.floor(rand() * 2), s.number - 3 - Math.floor(rand() * 3)] : nearby(s.number, 3);
  return make(`quran-${i}`, text(`ما ترتيب سورة ${ar(s)} في المصحف؟`, `What is the position of Surah ${en(s)} in the Mushaf?`),
    numText(s.number), [numText(fixed[0]), numText(fixed[1])],
    text(`سورة ${ar(s)} هي السورة رقم ${s.number}.`, `Surah ${en(s)} is surah number ${s.number}.`));
}
function nextQ(i: number, pool: Surah[]): QuizQuestion {
  const s = pick(pool.filter(p => p.number < 114));
  const next = surahs[s.number]!;
  const w = surahs.filter(o => o !== next && o !== s && Math.abs(o.number - s.number) <= 6);
  const w1 = pick(w); const w2 = pick(w.filter(o => o !== w1));
  return make(`quran-${i}`, text(`ما السورة التي تأتي بعد سورة ${ar(s)} في المصحف؟`, `Which surah comes right after Surah ${en(s)}?`),
    text(ar(next), en(next)), [text(ar(w1), en(w1)), text(ar(w2), en(w2))],
    text(`بعد سورة ${ar(s)} تأتي سورة ${ar(next)}.`, `Surah ${en(next)} follows Surah ${en(s)}.`));
}

// Difficulty rises with the level: short familiar surahs first, then the whole Mushaf.
const easy = surahs.filter(s => s.number >= 78 || s.number <= 2);
const mid = surahs.filter(s => s.number >= 36);
const builders = [[typeQ, nextQ, orderQ], [typeQ, nextQ, ayahQ, orderQ], [ayahQ, orderQ, nextQ, typeQ]] as const;
const pools = [easy, mid, surahs];

function generate(offset: number, perLevel: number) {
  const out: QuizQuestion[] = [];
  for (let level = 0; level < 3; level++) {
    for (let k = 0; k < perLevel; k++) {
      const b = builders[level]!;
      out.push(b[k % b.length]!(offset + out.length + 1, pools[level]!));
    }
  }
  return out;
}

export const quranQuestions = generate(0, 50);
/** Extra Quran questions for the mixed section, 25 per difficulty. */
export const quranExtra = generate(1000, 25);
export const quranLevels = makeLevels("quran", [...quranQuestions, ...quranExtra, ...generate(2000, 120)]);
