# Matcha [![npm version](https://img.shields.io/npm/v/@haberalan/matcha.svg)](https://www.npmjs.com/package/@haberalan/matcha)

Vue components for Nuxt, built with TypeScript, Tailwind CSS and motion-v. The CLI copies the source into your project, so you can change anything.

[![Nuxt](https://img.shields.io/badge/Nuxt-002E3B?logo=nuxt&logoColor=#00DC82)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff)](#)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-%2338B2AC.svg?logo=tailwind-css&logoColor=white)](#)
[![Vue.js](https://img.shields.io/badge/Vue.js-4FC08D?logo=vuedotjs&logoColor=fff)](#)

## Quick setup

Run these from the root of a Nuxt 4 project:

```
npx @haberalan/matcha init
npx @haberalan/matcha add Button
```

`init` copies the styles, icons and utilities and installs the dependencies. `add` copies a component with everything it depends on, and `add all` copies the whole library. To install the dependencies yourself, run `init --without-packages`.

If the project already has a `nuxt.config.ts`, `init` does not change it. Make sure it includes:

```ts
import svgLoader from "vite-svg-loader";
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  modules: ["motion-v/nuxt", "@nuxt/fonts"],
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
```

The `build:manifest` hook stops every page from prefetching all the icons.

## Demo

Try the components on the [demo site](https://v-uixy.alanhaber.me).
