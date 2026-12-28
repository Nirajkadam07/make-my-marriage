import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/**
 * The API's port from server/.env, so the proxy follows it. Vite's own loadEnv would also apply that
 * file's NODE_ENV=development, which puts React's development version in production builds.
 */
function apiPort(): string {
  const file = fileURLToPath(new URL("../server/.env", import.meta.url));
  const env = existsSync(file) ? parseEnv(readFileSync(file, "utf8")) : {};
  return env.PORT || "3000";
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: {
    // APP_URL in server/.env expects this port, so fail instead of picking another
    port: 5173,
    strictPort: true,
    // Same origin as in production, so auth cookies stay first-party
    proxy: { "/api": `http://localhost:${apiPort()}` },
  },
  // Vitest empties CSS imports by default, but a test reads the text sizes from index.css
  test: { css: true },
});
