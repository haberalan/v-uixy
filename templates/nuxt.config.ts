import svgLoader from "vite-svg-loader";
import tailwindcss from "@tailwindcss/vite";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ["motion-v/nuxt", "@nuxt/fonts"],
  compatibilityDate: "2025-10-15",
  devtools: { enabled: true },
  css: ["~/assets/css/main.css"],
  fonts: {
    families: [
      {
        name: "Inter",
        weights: ["100 900"],
        styles: ["normal", "italic"],
        global: true,
      },
      {
        name: "IBM Plex Mono",
        weights: [100, 200, 300, 400, 500, 600, 700],
        styles: ["normal", "italic"],
        global: true,
      },
    ],
  },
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
