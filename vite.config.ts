import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base is the GitHub Pages repo subpath; SPA deep links are handled by copying
// index.html -> 404.html in the build script.
export default defineConfig({
  base: "/geotrainer/",
  plugins: [react()],
});
