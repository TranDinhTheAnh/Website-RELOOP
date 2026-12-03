import { copyFile, cp, mkdir, readFile } from "node:fs/promises";
import { Script } from "node:vm";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = resolve(root, "index.html");
const outputPath = resolve(root, "dist", "index.html");
const appScriptPath = resolve(root, "app.js");
const sellerScriptPath = resolve(root, "seller.js");
const siteStylePath = resolve(root, "site.css");
const sellerStylePath = resolve(root, "seller.css");
const tailwindStylePath = resolve(root, "tailwind.css");
const redirectsPath = resolve(root, "_redirects");
const html = await readFile(sourcePath, "utf8");
const appScript = await readFile(appScriptPath, "utf8");
const sellerScript = await readFile(sellerScriptPath, "utf8");
const scriptTags = html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi);
let checkedScripts = 0;

for (const [index, match] of [...scriptTags].entries()) {
  const source = match[1].trim();
  if (!source) continue;
  new Script(source, { filename: `index-inline-${index}.js` });
  checkedScripts += 1;
}
new Script(sellerScript, { filename: "seller.js" });
new Script(appScript, { filename: "app.js" });

await mkdir(dirname(outputPath), { recursive: true });
await copyFile(sourcePath, outputPath);
await copyFile(appScriptPath, resolve(root, "dist", "app.js"));
await copyFile(sellerScriptPath, resolve(root, "dist", "seller.js"));
await copyFile(siteStylePath, resolve(root, "dist", "site.css"));
await copyFile(sellerStylePath, resolve(root, "dist", "seller.css"));
await copyFile(tailwindStylePath, resolve(root, "dist", "tailwind.css"));
await copyFile(redirectsPath, resolve(root, "dist", "_redirects"));
await cp(resolve(root, "assets"), resolve(root, "dist", "assets"), {
  recursive: true,
});
console.log(`Built static app to dist/index.html (${checkedScripts + 2} scripts checked).`);
