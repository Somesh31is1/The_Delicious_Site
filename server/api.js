import { accounts } from "./accounts.js";
import express from "express";
import { catalog } from "./db.js";
import { search, stats } from "../src/catalog.js";
export function api(db) {
  const app = express();
  app.disable("x-powered-by");
  app.get("/health", (_req, res) =>
    res.json({
      recipes: db.prepare("SELECT count(*) AS n FROM recipes").get().n,
    }),
  );
  app.get("/recipes", (req, res) => {
    const { q = "", type = "", sort = "featured" } = req.query;
    const sorts = new Map([
      ["featured", null],
      ["newest", (a, b) => a.position - b.position],
      ["quickest", (a, b) => a.time - b.time],
    ]);
    if (
      !sorts.has(sort) ||
      ![q, type].every((v) => typeof v === "string" && v.length <= 500)
    )
      return res.status(400).json({ error: "Invalid filters" });
    const items = search(catalog(db), q).filter(
      (v) => !type || type === v.type,
    );
    if (sorts.get(sort)) items.sort(sorts.get(sort));
    res.json({ subscribers: stats.subscribers, items });
  });
  app.get("/recipes/:id", (req, res) => {
    const row = db
      .prepare("SELECT content FROM recipes WHERE id=?")
      .get(req.params.id);
    if (!row) return res.status(404).json({ error: "Recipe not found" });
    res.json(JSON.parse(row.content));
  });
  app.use(accounts(db));
  app.use((_req, res) => res.status(404).json({ error: "Unknown endpoint" }));
  app.use((err, req, res, next) => {
    const status = err.status === 413 ? 413 : err.status === 400 ? 400 : 500;
    if (status === 500) console.error(err.message);
    res
      .status(status)
      .json({ error: status === 500 ? "Server error" : "Invalid request" });
  });
  return app;
}
