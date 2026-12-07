import { createFileRoute } from "@tanstack/react-router";
import KnowledgePage from "@/quran/pages/knowledge";

export const Route = createFileRoute("/knowledge/")({
  head: () => ({ meta: [{ title: "ألغاز دينية وإسلامية | تقوى القلوب" }, { name: "description", content: "أسئلة في الفقه والقرآن والتاريخ الإسلامي بمستويات متدرجة" }] }),
  component: KnowledgePage,
});
