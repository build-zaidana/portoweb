// @ts-check
import { defineConfig, envField, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

import { sampleReport } from "./integrations/sample-report.ts";

// https://astro.build/config
export default defineConfig({
  // Temporary free subdomain until a custom domain is bought (PRD §10).
  site: "https://zaidana.netlify.app",

  integrations: [
    sampleReport(),
    // Utility pages stay out of search: the styleguide and the no-JS form landing page.
    sitemap({
      filter: (page) => !/\/(styleguide|contact\/thanks)\/?$/.test(new URL(page).pathname),
    }),
  ],

  // Code blocks use the css-variables theme, so their colors are our tokens
  // (--astro-code-* in tokens.css) and switch with light/dark like everything else.
  markdown: {
    shikiConfig: { theme: "css-variables", wrap: false },
  },

  // CSS is small (≈15 KB gzipped per page), so it ships inside the HTML: no render-blocking
  // stylesheet requests before first paint on slow mobile networks (Phase 6 trace: −2.3 s).
  build: { inlineStylesheets: "always" },

  // The floating dev toolbar would appear in every review screenshot.
  devToolbar: { enabled: false },

  // Typed env vars. SHOW_SAMPLES=true lets a preview deploy include `sample: true` entries (PRD F3).
  env: {
    schema: {
      SHOW_SAMPLES: envField.boolean({ context: "server", access: "public", default: false }),
    },
  },

  // Fonts API: files are downloaded at build time and served from this site (self-hosted).
  fonts: [
    {
      // Display face. One variable file with two axes: weight and width (50% to 150%).
      // The width axis is the site's signature, so the full range ships. From npm, so the
      // build doesn't depend on a font API being reachable.
      provider: fontProviders.local(),
      name: "Anybody",
      cssVariable: "--font-anybody",
      fallbacks: ["sans-serif"],
      options: {
        variants: [
          {
            weight: "100 900",
            stretch: "50% 150%",
            style: "normal",
            src: ["./node_modules/@fontsource-variable/anybody/files/anybody-latin-standard-normal.woff2"],
          },
        ],
      },
    },
    {
      provider: fontProviders.fontshare(),
      name: "General Sans",
      cssVariable: "--font-general-sans",
      weights: [400, 500, 600],
      styles: ["normal"],
      fallbacks: ["sans-serif"],
    },
    {
      // Handwriting for margin notes on the hero cards (Gate 2 decision). One weight only.
      provider: fontProviders.local(),
      name: "Caveat",
      cssVariable: "--font-caveat",
      fallbacks: ["cursive"],
      options: {
        variants: [
          {
            weight: 600,
            style: "normal",
            src: ["./node_modules/@fontsource/caveat/files/caveat-latin-600-normal.woff2"],
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "JetBrains Mono",
      cssVariable: "--font-jetbrains-mono",
      fallbacks: ["monospace"],
      options: {
        variants: [
          {
            weight: "100 800",
            style: "normal",
            src: [
              "./node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
            ],
          },
        ],
      },
    },
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
