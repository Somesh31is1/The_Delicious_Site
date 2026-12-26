import data from "./channel.json" with { type: "json" };
import recipes from "./recipes.json" with { type: "json" };

export const channel = "https://www.youtube.com/@thedelicioussite9621";
export const stats = data;
export const videos = data.videos
  .map((v) => ({ ...v, ...recipes[v.id] }))
  .sort((a, b) => (b.views ?? -1) - (a.views ?? -1));
export const dishes = videos.filter((v) => v.name);
export const img = (v) =>
  v.dish != null
    ? "./images/dish-" + v.dish + ".webp"
    : "https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg";
export const watch = (v) => "https://www.youtube.com/watch?v=" + v.id;
export const videoId = (query) =>
  query.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:shorts\/|embed\/|watch\?[^#]*?v=))([\w-]{11})/i,
  )?.[1];
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
export function search(list, query) {
  const id = videoId(query);
  if (id) return list.filter((v) => v.id === id);
  const words = normalize(query).split(" ");
  return list.filter((v) => {
    const keywords = normalize(
      [v.name, v.aliases, v.title, v.id, v.type, ...(v.ingredients ?? [])].join(
        " ",
      ),
    );
    return words.every((w) => keywords.includes(w));
  });
}
export const format = (n) =>
  Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
