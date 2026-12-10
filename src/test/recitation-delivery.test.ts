import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { localRecitationFile } from "@/quran/lib/recitation-assets";

const script = resolve("scripts/prepare-asset-pack.mjs");
describe("native recitation distribution", () => {
  it("moves all built audio to the pack without deleting web source files", () => {
    const root = mkdtempSync(join(tmpdir(), "recitation-pack-"));
    try {
      for (const dir of ["public/audio/murattal", "dist/client/audio/murattal", "dist/client/data/hadith"]) mkdirSync(join(root, dir), { recursive: true });
      for (const name of ["1.mp3", "2.part0", "2.part1", "2.part2"]) {
        writeFileSync(join(root, "public/audio/murattal", name), `original-${name}`);
        writeFileSync(join(root, "dist/client/audio/murattal", name), `original-${name}`);
      }
      writeFileSync(join(root, "dist/client/index.html"), "shell");
      writeFileSync(join(root, "dist/client/data/hadith/book.json"), "{}");
      execFileSync("bun", [script], { cwd: root });
      for (const name of ["1.mp3", "2.part0", "2.part1", "2.part2"]) {
        expect(readFileSync(join(root, "android/recitations/src/main/assets/audio/murattal", name), "utf8")).toBe(`original-${name}`);
        expect(existsSync(join(root, "public/audio/murattal", name))).toBe(true);
      }
      expect(existsSync(join(root, "dist/client/audio/murattal"))).toBe(false);
      expect(existsSync(join(root, "dist/client/data/hadith/book.json"))).toBe(true);
      execFileSync("bun", [script], { cwd: root });
      expect(readFileSync(join(root, "android/recitations/src/main/assets/audio/murattal/1.mp3"), "utf8")).toBe("original-1.mp3");
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
  it("keeps normal web recitation URLs unchanged", () => {
    expect(localRecitationFile("1.mp3")).toBe("/audio/murattal/1.mp3");
    expect(localRecitationFile("2.part0")).toBe("/audio/murattal/2.part0");
  });
});
