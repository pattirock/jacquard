import reactHooks from "eslint-plugin-react-hooks";

import base from "./index.js";

/**
 * Base config plus the Rules of Hooks for packages that contain React code.
 * `rules-of-hooks` catches hooks called conditionally; `exhaustive-deps`
 * catches stale values in effects and callbacks.
 *
 * @type {import("eslint").Linter.Config[]}
 */
const config = [...base, reactHooks.configs["recommended-latest"]];

export default config;
