import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execSync } from "node:child_process";
import path from "node:path";
const [id, outDir, ...times] = process.argv.slice(2);
const chromiumOptions = { gl: "swangle" };
const browserExecutable = execSync("ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell /opt/pw-browsers/chromium_headless_shell-*/*/headless_shell 2>/dev/null | head -1").toString().trim();
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
for (const t of times) {
  await renderStill({ serveUrl, composition, output: `${outDir}/${id}_${t.padStart(6, "0")}.png`, frame: Math.round(parseFloat(t) * composition.fps), browserExecutable, chromiumOptions, scale: 0.4 });
}
execSync(`rm -rf ${serveUrl}`);
console.log("ok", composition.durationInFrames / composition.fps);
