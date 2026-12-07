import { createFileRoute } from "@tanstack/react-router";
import { HelpCircle } from "lucide-react";
import { useLanguage } from "@/quran/components/language-provider";

export const Route = createFileRoute("/knowledge")({
  head: () => ({ meta: [{ title: "ألغاز دينية وإسلامية | تقوى القلوب" }] }),
  component: KnowledgePage,
});

function KnowledgePage() {
  const { dir, t } = useLanguage();
  return (
    <main dir={dir} className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-6 text-center">
      <HelpCircle className="size-12 text-accent" />
      <h1 className="font-serif text-2xl font-bold text-primary">{t("ألغاز دينية وإسلامية")}</h1>
      <p className="text-muted-foreground">{t("أسئلة وألغاز ممتعة تغذي المعرفة")}</p>
      <p className="text-sm text-muted-foreground">{t("قريبًا")}</p>
    </main>
  );
}
