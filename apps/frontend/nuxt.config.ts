// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      title: "PatternsVerse",
      titleTemplate: "%s",
    },
    pageTransition: { name: "page", mode: "out-in" },
  },

  // Nuxt 4.3 stores the "/" payload under the key "/", which unstorage 1.17.6 rejects.
  experimental: {
    payloadExtraction: false,
  },

  site: {
    url: process.env.NUXT_PUBLIC_SITE_URL,
    name: "PatternsVerse",
  },

  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001",
      authRefreshPath: process.env.NUXT_PUBLIC_AUTH_REFRESH_PATH ?? "/auth/refresh",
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

  devServer: {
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
      },
    },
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
