import { makeLevels, text, type QuizCategory, type QuizCategoryId, type QuizQuestion } from "@/quran/lib/knowledge-types";
import { fiqhLevels, fiqhQuestions } from "./knowledge-fiqh";
import { quranLevels, quranQuestions } from "./knowledge-quran";
import { historyLevels, historyQuestions } from "./knowledge-history";
const mixedPool: QuizQuestion[] = [];
for (let i = 0; i < Math.max(fiqhQuestions.length, quranQuestions.length, historyQuestions.length); i++) {
  for (const pool of [fiqhQuestions, quranQuestions, historyQuestions]) {
    const q = pool[i];
    if (q) mixedPool.push({ ...q, id: `mixed-${q.id}` });
  }
}
export const quizCategories: QuizCategory[] = [
  { id: "fiqh", title: text("الفقه", "Fiqh"), description: text("أحكام العبادات والمعاملات", "Rulings of worship and daily life"), levels: fiqhLevels },
  { id: "quran", title: text("القرآن الكريم", "The Holy Quran"), description: text("السور وترتيبها وآياتها", "Surahs, their order and verses"), levels: quranLevels },
  { id: "history", title: text("التاريخ الإسلامي", "Islamic History"), description: text("السيرة والخلفاء والفتوحات", "Seerah, caliphs and conquests"), levels: historyLevels },
  { id: "mixed", title: text("منوّعات", "Mixed"), description: text("خليط من كل الأقسام", "A blend of every section"), levels: makeLevels("mixed", mixedPool) },
];
export function getCategory(id: QuizCategoryId): QuizCategory {
  const category = quizCategories.find(c => c.id === id);
  if (!category) throw new Error("Unknown quiz category");
  return category;
}
export const dailyPool = quizCategories.flatMap(c => c.levels[0]?.stages.flat().filter(q => q.difficulty === "easy") ?? []);
