import { build } from "esbuild";
import { cpSync, copyFileSync } from "node:fs";
import { basename } from "node:path";
cpSync("public", "dist", { recursive: true });
for (const asset of [
  "tesseract.js/dist/tesseract.min.js",
  "tesseract.js/dist/worker.min.js",
  "tesseract.js-core/tesseract-core-lstm.wasm.js",
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
]) {
  copyFileSync("node_modules/" + asset, "dist/" + basename(asset));
}
await build({
  entryPoints: ["app/main.jsx"],
  outfile: "dist/app.js",
  bundle: true,
  minify: true,
});
