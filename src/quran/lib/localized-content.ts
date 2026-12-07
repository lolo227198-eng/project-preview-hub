import { ENGLISH } from "./translations";
import { loadEnglishSurah, englishSurahs } from "./english-quran";
import type { AppLanguage } from "./language";

export function localizeText(text: string, language: AppLanguage, ...values: (string | number)[]) {
  const translated = language === "en" ? ENGLISH[text.trim()] ?? text : text;
  return translated.replace(/\{(\d+)\}/g, (match, n: string) => {
    const value = values[Number(n)];
    return value === undefined ? match : typeof value === "string" && language === "en" ? ENGLISH[value.trim()] ?? value : String(value);
  });
}

export const hadithEdition = (arabicEdition: string, language: AppLanguage) =>
  language === "en" ? arabicEdition.replace(/^ara-/, "eng-") : arabicEdition;

export type EnglishTafsirAyah = { ayah: number; surah: number; text: string };
export async function loadEnglishTafsir(number: number): Promise<EnglishTafsirAyah[]> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/tafsir/en-ibn-kathir/${number}.json`);
  if (!response.ok) throw new Error("English tafsir unavailable");
  return response.json();
}

/** Reference IDs remain unchanged; only the displayed edition changes. */
export async function localizeReference<T extends { id: string; label: string; text: string }>(reference: T, language: AppLanguage): Promise<T> {
  if (language === "ar") return reference;
  const match = /^q(\d+):(\d+)$/.exec(reference.id);
  if (!match) return { ...reference, label: localizeText(reference.label, language), text: localizeText(reference.text, language) };
  const surahNumber = Number(match[1]);
  const ayahNumber = Number(match[2]);
  const [chapter, tafsir] = await Promise.all([loadEnglishSurah(surahNumber), loadEnglishTafsir(surahNumber)]);
  const meta = englishSurahs.find(s => s.number === surahNumber);
  const verse = chapter.ayahs.find(a => a.number === ayahNumber);
  const commentary = tafsir.find(a => a.ayah === ayahNumber);
  return { ...reference, label: `${meta?.englishName ?? surahNumber} ${surahNumber}:${ayahNumber} — Ibn Kathir`, text: `${verse?.text ?? ""}\n\nIbn Kathir:\n${commentary?.text ?? ""}` };
}