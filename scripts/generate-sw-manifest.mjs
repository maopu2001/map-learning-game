import fs from "node:fs";
import path from "node:path";

function getFiles(dir, base = "") {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const relPath = path.join(base, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFiles(fullPath, relPath));
    } else {
      results.push("/_next/static/" + relPath.replace(/\\/g, "/"));
    }
  }
  return results;
}

const outDir = path.join(process.cwd(), "out");
const outStaticDir = path.join(outDir, "_next", "static");
const staticDir = fs.existsSync(outStaticDir)
  ? outStaticDir
  : path.join(process.cwd(), ".next", "static");
const files = getFiles(staticDir);
const manifestJson = JSON.stringify(files, null, 2);

const publicManifestPath = path.join(process.cwd(), "public", "sw-manifest.json");
fs.writeFileSync(publicManifestPath, manifestJson, "utf-8");

console.log(`Generated ${publicManifestPath} with ${files.length} static chunks.`);

if (fs.existsSync(outDir)) {
  const outManifestPath = path.join(outDir, "sw-manifest.json");
  fs.writeFileSync(outManifestPath, manifestJson, "utf-8");
  console.log(`Generated ${outManifestPath} with ${files.length} static chunks.`);
}
