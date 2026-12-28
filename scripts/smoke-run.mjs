import { build } from "esbuild";
import { pathToFileURL } from "node:url";
import path from "node:path";
import fs from "node:fs";

const root = path.resolve(process.cwd());
const outfile = path.join(root, "scripts", "_smoke.bundle.mjs");
await build({
  entryPoints: [path.join(root, "scripts", "engine-smoke.mjs")],
  bundle: true,
  format: "esm",
  platform: "node",
  outfile,
  logLevel: "error",
  define: { "import.meta.env": "{}" },
});
try {
  await import(pathToFileURL(outfile).href + "?t=" + Date.now());
} finally {
  try {
    fs.unlinkSync(outfile);
  } catch {}
}
