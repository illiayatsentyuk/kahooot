// https://nuxt.com/docs/api/configuration/nuxt-config
import { networkInterfaces } from "node:os";

/** First IPv4 address of this machine on the local network, e.g. 192.168.0.84. */
function findLanAddress(): string {
  for (const addresses of Object.values(networkInterfaces())) {
    const lan = addresses?.find((address) => address.family === "IPv4" && !address.internal);
    if (lan) return lan.address;
  }
  return "";
}

const isDev = process.env.NODE_ENV !== "production";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  app: {
    head: {
      htmlAttrs: { lang: "uk" },
      title: "Kvizo",
      titleTemplate: "%s",
    },
    pageTransition: { name: "page", mode: "out-in" },
  },

  // Game screens live on a socket connection and session storage; render them
  // in the browser only.
  routeRules: {
    "/host/**": { ssr: false },
    "/play/**": { ssr: false },
  },

  // Nuxt 4.3 stores the "/" payload under the key "/", which unstorage 1.17.6 rejects.
  experimental: {
    payloadExtraction: false,
  },

  site: {
    url: process.env.NUXT_PUBLIC_SITE_URL,
    name: "Kvizo",
  },

  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001",
      authRefreshPath: process.env.NUXT_PUBLIC_AUTH_REFRESH_PATH ?? "/auth/refresh",
      // Game socket server. Empty URL means "this page's host on gameSocketPort",
      // so phones on the same Wi-Fi reach the backend without extra config.
      gameSocketUrl: process.env.NUXT_PUBLIC_GAME_SOCKET_URL ?? "",
      gameSocketPort: Number(process.env.NUXT_PUBLIC_GAME_SOCKET_PORT ?? 3000),
      // In dev, join links and QR codes use this address instead of "localhost"
      // so phones on the same Wi-Fi can open them.
      lanHost: process.env.NUXT_PUBLIC_LAN_HOST ?? (isDev ? findLanAddress() : ""),
      sentry: {
        dsn: process.env.NUXT_PUBLIC_SENTRY_DSN,
      },
    },
  },

  eslint: {
    config: {
      typescript: true,
    },
  },

  // Listen on every interface so phones on the local network can open the dev server.
  devServer: {
    host: process.env.NUXT_DEV_HOST ?? "0.0.0.0",
    port: 4040,
  },

  modules: [
    "@nuxtjs/storybook",
    "@nuxt/eslint",
    "@nuxt/fonts",
    "@nuxt/icon",
    "@nuxt/image",
    "@nuxtjs/color-mode",
    "@nuxtjs/device",
    "@nuxtjs/html-validator",
    "@nuxt/scripts",
    "@nuxtjs/seo",
    "@nuxtjs/stylelint-module",
    "@vee-validate/nuxt",
    "@sentry/nuxt/module",
  ],
  veeValidate: {
    autoImports: true,
    componentNames: {
      Form: "VeeForm",
      Field: "VeeField",
      FieldArray: "VeeFieldArray",
      ErrorMessage: "VeeErrorMessage",
    },
  },
  htmlValidator: {
    options: {
      rules: {
        "element-case": "off",
        // The design's progress bar is a styled div with role="progressbar"; native
        // <progress> can't animate its fill.
        "prefer-native-element": ["error", { exclude: ["progressbar"] }],
      },
    },
  },
  fonts: {
    families: [
      { name: "Montserrat", provider: "google", weights: [500, 600, 700, 800, 900], global: true },
    ],
  },
  css: ["@/styles/main.scss"],
  stylelint: {
    configFile: "stylelint.config.mjs",
    exclude: ["**/node_modules/**", "virtual:", "**/_*.scss"],
  },
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `
            @use "@/styles/_mixins.scss" as *;
            @use "@/styles/_breakpoints.scss" as *;
          `,
        },
      },
    },
  },
});
