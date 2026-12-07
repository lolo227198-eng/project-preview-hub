import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Lock, CheckCircle2, PlayCircle, Coins, Clapperboard, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/quran/components/language-provider";
import { useKnowledge } from "@/quran/components/knowledge-provider";
import { quizCategories } from "@/quran/data/knowledge-categories";
import { LEVEL_UNLOCK_COST, REWARDED_AD_POINTS, STAGES_PER_LEVEL, type AppText, type QuizCategoryId } from "@/quran/lib/knowledge-types";
import { checkPointUnlock, completedLevels, isStageUnlocked } from "@/quran/lib/knowledge-progress";
import { adsAvailable, showRewarded } from "@/quran/lib/ads";

export default function KnowledgePage() {
  const { language, dir } = useLanguage();
  const L = (t: AppText) => t[language];
  const tr = (ar: string, en: string) => (language === "ar" ? ar : en);
  const { progress, buyNextLevel, earnPoints } = useKnowledge();
  const [active, setActive] = useState<QuizCategoryId>("fiqh");
  const [notice, setNotice] = useState("");
  const [watching, setWatching] = useState(false);
  const category = quizCategories.find(c => c.id === active)!;
  const done = new Set(completedLevels(progress, active));
  const unlock = checkPointUnlock(progress, active);
  const Arrow = dir === "rtl" ? ChevronLeft : ChevronRight;

  async function watchAd() {
    if (!adsAvailable()) { setNotice(tr("الإعلانات متاحة داخل تطبيق الهاتف فقط.", "Video ads are available in the phone app only.")); return; }
    setWatching(true);
    const ok = await showRewarded();
    setWatching(false);
    if (ok) { earnPoints(REWARDED_AD_POINTS); setNotice(tr(`أُضيفت ${REWARDED_AD_POINTS} نقطة إلى رصيدك 🎉`, `${REWARDED_AD_POINTS} points added 🎉`)); }
    else setNotice(tr("لم يكتمل الإعلان أو لا يتوفر إعلان الآن، ولم تخسر شيئًا.", "The ad didn't finish or none is available; you lost nothing."));
  }

  function buy() {
    if (unlock.ok) { buyNextLevel(active); setNotice(tr(`فُتح المستوى ${unlock.level}!`, `Level ${unlock.level} unlocked!`)); return; }
    const msg = {
      points: tr(`تحتاج ${LEVEL_UNLOCK_COST} نقطة لفتح المستوى التالي.`, `You need ${LEVEL_UNLOCK_COST} points to unlock the next level.`),
      limit: tr("لا يمكن فتح أكثر من مستويين قبل إنهاء أحدهما.", "You can't have more than two open levels; finish one first."),
      none: tr("كل المستويات مفتوحة.", "All levels are open."),
      sequence: tr("افتح المستويات بالترتيب.", "Unlock levels in order."),
    }[unlock.reason];
    setNotice(msg);
  }

  return (
    <main dir={dir} className="mx-auto min-h-screen max-w-xl px-4 pb-[calc(7rem+var(--ad-banner-height,0px))] pt-6">
      <header className="mb-5 text-center">
        <h1 className="font-serif text-3xl font-bold text-primary">{tr("ألغاز دينية وإسلامية", "Islamic Quizzes & Riddles")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{tr("أسئلة وألغاز ممتعة تغذي المعرفة", "Fun questions and riddles that feed your knowledge")}</p>
      </header>

      <section className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent/15 text-accent"><Coins className="size-6" /></span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{tr("رصيد النقاط", "Your points")}</p>
            <p className="text-2xl font-bold text-primary" data-testid="knowledge-points">{progress.points}</p>
          </div>
        </div>
        <button onClick={watchAd} disabled={watching} className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">
          <Clapperboard className="size-4" />{watching ? tr("جارٍ التحميل…", "Loading…") : tr(`شاهد إعلانًا +${REWARDED_AD_POINTS}`, `Watch ad +${REWARDED_AD_POINTS}`)}
        </button>
      </section>

      <div className="mb-4 grid grid-cols-4 gap-2" role="tablist">
        {quizCategories.map(c => (
          <button key={c.id} role="tab" aria-selected={c.id === active} onClick={() => { setActive(c.id); setNotice(""); }}
            className={`rounded-xl border px-1 py-2 text-xs font-semibold transition ${c.id === active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-primary"}`}>
            {L(c.title)}
          </button>
        ))}
      </div>
      <p className="mb-4 text-center text-sm text-muted-foreground">{L(category.description)}</p>

      {notice && <p className="mb-4 rounded-xl bg-accent/10 p-3 text-center text-sm text-primary" role="status">{notice}</p>}

      <div className="space-y-4">
        {category.levels.map(level => {
          const open = progress.unlocked[active].includes(level.number);
          const finished = done.has(level.number);
          const stagesDone = progress.completedStages[`${active}:${level.number}`] ?? [];
          return (
            <article key={level.number} className={`rounded-2xl border p-4 ${open ? "border-border bg-card shadow-sm" : "border-dashed border-border bg-muted/50"}`}>
              <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                <div className="min-w-0">
                  <h2 className="font-bold text-primary">{tr(`المستوى ${level.number}`, `Level ${level.number}`)}</h2>
                  <p className="text-xs text-muted-foreground">{L(level.difficulty)} · {stagesDone.length}/{STAGES_PER_LEVEL}</p>
                </div>
                {finished ? <CheckCircle2 className="size-6 text-accent" /> : !open ? <Lock className="size-5 text-muted-foreground" /> : null}
              </div>
              {open ? (
                <div className="grid grid-cols-5 gap-2">
                  {Array.from({ length: STAGES_PER_LEVEL }, (_, i) => i + 1).map(stage => {
                    const can = isStageUnlocked(progress, active, level.number, stage);
                    const ok = stagesDone.includes(stage);
                    return can ? (
                      <Link key={stage} to="/knowledge/play" search={{ c: active, l: level.number, s: stage }}
                        className={`flex aspect-square flex-col items-center justify-center rounded-xl border text-sm font-bold ${ok ? "border-accent bg-accent/15 text-accent" : "border-primary/30 bg-background text-primary"}`}>
                        {ok ? <CheckCircle2 className="size-4" /> : <PlayCircle className="size-4" />}{stage}
                      </Link>
                    ) : (
                      <span key={stage} className="flex aspect-square flex-col items-center justify-center rounded-xl border border-border bg-muted text-sm text-muted-foreground"><Lock className="size-4" />{stage}</span>
                    );
                  })}
                </div>
              ) : (
                <button onClick={buy} className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background py-2 text-sm text-primary">
                  {tr(`أنهِ المستوى السابق أو افتحه بـ ${LEVEL_UNLOCK_COST} نقطة`, `Finish the previous level or unlock for ${LEVEL_UNLOCK_COST} points`)}<Arrow className="size-4" />
                </button>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
}
