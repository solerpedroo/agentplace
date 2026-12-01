import test from "node:test";
import assert from "node:assert/strict";
import { storyChapterIndex } from "@/lib/demo/story-progress";

test("quick mode maps steps to chapter indices", () => {
  assert.equal(storyChapterIndex({ mode: "quick", step: 0 }), 0);
  assert.equal(storyChapterIndex({ mode: "quick", step: 1 }), 4);
  assert.equal(storyChapterIndex({ mode: "explore", step: 3 }), 3);
});