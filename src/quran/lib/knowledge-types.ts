export type AppText = { ar: string; en: string };
export type QuizCategoryId = "fiqh" | "quran" | "history" | "mixed";
export type QuestionDifficulty = "easy" | "hard" | "very-hard";
export type QuizQuestion = {
  id: string;
  prompt: AppText;
  options: [AppText, AppText, AppText];
  correct: number;
  explanation: AppText;
  difficulty?: QuestionDifficulty;
  reference?: AppText;
};
export type QuizLevel = { number: number; difficulty: AppText; stages: QuizQuestion[][] };
export type QuizCategory = { id: QuizCategoryId; title: AppText; description: AppText; levels: QuizLevel[] };
export const LEVELS_PER_CATEGORY = 5;
export const STAGES_PER_LEVEL = 5;
export const QUESTIONS_PER_STAGE = 10;
export const MAX_OPEN_LEVELS = 2;
export const LEVEL_UNLOCK_COST = 300;
export const DAILY_QUESTION_POINTS = 5;
export const STAGE_COMPLETE_POINTS = 60;
export const REWARDED_AD_POINTS = 30;
export const text = (ar: string, en: string): AppText => ({ ar, en });
export function question(
  id: string, ar: string, en: string, correctAr: string, correctEn: string,
  wrongOneAr: string, wrongOneEn: string, wrongTwoAr: string, wrongTwoEn: string,
  explanationAr: string, explanationEn: string, correct = 0, referenceAr?: string, referenceEn?: string,
): QuizQuestion {
  const answer = text(correctAr, correctEn);
  const wrongOne = text(wrongOneAr, wrongOneEn);
  const wrongTwo = text(wrongTwoAr, wrongTwoEn);
  const options: [AppText, AppText, AppText] = correct === 0 ? [answer, wrongOne, wrongTwo]
    : correct === 1 ? [wrongOne, answer, wrongTwo] : [wrongOne, wrongTwo, answer];
  return { id, prompt: text(ar, en), options, correct, explanation: text(explanationAr, explanationEn),
    ...(referenceAr && referenceEn ? { reference: text(referenceAr, referenceEn) } : {}) };
}

/** Recall for easy; ordered two-fact reasoning for hard; ordered three-fact reasoning for very hard.
 * Each stage contains exactly 3 easy, 4 hard and 3 very-hard questions, independent of level.
 * Later levels draw further into the detailed source bank. */
export function makeLevels(category: QuizCategoryId, source: QuizQuestion[]): QuizLevel[] {
  const seen = new Set<string>();
  const questions = source.filter(q => { const key = `${q.prompt.ar}|${q.options[q.correct]?.ar}`; if (seen.has(key)) return false; seen.add(key); return true; });
  if (questions.length < 100) throw new Error(`Insufficient question bank: ${category}`);
  const at = (index: number) => {
    const q = questions[index % questions.length];
    if (!q) throw new Error("Missing quiz question");
    return q;
  };
  const join = (parts: AppText[], separator = " · "): AppText => text(parts.map(p => p.ar).join(separator), parts.map(p => p.en).join(separator));
  // Non-repeating draw: easy questions come from the start of the bank, each used once per category;
  // challenge parts come from the rest, consumed sequentially so no fact repeats within a stage
  // and the same combination never appears twice.
  const easyCount = LEVELS_PER_CATEGORY * STAGES_PER_LEVEL * 3;
  const easyBank = questions.slice(0, Math.min(easyCount, Math.floor(questions.length / 2)));
  const rest = questions.slice(easyBank.length);
  const part = (n: number) => {
    const cycle = Math.floor(n / rest.length);
    const q = rest[(n + cycle * 7) % rest.length];
    if (!q) throw new Error("Missing quiz question");
    return q;
  };
  let cursor = 0;
  function challenge(index: number, count: 2 | 3, difficulty: QuestionDifficulty): QuizQuestion {
    const parts = Array.from({ length: count }, () => part(cursor++));
    const correct = index % 3;
    const answers = parts.map(q => q.options[q.correct] ?? q.options[0]);
    const distractor = (shift: number) => join(parts.map((q, i) => i === shift % count ? q.options[(q.correct + 1) % 3] ?? q.options[0] : answers[i] ?? q.options[0]));
    const right = join(answers);
    const wrongOne = distractor(0);
    const wrongTwo = distractor(1);
    return {
      id: `${category}-${difficulty}-${index}`,
      difficulty,
      prompt: text(`أجب بالترتيب:\n${parts.map((q, i) => `${i + 1}. ${q.prompt.ar}`).join("\n")}`, `Answer in order:\n${parts.map((q, i) => `${i + 1}. ${q.prompt.en}`).join("\n")}`),
      options: correct === 0 ? [right, wrongOne, wrongTwo] : correct === 1 ? [wrongOne, right, wrongTwo] : [wrongOne, wrongTwo, right],
      correct,
      explanation: join(parts.map(q => q.explanation), "\n"),
    };
  }
  const labels = [text("البداية", "First steps"), text("المستكشف", "Explorer"), text("المتحدّي", "Challenger"), text("الخبير", "Expert"), text("بطل المعرفة", "Knowledge champion")];
  return Array.from({ length: LEVELS_PER_CATEGORY }, (_, level) => ({
    number: level + 1,
    difficulty: labels[level] ?? text("التحدّي", "Challenge"),
    stages: Array.from({ length: STAGES_PER_LEVEL }, (_, stage) => {
      const offset = level * STAGES_PER_LEVEL + stage;
      const easy = Array.from({ length: 3 }, (_, i) => ({ ...(easyBank[(offset * 3 + i) % easyBank.length] ?? at(offset * 3 + i)), id: `${category}-easy-${offset * 3 + i}`, difficulty: "easy" as const }));
      const hard = Array.from({ length: 4 }, (_, i) => challenge(offset * 4 + i, 2, "hard"));
      const veryHard = Array.from({ length: 3 }, (_, i) => challenge(offset * 3 + i, 3, "very-hard"));
      return [easy[0], hard[0], veryHard[0], hard[1], easy[1], veryHard[1], hard[2], easy[2], hard[3], veryHard[2]].filter((q): q is QuizQuestion => Boolean(q));
    }),
  }));
}
