// Starts Vitest from its canonically-cased path.
//
// On Windows, a terminal opened on "d:\project" (lowercase drive, common in VS Code) makes
// Node load Vitest twice and every test file fails with "failed to find the runner".
// `realpathSync.native` returns the real casing ("D:\..."). No effect on macOS/Linux.
import { realpathSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const cli = new URL('../node_modules/vitest/vitest.mjs', import.meta.url);

await import(pathToFileURL(realpathSync.native(fileURLToPath(cli))).href);
