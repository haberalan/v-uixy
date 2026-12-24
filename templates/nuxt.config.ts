import svgLoader from "vite-svg-loader";
import tailwindcss from "@tailwindcss/vite";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ["motion-v/nuxt"],
  compatibilityDate: "2025-10-15",
  devtools: { enabled: true },
  css: ["~/assets/css/main.css"],
  hooks: {
    "build:manifest": (manifest) => {
      for (const [key, entry] of Object.entries(manifest)) {
        if (key.includes("assets/icons/")) {
          entry.prefetch = false;
          entry.preload = false;
        }
      }
    },
  },
  vite: {
    plugins: [svgLoader(), tailwindcss()],
  },
});
