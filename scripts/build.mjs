import { copyFile, cp, mkdir, readFile } from "node:fs/promises";
import { Script } from "node:vm";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = resolve(root, "index.html");
const outputPath = resolve(root, "dist", "index.html");
const sellerScriptPath = resolve(root, "seller.js");
const sellerStylePath = resolve(root, "seller.css");
const redirectsPath = resolve(root, "_redirects");
const html = await readFile(sourcePath, "utf8");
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

await mkdir(dirname(outputPath), { recursive: true });
await execFileAsync(
  process.execPath,
  [
    resolve(root, "node_modules", "tailwindcss", "lib", "cli", "index.js"),
    "-c",
    resolve(root, "tailwind.config.js"),
    "-i",
    resolve(root, "tailwind.input.css"),
    "-o",
    resolve(root, "dist", "tailwind.css"),
    "--minify",
  ],
  { cwd: root },
);
await copyFile(sourcePath, outputPath);
await copyFile(sellerScriptPath, resolve(root, "dist", "seller.js"));
await copyFile(sellerStylePath, resolve(root, "dist", "seller.css"));
await copyFile(redirectsPath, resolve(root, "dist", "_redirects"));
await cp(resolve(root, "assets"), resolve(root, "dist", "assets"), {
  recursive: true,
});
console.log(`Built static app to dist/index.html (${checkedScripts} scripts checked).`);
