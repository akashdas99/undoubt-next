import { readdirSync } from "node:fs";
import { nextJsConfig } from "@workspace/eslint-config/next-js";
import pluginQuery from "@tanstack/eslint-plugin-query";

const features = readdirSync(new URL("./features", import.meta.url));

const restrictImports = (files, regex, message) => ({
  files,
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          { regex, message },
          { regex: "^\\.\\./", message: "Use the @/ alias to leave a folder." },
        ],
      },
    ],
  },
});

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...nextJsConfig,
  ...pluginQuery.configs["flat/recommended"],
  ...features.map((feature) =>
    restrictImports(
      [`features/${feature}/**`],
      `^@/features/(?!(${feature}|user)/)`,
      "A feature can import only itself and features/user. Compose them in app/ or components/layout."
    )
  ),
  restrictImports(
    ["components/ui/**", "hooks/**", "lib/**", "store/**", "types/**"],
    "^@/(features|app|components/layout)/",
    "Shared code cannot import features, app, or layout."
  ),
];
