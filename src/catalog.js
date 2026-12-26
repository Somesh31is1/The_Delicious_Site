import data from "./channel.json" with { type: "json" };
import recipes from "./recipes.json" with { type: "json" };

export * from "./shared.js";
export const stats = data;
export const videos = data.videos
  .map((v) => ({ ...v, ...recipes[v.id] }))
  .sort((a, b) => (b.views ?? -1) - (a.views ?? -1));
export const dishes = videos.filter((v) => v.name);
