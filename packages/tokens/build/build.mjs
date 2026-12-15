// Writes src/theme.css. Run with `pnpm --filter @pmateos/tokens build`.
import { writeFile } from "node:fs/promises";

import { buildTheme } from "./theme.mjs";

const output = new URL("../src/theme.css", import.meta.url);
await writeFile(output, await buildTheme());
console.log(`✓ ${output.pathname}`);
