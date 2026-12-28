// silent range render with progress: node scripts/rend.mjs <serveUrl|bundle> <a-b> <out.mp4> [scale] [props json] [crf]
import fs from "node:fs"; import path from "node:path";
import { browserExecutable, chromiumOptions } from "./lib/chrome.mjs";
import { bundle } from "@remotion/bundler"; import { renderMedia, selectComposition } from "@remotion/renderer";
const [url, range, out, scale = "0.5", props = "{}", crf = "18"] = process.argv.slice(2);
if (url === "bundle") { const d = path.resolve("out/bundle"); await bundle({ entryPoint: path.resolve(process.env.BRIDGE_ENTRY), publicDir: path.resolve("public"), outDir: d }); console.log(d); process.exit(0); }
const inputProps = JSON.parse(props), serveUrl = path.resolve(url), fx = new Set();
const composition = await selectComposition({ serveUrl, id: process.env.COMP, browserExecutable, chromiumOptions, inputProps });
const t0 = Date.now(); let first = 0;
await renderMedia({ composition, serveUrl, codec: "h264", crf: Number(crf), scale: Number(scale), outputLocation: out, muted: true, concurrency: 1, browserExecutable, chromiumOptions, inputProps, frameRange: range.split("-").map(Number), timeoutInMilliseconds: 300000,
  onBrowserLog: (l) => { if (l.text.includes("[FX]")) fx.add(l.text.trim()); },
  onProgress: ({ renderedFrames: n }) => { if (n && !first) first = Date.now(); if (n) fs.writeFileSync(out + ".prog", `${n} ${((Date.now() - first) / 1000 / Math.max(1, n - 1)).toFixed(2)} s/f`); } });
console.log(out, "done", ((Date.now() - t0) / 1000).toFixed(0) + "s", fs.readFileSync(out + ".prog", "utf8"), [...fx].join(" | "));
