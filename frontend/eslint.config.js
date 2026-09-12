// Canonical flat ESLint config for `_core` and every `demos/*` clone (§15, engine-owned).
// `npm run sync` copies this forward byte-for-byte — never hand-edit it in a clone; fix
// it here and re-run sync. Type-aware typescript-eslint and eslint-plugin-import are
// deliberately deferred: both need per-clone tsconfig/path-alias wiring, which is the
// exact per-repo variance that broke the fleet's previous ESLint setup.
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import jsxA11y from "eslint-plugin-jsx-a11y";
import prettier from "eslint-config-prettier/flat";
import globals from "globals";

export default tseslint.config(
  {
    ignores: [
      "dist/",
      "node_modules/",
      ".aws-sam/",
      "lambda/dist/",
      ".claude/",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  jsxA11y.flatConfigs.recommended,
  reactHooks.configs.flat.recommended,
  reactRefresh.configs.vite,
  {
    // No `files` restriction: scripts/*.mjs (build tooling, Lambda-adjacent) need the
    // same globals as browser/Lambda code, and "**/*.js" does not match "*.mjs" — a
    // narrower glob here silently dropped process/console/URL/fetch on every .mjs file.
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node },
    },
  },
  {
    // A plain (non-TS) .jsx file otherwise has NO config claiming its extension —
    // typescript-eslint's parser registration only covers .ts/.tsx/.js — so ESLint
    // reports "File ignored because no matching configuration was supplied" and
    // silently lints nothing. Every `_core` clone is .tsx-only and never hit this;
    // it surfaced on a plain-JS+JSX Track B repo. Explicit opt-in fixes it.
    files: ["**/*.jsx"],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    // Fleet lint sweep 2026-09-12 (same policy as _core/eslint.config.js): these fire
    // across pre-existing code, not new code, and fixing them is a content-aware task,
    // not an ESLint-infra one — kept as `warn` (visible, not silenced) rather than
    // blocking every future commit. See _core/BLOG.md for the fleet-wide reasoning.
    rules: {
      "react-refresh/only-export-components": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/static-components": "warn",
      "jsx-a11y/click-events-have-key-events": "warn",
      "jsx-a11y/no-static-element-interactions": "warn",
      "jsx-a11y/no-noninteractive-element-interactions": "warn",
      "jsx-a11y/no-noninteractive-tabindex": "warn",
      "jsx-a11y/no-autofocus": "warn",
      "jsx-a11y/label-has-associated-control": "warn",
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": "warn",
    },
  },
  prettier,
);
