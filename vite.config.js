import { defineConfig } from "vite";

const isGithubPages = process.env.GITHUB_PAGES === "true";
const base = isGithubPages
  ? `/${process.env.GITHUB_REPOSITORY?.split("/")[1] || "qa-automation-academy"}/`
  : "/";

export default defineConfig({
  base,
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3000",
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: "node",
  },
});
