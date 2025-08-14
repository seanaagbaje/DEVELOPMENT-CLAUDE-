// vite.config.js
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// ─────────────────────────────────────────────────────────────
// • Keep your Rewrite rule in Render set to
//   “/* → /index.html”  ACTION: **Rewrite (if not found)**
// • Put _redirects in  public/_redirects  (or delete it entirely;
//   you don’t need the plugin any more)
// • Build script stays simple:  "build": "vite build"
// ─────────────────────────────────────────────────────────────

export default defineConfig({
  plugins: [react()],

  // dev-server settings for local work
  server: {
    port: 3000,
    host: true,
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
        secure: false
      }
    }
  },

  // production build options
  build: {
    outDir: "dist",
    sourcemap: true
  },

  // ABSOLUTE asset paths so files load from any nested route
  base: "/"
})
