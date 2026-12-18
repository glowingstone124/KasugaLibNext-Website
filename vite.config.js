import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { devBlogMarkdown } from "./scripts/dev-blog.mjs";

export default defineConfig({
  plugins: [react(), devBlogMarkdown()],
  build: {
    target: "esnext",
    outDir: "dist",
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"]
        }
      }
    }
  }
});
