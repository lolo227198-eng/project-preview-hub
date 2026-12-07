import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, XCircle, Lock } from "lucide-react";
import { useLanguage } from "@/quran/components/language-provider";
import { useKnowledge } from "@/quran/components/knowledge-provider";
import { getCategory } from "@/quran/data/knowledge-categories";
import { isStageUnlocked } from "@/quran/lib/knowledge-progress";
import type { AppText, QuizCategoryId } from "@/quran/lib/knowledge-types";

/** A stage passes with at least this many correct answers out of 10. */
export const PASS_SCORE = 7;

export default function QuizPlay({ category, level, stage }: { category: QuizCategoryId; level: number; stage: number }) {
  const { language, dir } = useLanguage();
  const L = (t: AppText) => t[language];
  const tr = (ar: string, en: string) => (language === "ar" ? ar : en);
  const { progress, ready, finishStage } = useKnowledge();
  const cat = getCategory(category);
  const questions = cat.levels[level - 1]?.stages[stage - 1] ?? [];
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const back = <Link to="/knowledge" className="rounded-full border border-border bg-card px-5 py-2 text-sm font-semibold text-primary">{tr("العودة إلى المستويات", "Back to levels")}</Link>;

  if (ready && !isStageUnlocked(progress, category, level, stage) && !finished) {
    return <main dir={dir} className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center"><Lock className="size-10 text-muted-foreground" /><p className="text-primary">{tr("هذه المرحلة مغلقة بعد.", "This stage is still locked.")}</p>{back}</main>;
  }
  const q = questions[index];
  if (finished || !q) {
    const passed = score >= PASS_SCORE;
    return (
      <main dir={dir} className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
        {passed ? <CheckCircle2 className="size-14 text-accent" /> : <XCircle className="size-14 text-destructive" />}
        <h1 className="font-serif text-2xl font-bold text-primary">{passed ? tr("أحسنت! اجتزت المرحلة", "Well done! Stage passed") : tr("حاول مرة أخرى", "Try again")}</h1>
        <p className="text-muted-foreground">{tr(`نتيجتك ${score} من ${questions.length}`, `You scored ${score} of ${questions.length}`)}{!passed && tr(` — تحتاج ${PASS_SCORE} على الأقل`, ` — you need at least ${PASS_SCORE}`)}</p>
        <div className="flex flex-wrap justify-center gap-2">
          {!passed && <button onClick={() => { setIndex(0); setScore(0); setChosen(null); setFinished(false); }} className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">{tr("إعادة المرحلة", "Retry stage")}</button>}
          {back}
        </div>
      </main>
    );
  }

  function answer(i: number) {
    if (chosen !== null) return;
    setChosen(i);
    if (i === q!.correct) setScore(s => s + 1);
  }
  function next() {
    if (index + 1 >= questions.length) {
      const total = score;
      if (total >= PASS_SCORE) finishStage(category, level, stage);
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    setChosen(null);
  }

  return (
    <main dir={dir} className="mx-auto flex min-h-screen max-w-xl flex-col px-4 pb-[calc(7rem+var(--ad-banner-height,0px))] pt-6">
      <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>{L(cat.title)} · {tr(`المستوى ${level} · المرحلة ${stage}`, `Level ${level} · Stage ${stage}`)}</span>
        <span>{index + 1}/{questions.length}</span>
      </div>
      <div className="mb-6 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-accent transition-all" style={{ width: `${((index + (chosen !== null ? 1 : 0)) / questions.length) * 100}%` }} /></div>
      <h1 className="mb-6 rounded-2xl border border-border bg-card p-5 text-center text-lg font-bold leading-8 text-primary shadow-sm">{L(q.prompt)}</h1>
      <div className="space-y-3">
        {q.options.map((opt, i) => {
          const state = chosen === null ? "" : i === q.correct ? "border-accent bg-accent/15" : i === chosen ? "border-destructive bg-destructive/10" : "opacity-60";
          return (
            <button key={i} onClick={() => answer(i)} className={`flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-background p-4 text-start font-semibold text-primary transition ${state}`}>
              <span className="min-w-0">{L(opt)}</span>
              {chosen !== null && i === q.correct && <CheckCircle2 className="size-5 shrink-0 text-accent" />}
              {chosen === i && i !== q.correct && <XCircle className="size-5 shrink-0 text-destructive" />}
            </button>
          );
        })}
      </div>
      {chosen !== null && (
        <div className="mt-5 space-y-4">
          <p className="rounded-xl bg-muted p-3 text-sm leading-6 text-primary">{chosen === q.correct ? tr("إجابة صحيحة ✓ ", "Correct ✓ ") : tr("إجابة خاطئة ✗ ", "Wrong ✗ ")}{L(q.explanation)}</p>
          <button onClick={next} className="w-full rounded-full bg-primary py-3 font-semibold text-primary-foreground">{index + 1 >= questions.length ? tr("عرض النتيجة", "See result") : tr("السؤال التالي", "Next question")}</button>
        </div>
      )}
    </main>
  );
}
