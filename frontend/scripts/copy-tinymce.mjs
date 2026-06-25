import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "tinymce");
const target = join(root, "public", "tinymce");

if (!existsSync(source)) {
  console.warn("[copy-tinymce] tinymce package not found — run npm install first.");
  process.exit(0);
}

if (existsSync(target)) {
  rmSync(target, { recursive: true, force: true });
}

mkdirSync(join(root, "public"), { recursive: true });
cpSync(source, target, { recursive: true });
console.log("[copy-tinymce] Copied TinyMCE assets to public/tinymce");
