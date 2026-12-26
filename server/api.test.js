import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { api } from "./api.js";
import { database, catalog } from "./db.js";
import { publish } from "./editor.js";

test("Edits survive restart and reject short videos", () => {
  const path = mkdtempSync(join(tmpdir(), "kitchen-"));
  const file = join(path, "test.sqlite");
  let db = database(file);
  try {
    const first = catalog(db)[0];
    assert.throws(() => publish(db, { ...first, seconds: 180 }));
    assert.throws(() => publish(db, { ...first, title: "Food #shorts" }));
    publish(db, { ...first, name: "Changed" });
    db.close();
    db = database(file);
    assert.equal(catalog(db)[0].name, "Changed");
  } finally {
    db.close();
    rmSync(path, { recursive: true });
  }
});

test("Search and authenticated saves over HTTP", async (t) => {
  const db = database(":memory:");
  const server = api(db).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => {
    server.close();
    db.close();
  });
  const base = "http://127.0.0.1:" + server.address().port;
  const call = (path, method = "GET", cookie = "", data) =>
    fetch(base + path, {
      method,
      headers: { cookie, "Content-Type": "application/json", "X-Kitchen": "1" },
      body: JSON.stringify(data),
    });
  const login = { name: "Mira", password: "test password for Mira" };
  const results = await (
    await call("/recipes?q=" + encodeURIComponent("शिमला मिर्ची"))
  ).json();
  const id = results.items[0].id;
  assert.equal(id, "2o2JlFG4ngE");
  assert.equal((await call("/recipes/" + id)).status, 200);
  assert.equal((await call("/recipes?sort=bad")).status, 400);
  assert.equal((await call("/saved")).status, 401);
  assert.equal(
    (await fetch(base + "/register", { method: "POST" })).status,
    403,
  );
  const registration = await call("/register", "POST", "", login);
  assert.equal(registration.status, 200);
  const cookie = registration.headers.get("set-cookie").split(";")[0];
  assert.match(registration.headers.get("set-cookie"), /HttpOnly/);
  assert.equal((await call("/register", "POST", "", login)).status, 409);
  const path = "/saved/" + id;
  const stale = await fetch(base + path, {
    method: "PUT",
    headers: { cookie, "X-Kitchen": "1", "X-Kitchen-User": "Bob" },
  });
  assert.equal(stale.status, 409);
  for (let i = 0; i < 2; i++)
    assert.deepEqual(await (await call(path, "PUT", cookie)).json(), [id]);
  const bob = await call("/register", "POST", "", { ...login, name: "Bob" });
  assert.deepEqual(
    await (
      await call("/saved", "GET", bob.headers.get("set-cookie").split(";")[0])
    ).json(),
    [],
  );
  await call("/logout", "POST", cookie);
  assert.equal((await call(path, "DELETE", cookie)).status, 401);
  assert.equal(
    (
      await call("/login", "POST", "", {
        ...login,
        password: "incorrect password",
      })
    ).status,
    401,
  );
  const again = await call("/login", "POST", "", login);
  assert.deepEqual((await again.json()).saved, [id]);
  const token = again.headers.get("set-cookie").split(";")[0];
  assert.deepEqual(await (await call(path, "DELETE", token)).json(), []);
  db.exec("UPDATE sessions SET expires=0");
  assert.equal((await call("/saved", "GET", token)).status, 401);
});
