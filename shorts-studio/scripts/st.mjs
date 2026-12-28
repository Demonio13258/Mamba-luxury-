// stills from an existing bundle: COMP=.. node scripts/st.mjs <bundle> <outPrefix> <f,f,..> [scale] [dpr]
import path from "node:path"; import { browserExecutable, chromiumOptions } from "./lib/chrome.mjs";
import { selectComposition, renderStill, openBrowser } from "@remotion/renderer";
const [url, pre, fs_, scale = "0.5", dpr = "0.5"] = process.argv.slice(2); const serveUrl = path.resolve(url), inputProps = { post: { dpr: Number(dpr) } };
const b = await openBrowser("chrome", { browserExecutable, chromiumOptions });
const composition = await selectComposition({ serveUrl, id: process.env.COMP, puppeteerInstance: b, browserExecutable, chromiumOptions, inputProps });
for (const f of fs_.split(",")) await renderStill({ composition, serveUrl, frame: Number(f), output: `${pre}${f.padStart(4, "0")}.jpg`, imageFormat: "jpeg", scale: Number(scale), inputProps, puppeteerInstance: b, chromiumOptions, timeoutInMilliseconds: 120000 });
await b.close({ silent: true }); process.exit(0);
