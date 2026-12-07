import { describe, expect, it } from "vitest";
import { checkPointUnlock, claimDailyReward, completeStage, defaultKnowledgeProgress, markDailyShown, shouldShowDaily } from "@/quran/lib/knowledge-progress";
import { quizCategories } from "@/quran/data/knowledge-categories";

const finishLevel = (p: ReturnType<typeof defaultKnowledgeProgress>, level: number) =>
  [1, 2, 3, 4, 5].reduce((acc, s) => completeStage(acc, "fiqh", level, s), p);

describe("knowledge game rules", () => {
  it("every section has 3 levels of 5 stages with 10 questions", () => {
    for (const c of quizCategories) {
      expect(c.levels).toHaveLength(3);
      for (const l of c.levels) { expect(l.stages).toHaveLength(5); for (const s of l.stages) expect(s).toHaveLength(10); }
    }
  });
  it("finishing a level opens the next", () => {
    expect(finishLevel(defaultKnowledgeProgress(), 1).unlocked.fiqh).toContain(2);
  });
  it("300 points opens level 2, but level 3 needs a finished level", () => {
    let p = { ...defaultKnowledgeProgress(), points: 900 };
    expect(checkPointUnlock(p, "fiqh")).toEqual({ ok: true, level: 2 });
    p = { ...p, unlocked: { ...p.unlocked, fiqh: [1, 2] } };
    expect(checkPointUnlock(p, "fiqh").ok).toBe(false);
  });
  it("daily window: once per 24h, 5 points for a correct answer only once", () => {
    const now = 1_000_000;
    let p = markDailyShown(defaultKnowledgeProgress(), now);
    expect(shouldShowDaily(p.dailyLastShownAt, now + 23 * 3600_000)).toBe(false);
    expect(shouldShowDaily(p.dailyLastShownAt, now + 24 * 3600_000)).toBe(true);
    expect(claimDailyReward(p, false).points).toBe(0);
    p = claimDailyReward(p, true);
    expect(claimDailyReward(p, true).points).toBe(5);
  });
});
