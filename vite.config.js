import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { database } from "./server/db.js";
import { api } from "./server/api.js";

function mount(server) {
  const db = database();
  server.middlewares.use("/api", api(db));
  server.httpServer?.once("close", () => db.close());
}
export default defineConfig({
  base: "./",
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/.data/**",
        "**/*.sqlite*",
      ],
    },
  },
  plugins: [
    react(),
    {
      name: "kitchen-api",
      configureServer: mount,
      configurePreviewServer: mount,
    },
  ],
});
