import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  envPrefix: "REACT_APP_",
  server: {
    host: process.env.HOST || "127.0.0.1",
    port: Number(process.env.PORT || 3000),
    strictPort: true,
    allowedHosts: process.env.BTH_DEV_ALLOWED_HOST ? [process.env.BTH_DEV_ALLOWED_HOST] : [],
    proxy: {
      "/api": { target: "http://127.0.0.1:5000", changeOrigin: true },
    },
  },
  build: { outDir: process.env.BUILD_PATH || "build" },
  test: { environment: "jsdom", globals: true, setupFiles: ["./src/setupTests.js"] },
});
