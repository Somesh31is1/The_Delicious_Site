import express from "express";
import helmet from "helmet";
import { database } from "./db.js";
import { api } from "./api.js";
const db = database();
const app = express();
app.use(
  helmet({
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    contentSecurityPolicy: {
      directives: {
        "frame-src": ["https://www.youtube-nocookie.com"],
        "img-src": ["'self'", "data:", "https://i.ytimg.com"],
        "upgrade-insecure-requests": null,
      },
    },
  }),
);
app.use("/api", api(db));
app.use(express.static("dist", { index: "index.html" }));
const server = app.listen(
  Number(process.env.PORT || 3000),
  process.env.HOST || "0.0.0.0",
  () => console.log("Kitchen listening on", server.address().port),
);
for (const signal of ["SIGTERM", "SIGINT"])
  process.once(signal, () => server.close(() => db.close()));
