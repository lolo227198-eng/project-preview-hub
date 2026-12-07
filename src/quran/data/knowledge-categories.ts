import { makeLevels, text, type QuizCategory, type QuizCategoryId, type QuizQuestion } from "@/quran/lib/knowledge-types";
import { fiqhLevels, fiqhQuestions } from "./knowledge-fiqh";
import { quranLevels, quranExtra } from "./knowledge-quran";
import { historyLevels, historyQuestions } from "./knowledge-history";

// Mixed: unused fiqh and history questions plus extra Quran questions, interleaved per difficulty.
const fiqhExtra = fiqhQuestions.slice(150);
const historyExtra = historyQuestions.slice(150);
const mixedPool: QuizQuestion[] = [];
for (let level = 0; level < 3; level++) {
  const parts = [fiqhExtra.slice(level * 24, level * 24 + 24), quranExtra.slice(level * 25, level * 25 + 25),
    historyQuestions.slice(level * 50, level * 50 + 50).filter((_, i) => i % 10 === 3)];
  const merged: QuizQuestion[] = [];
  for (let i = 0; merged.length < 50 && i < 60; i++) for (const part of parts) if (part[i] && merged.length < 50) merged.push(part[i]!);
  while (merged.length < 50) merged.push(historyExtra[merged.length % historyExtra.length]!);
  mixedPool.push(...merged.map(q => ({ ...q, id: `mixed-${q.id}` })));
}

export const quizCategories: QuizCategory[] = [
  { id: "fiqh", title: text("الفقه", "Fiqh"), description: text("أحكام العبادات والمعاملات", "Rulings of worship and daily life"), levels: fiqhLevels },
  { id: "quran", title: text("القرآن الكريم", "The Holy Quran"), description: text("السور وترتيبها وآياتها", "Surahs, their order and verses"), levels: quranLevels },
  { id: "history", title: text("التاريخ الإسلامي", "Islamic History"), description: text("السيرة والخلفاء والفتوحات", "Seerah, caliphs and conquests"), levels: historyLevels },
  { id: "mixed", title: text("منوّعات", "Mixed"), description: text("خليط من كل الأقسام", "A blend of every section"), levels: makeLevels("mixed", mixedPool) },
];

export const getCategory = (id: QuizCategoryId) => quizCategories.find(c => c.id === id)!;
/** Questions used by the daily window, drawn from every section. */
export const dailyPool: QuizQuestion[] = quizCategories.flatMap(c => c.levels[0]!.stages.flat().filter((_, i) => i % 5 === 0));
