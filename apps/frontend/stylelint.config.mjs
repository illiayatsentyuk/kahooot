/** @type {import("stylelint").Config} */
export default {
  extends: ["stylelint-config-standard-scss", "stylelint-config-recommended-vue/scss"],
  plugins: [
    "stylelint-selector-bem-pattern",
    "stylelint-use-nesting",
    "stylelint-declaration-block-no-ignored-properties",
    "stylelint-value-no-unknown-custom-properties",
  ],
  rules: {
    "selector-class-pattern": "^[a-z][a-z0-9-]*(?:__[a-z][a-z0-9-]*)?(?:(?:--|_)[a-z][a-z0-9-]*)?$",
    "scss/at-extend-no-missing-placeholder": null,
  },
};
