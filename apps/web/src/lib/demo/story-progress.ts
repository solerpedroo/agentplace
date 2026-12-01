import { STORY_CHAPTERS, STORY_RESET_KEY } from "@/lib/demo/story-chapters";

export const QUICK_PATH = [0, 4, 6] as const;

export type StoryMode = "explore" | "quick";

export type StoryProgress = {
  mode: StoryMode;
  /** Índice no modo exploratório (capítulo) ou no modo rápido (passo 0..QUICK_PATH.length-1). */
  step: number;
};

function clampStep(mode: StoryMode, step: number) {
  const max = mode === "quick" ? QUICK_PATH.length - 1 : STORY_CHAPTERS.length - 1;
  if (!Number.isFinite(step)) return 0;
  return Math.min(Math.max(0, Math.floor(step)), max);
}

export function storyChapterIndex(progress: StoryProgress) {
  return progress.mode === "quick" ? QUICK_PATH[progress.step] ?? QUICK_PATH[QUICK_PATH.length - 1] : progress.step;
}

export function readStoryProgress(): StoryProgress | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORY_RESET_KEY);
    if (!raw) return null;
    if (raw === "quick" || raw.startsWith("chapter:")) {
      const legacyStep = raw === "quick" ? 0 : Number(raw.split(":")[1]);
      return { mode: raw === "quick" ? "quick" : "explore", step: clampStep(raw === "quick" ? "quick" : "explore", legacyStep) };
    }
    const parsed = JSON.parse(raw) as StoryProgress;
    if (parsed.mode !== "explore" && parsed.mode !== "quick") return null;
    return { mode: parsed.mode, step: clampStep(parsed.mode, parsed.step) };
  } catch {
    return null;
  }
}

export function writeStoryProgress(progress: StoryProgress | null) {
  if (typeof window === "undefined") return;
  if (!progress) sessionStorage.removeItem(STORY_RESET_KEY);
  else sessionStorage.setItem(STORY_RESET_KEY, JSON.stringify({ mode: progress.mode, step: clampStep(progress.mode, progress.step) }));
}