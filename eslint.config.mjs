import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.config({
    extends: ["next/core-web-vitals", "prettier"],
  }),
  eslintConfigPrettier,
  eslintPluginPrettierRecommended,
  {
    rules: {
      // Site navigation uses <a> elements on purpose: a full page load
      // resets focus for keyboard and screen reader users.
      "@next/next/no-html-link-for-pages": "off",
    },
  },
];

export default eslintConfig;