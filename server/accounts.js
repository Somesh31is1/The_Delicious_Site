import express from "express";
import { rateLimit } from "express-rate-limit";
import { randomBytes, scrypt, createHash, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { transaction } from "./db.js";

const derive = promisify(scrypt);
const digest = (value) => createHash("sha256").update(value).digest("hex");
const lifetime = 30 * 86400000;
const cookie = "tds_session";
export function accounts(db) {
  const router = express.Router();
  const options = {
    httpOnly: true,
    sameSite: "lax",
    secure:
      process.env.NODE_ENV === "production" ||
      process.env.SECURE_COOKIE === "1",
    path: "/api",
  };
  function saved(owner) {
    return db
      .prepare("SELECT recipe FROM saved WHERE owner=?")
      .all(owner)
      .map((r) => r.recipe);
  }
  function profile(owner, name) {
    return { name, saved: saved(owner) };
  }
  router.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (
      !["GET", "HEAD"].includes(req.method) &&
      (req.get("X-Kitchen") !== "1" ||
        req.get("Sec-Fetch-Site") === "cross-site")
    )
      return res.status(403).json({ error: "Invalid request origin" });
    const token = req.headers.cookie?.match(
      /(?:^|; *)tds_session=([a-f0-9]{64})(?:;|$)/,
    )?.[1];
    if (token) {
      req.sessionId = digest(token);
      req.user = db
        .prepare(
          "SELECT users.id,name FROM sessions JOIN users ON users.id=owner WHERE token=? AND expires>?",
        )
        .get(req.sessionId, Date.now());
    }
    const expected = req.get("X-Kitchen-User");
    if (expected && expected !== req.user?.name) {
      return res
        .status(409)
        .json({ error: "Account changed. Reload the page." });
    }
    next();
  });
  router.use(express.json({ limit: "8kb" }));
  router.get("/me", (req, res) =>
    res.json(
      req.user
        ? profile(req.user.id, req.user.name)
        : { name: null, saved: [] },
    ),
  );
  router.post(
    ["/register", "/login"],
    rateLimit({
      limit: 20,
      windowMs: 900000,
      message: { error: "Try again in 15 minutes." },
    }),
    async (req, res) => {
      const { name, password } = req.body ?? {};
      if (
        typeof name !== "string" ||
        !/^[a-zA-Z0-9_-]{3,32}$/.test(name) ||
        typeof password !== "string" ||
        password.length < 12 ||
        password.length > 128
      )
        return res.status(400).json({
          error:
            "Use a 3–32 character username (letters, digits, _ or -) and a 12–128 character password.",
        });
      const registering = req.path === "/register";
      const user = db.prepare("SELECT * FROM users WHERE name=?").get(name);
      const salt =
        registering || !user
          ? randomBytes(16).toString("hex")
          : user.password.split(":")[0];
      const key = await derive(password, salt, 64, {
        N: 32768,
        r: 8,
        p: 3,
        maxmem: 64 * 1024 * 1024,
      });
      if (
        !registering &&
        (!user ||
          !timingSafeEqual(
            key,
            Buffer.from(user.password.split(":")[1], "hex"),
          ))
      )
        return res
          .status(401)
          .json({ error: "Incorrect username or password." });
      const token = randomBytes(32).toString("hex");
      const result = transaction(db, () => {
        let owner = user?.id;
        if (registering) {
          const row = db
            .prepare(
              "INSERT OR IGNORE INTO users(name,password) VALUES (?,?) RETURNING id",
            )
            .get(name, salt + ":" + key.toString("hex"));
          if (!row) return null;
          owner = row.id;
        }
        db.prepare("DELETE FROM sessions WHERE token=? OR expires<=?").run(
          req.sessionId ?? "",
          Date.now(),
        );
        db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
          digest(token),
          owner,
          Date.now() + lifetime,
        );
        return profile(owner, user?.name ?? name);
      });
      if (!result)
        return res.status(409).json({ error: "That username is taken." });
      res.cookie(cookie, token, { ...options, maxAge: lifetime }).json(result);
    },
  );
  router.post("/logout", (req, res) => {
    if (req.sessionId)
      db.prepare("DELETE FROM sessions WHERE token=?").run(req.sessionId);
    res.clearCookie(cookie, options).json({ name: null, saved: [] });
  });
  router.use("/saved", (req, res, next) =>
    req.user
      ? next()
      : res.status(401).json({ error: "Please sign in again." }),
  );
  router.get("/saved", (req, res) => res.json(saved(req.user.id)));
  router.put("/saved/:id", (req, res) => {
    const id = req.params.id;
    if (!db.prepare("SELECT 1 FROM recipes WHERE id=?").get(id))
      return res.status(404).json({ error: "Recipe not found" });
    db.prepare("INSERT OR IGNORE INTO saved VALUES (?,?)").run(req.user.id, id);
    res.json(saved(req.user.id));
  });
  router.delete("/saved/:id", (req, res) => {
    db.prepare("DELETE FROM saved WHERE owner=? AND recipe=?").run(
      req.user.id,
      req.params.id,
    );
    res.json(saved(req.user.id));
  });
  return router;
}
