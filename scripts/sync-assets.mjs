// Fetches the storefront images that are not committed to git.
//
// The restaurant photos and mascot poses are large binaries, so they are kept
// out of the repository and pulled from the already-published site at build
// time. Files that already exist locally are left untouched, which keeps local
// development offline-friendly.
//
// Override the source with ASSET_BASE_URL=<origin>.
import { mkdir, stat, writeFile } from "node:fs/promises";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const BASE = (process.env.ASSET_BASE_URL || "https://daylight-cafe-kharian-ikt7ct.freebuff.site").replace(/\/+$/, "");
const root = process.cwd();

async function exists(path) {
  try {
    const info = await stat(path);
    return info.size > 0;
  } catch {
    return false;
  }
}

const assets = JSON.parse(await readFile(join(root, "scripts", "assets.json"), "utf8"));
const missing = [];

for (const rel of assets) {
  if (await exists(join(root, "public", rel))) continue;
  missing.push(rel);
}

if (missing.length === 0) {
  console.log("[assets] all local assets present");
  process.exit(0);
}

// The svg icon is committed with the source; only fetch if it is really gone.
let failed = 0;

for (const rel of missing) {
  const url = `${BASE}/${rel}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length === 0) throw new Error("empty response");
    const target = join(root, "public", rel);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, buffer);
    console.log(`[assets] fetched ${rel} (${Math.round(buffer.length / 1024)} KB)`);
  } catch (error) {
    failed += 1;
    console.error(`[assets] could not fetch ${url}: ${error.message}`);
  }
}

if (failed > 0) {
  console.error(
    `[assets] ${failed} of ${missing.length} files are missing. Set ASSET_BASE_URL to a site that serves them, or add the files under public/.`,
  );
  process.exit(1);
}

console.log(`[assets] restored ${missing.length} files from ${BASE}`);
