import test from "node:test";
import assert from "node:assert/strict";
import { videos, search, watch } from "./src/catalog.js";
test("Every listed video is long-form and has a written recipe", () => {
  assert.equal(new Set(videos.map((v) => v.id)).size, 103);
  for (const v of videos) {
    assert.ok(v.seconds > 180 && !/shorts/i.test(v.title), v.title);
    assert.ok(
      v.name &&
        v.ingredients.length >= 2 &&
        v.steps.length >= 2 &&
        v.time &&
        v.serves,
      v.id,
    );
    assert.deepEqual(search(videos, watch(v)), [v]);
    assert.ok(search(videos, v.title).includes(v));
  }
});
test("Search by language, dish and URL", () => {
  for (const query of [
    "शिमला मिर्ची",
    "capsicum",
    "https://youtu.be/2o2JlFG4ngE",
    "Shimla Mirchi Bhaji",
  ])
    assert.equal(search(videos, query)[0].id, "2o2JlFG4ngE");
  assert.equal(
    search(videos, "https://youtube.com/shorts/hBTrNzBF_uI").length,
    0,
  );
});
