// @ts-check
import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier/flat";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores([
    "**/dist/",
    "**/build/",
    "**/coverage/",
    "**/.vercel/",
    "server/src/generated/",
    "docs/",
  ]),
  {
    files: ["**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}"],
    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        // Finds the nearest tsconfig.json for each file, so workspaces need no extra setup.
        projectService: true,
      },
    },
  },
  {
    // Plain JS here is tooling config that runs in Node and belongs to no tsconfig.
    files: [tseslint.globs.js],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["client/src/**/*.{ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
    rules: {
      // Components added with the shadcn CLI import the plain version
      "no-restricted-imports": [
        "error",
        { name: "cn", message: 'Use cn from "@/lib/utils", which knows our text sizes.' },
      ],
    },
  },
  // Last, so it turns off every rule that would fight Prettier.
  prettier,
);
