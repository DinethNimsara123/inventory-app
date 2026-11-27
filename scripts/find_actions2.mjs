// Identify dev-server action IDs from the compiled dev chunks
import fs from "node:fs";
import path from "node:path";

const devDir = path.join("c:/inventory_system/inventory-app", ".next/static/chunks/app");
if (!fs.existsSync(devDir)) { console.log("No dev chunks found"); process.exit(1); }

const files = fs.readdirSync(devDir);
console.log("Chunk files:", files);

// Look for server-reference-manifest in dev .next
const devManifest = path.join("c:/inventory_system/inventory-app", ".next/server/server-reference-manifest.json");
if (fs.existsSync(devManifest)) {
  const m = JSON.parse(fs.readFileSync(devManifest, "utf8"));
  for (const [id, info] of Object.entries(m.node || {})) {
    console.log(info.exportedName, "->", id);
  }
}
