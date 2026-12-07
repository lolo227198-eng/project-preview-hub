export type AppText = { ar: string; en: string };
export type QuizCategoryId = "fiqh" | "quran" | "history" | "mixed";

export type QuizQuestion = {
  id: string;
  prompt: AppText;
  options: [AppText, AppText, AppText];
  correct: number;
  explanation: AppText;
  reference?: AppText;
};

export type QuizLevel = {
  number: number;
  difficulty: AppText;
  stages: QuizQuestion[][];
};

export type QuizCategory = {
  id: QuizCategoryId;
  title: AppText;
  description: AppText;
  levels: QuizLevel[];
};

export const STAGES_PER_LEVEL = 5;
export const QUESTIONS_PER_STAGE = 10;
export const MAX_OPEN_LEVELS = 2;
export const LEVEL_UNLOCK_COST = 300;
export const DAILY_QUESTION_POINTS = 5;
export const REWARDED_AD_POINTS = 30;

export const text = (ar: string, en: string): AppText => ({ ar, en });

export function question(
  id: string,
  ar: string,
  en: string,
  correctAr: string,
  correctEn: string,
  wrongOneAr: string,
  wrongOneEn: string,
  wrongTwoAr: string,
  wrongTwoEn: string,
  explanationAr: string,
  explanationEn: string,
  correct = 0,
  referenceAr?: string,
  referenceEn?: string,
): QuizQuestion {
  const answers = [text(correctAr, correctEn), text(wrongOneAr, wrongOneEn), text(wrongTwoAr, wrongTwoEn)];
  const ordered = correct === 0 ? answers : correct === 1
    ? [answers[1]!, answers[0]!, answers[2]!]
    : [answers[1]!, answers[2]!, answers[0]!];
  return {
    id,
    prompt: text(ar, en),
    options: ordered as [AppText, AppText, AppText],
    correct,
    explanation: text(explanationAr, explanationEn),
    ...(referenceAr && referenceEn ? { reference: text(referenceAr, referenceEn) } : {}),
  };
}

export function makeLevels(category: QuizCategoryId, questions: QuizQuestion[]): QuizLevel[] {
  const labels = [
    text("سهل إلى متوسط", "Easy to intermediate"),
    text("متوسط إلى صعب", "Intermediate to hard"),
    text("صعب إلى صعب جدًا", "Hard to very hard"),
  ];
  return labels.map((difficulty, levelIndex) => ({
    number: levelIndex + 1,
    difficulty,
    stages: Array.from({ length: STAGES_PER_LEVEL }, (_, stageIndex) =>
      questions.slice(levelIndex * 50 + stageIndex * 10, levelIndex * 50 + stageIndex * 10 + 10),
    ),
  }));
}
