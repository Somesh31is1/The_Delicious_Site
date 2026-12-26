import { readFileSync, mkdirSync } from "node:fs";
import { backup } from "node:sqlite";
import { database, catalog } from "./db.js";
import { publish } from "./editor.js";

const [action, arg, confirm] = process.argv.slice(2);
const db = database();
try {
  switch (action) {
    case "list":
      console.table(
        catalog(db).map(({ id, name, seconds }) => ({ id, name, seconds })),
      );
      break;
    case "show": {
      const recipe = catalog(db).find((v) => v.id === arg);
      if (!recipe) throw new Error("Unknown recipe");
      console.log(JSON.stringify(recipe, null, 2));
      break;
    }
    case "publish":
      if (confirm !== "--reviewed-cooking")
        throw new Error("Confirm review with --reviewed-cooking");
      publish(db, JSON.parse(readFileSync(arg, "utf8")));
      console.log("Recipe published");
      break;
    case "remove":
      if (confirm !== "--confirm")
        throw new Error(
          "Use --confirm to delete the recipe and associated saves",
        );
      if (!db.prepare("DELETE FROM recipes WHERE id=?").run(arg).changes)
        throw new Error("Unknown recipe");
      console.log("Recipe removed");
      break;
    case "backup": {
      mkdirSync(".data", { recursive: true, mode: 0o700 });
      const path = ".data/backup-" + Date.now() + ".sqlite";
      await backup(db, path);
      console.log(path);
      break;
    }
    default:
      throw new Error(
        "Expected list, show ID, publish FILE --reviewed-cooking, remove ID --confirm or backup",
      );
  }
} finally {
  db.close();
}
