/**
 * Runs every suite against a dev server on http://localhost:5173.
 *
 * Start the server first (`npm run dev`), then `npm test`.
 * Each suite exits non-zero on failure so CI can gate on the whole run.
 */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const SUITES = [
  ["Responsive & accessibility sweep", "responsive-a11y.mjs"],
  ["End-to-end workflows", "flows.mjs"],
  ["Keyboard & dialog behaviour", "keyboard.mjs"],
  ["Colour contrast (light + dark)", "contrast.mjs"],
];

const run = (file) =>
  new Promise((resolve) => {
    const path = fileURLToPath(new URL(file, import.meta.url));
    const child = spawn(process.execPath, [path], { stdio: "inherit" });
    child.on("exit", (code) => resolve(code ?? 1));
  });

let failed = 0;
for (const [name, file] of SUITES) {
  console.log(`\n=== ${name} ===`);
  const code = await run(file);
  if (code !== 0) failed += 1;
}

console.log(failed ? `\n${failed} suite(s) failed` : "\nAll suites passed");
process.exit(failed ? 1 : 0);
