import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { zipSync } from "fflate";
function bundle(root, files, skip = new Set()) {
  const entries = {};
  function add(relative) {
    const path = join(root, relative);
    for (const item of readdirSync(path, { withFileTypes: true })) {
      const name = join(relative, item.name);
      if (skip.has(name)) continue;
      if (item.isDirectory()) add(name);
      else if (item.isFile()) entries[name] = readFileSync(join(root, name));
    }
  }
  for (const file of files) {
    if (file.endsWith("/")) add(file.slice(0, -1));
    else entries[file] = readFileSync(join(root, file));
  }
  return zipSync(entries, { level: 5 });
}
const source = bundle(".", [
  "app/",
  "src/",
  "public/",
  "tests/",
  "scripts/",
  "package.json",
  "package-lock.json",
  "next.config.mjs",
  "next-env.d.ts",
  "tsconfig.json",
  "vitest.config.ts",
  ".gitignore",
  ...readdirSync(".").filter((f) => f.endsWith(".md")),
]);
const build = bundle("out", ["/"], new Set(["downloads"]));
mkdirSync("out/downloads", { recursive: true });
writeFileSync("out/downloads/birthday-adventure-source.zip", source);
writeFileSync("out/downloads/birthday-adventure-build.zip", build);
