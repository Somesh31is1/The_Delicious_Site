import { transaction } from "./db.js";
const text = (s) =>
  typeof s === "string" && s.trim().length > 0 && s.length <= 2000;
const positive = (n) => Number.isSafeInteger(n) && n > 0;
export function publish(db, recipe) {
  const {
    id,
    name,
    title,
    type,
    seconds,
    time,
    serves,
    position,
    ingredients,
    steps,
    views,
    dish,
    aliases,
    intro,
  } = recipe;
  if (
    !text(id) ||
    !/^[-\w]{11}$/.test(id) ||
    ![name, title, type].every(text) ||
    /\bshorts?\b/i.test(title) ||
    ![seconds, time, serves, position].every(positive) ||
    seconds <= 180 ||
    ![ingredients, steps].every(
      (a) => Array.isArray(a) && a.length >= 2 && a.every(text),
    ) ||
    [aliases, intro].some((v) => v !== undefined && typeof v !== "string") ||
    (views != null && !(positive(views) || views === 0)) ||
    (dish != null && ![0, 1, 2, 3, 4, 6, 7, 8, 9, 11].includes(dish))
  )
    throw new Error("Invalid recipe or unsupported video format");
  const content = JSON.stringify({
    id,
    name,
    title,
    type,
    seconds,
    time,
    serves,
    position,
    ingredients,
    steps,
    views,
    dish,
    aliases,
    intro,
  });
  transaction(db, () => {
    if (
      db
        .prepare(
          "SELECT 1 FROM recipes WHERE id<>? AND json_extract(content,'$.position')=?",
        )
        .get(id, position)
    )
      throw new Error("Position already in use");
    db.prepare(
      "INSERT INTO recipes VALUES (?,?) ON CONFLICT(id) DO UPDATE SET content=excluded.content",
    ).run(id, content);
  });
}
