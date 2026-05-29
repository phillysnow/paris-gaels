#!/usr/bin/env npx tsx
/**
 * Adds alt text to Prismic assets that are missing it.
 * Alt text is derived from the asset filename (human-readable, title-cased).
 *
 * Usage:
 *   PRISMIC_WRITE_TOKEN=<token> npx tsx scripts/add-alt-text.ts
 *
 * Flags:
 *   --dry-run   Preview changes without writing
 *   --force     Update assets that already have alt text (overwrite)
 *   --filter    Only process assets whose filename contains this string
 *               e.g. --filter banner
 */

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const DRY_RUN = process.argv.includes("--dry-run");
const FORCE = process.argv.includes("--force");

const filterArg = process.argv.find((_, i, a) => a[i - 1] === "--filter");

// ── Config ───────────────────────────────────────────────────────────────────

function writeToken(): string {
  const t = process.env.PRISMIC_WRITE_TOKEN?.trim();
  if (!t) throw new Error("Set PRISMIC_WRITE_TOKEN in your environment.");
  return t;
}

function repositoryName(): string {
  const raw = readFileSync(join(rootDir, "slicemachine.config.json"), "utf8");
  return (JSON.parse(raw) as { repositoryName: string }).repositoryName;
}

const REPO = repositoryName();
const TOKEN = writeToken();
const ASSET_API = "https://asset-api.prismic.io";

// ── Assets API helpers ───────────────────────────────────────────────────────

interface Asset {
  id: string;
  filename: string;
  alt?: string | null;
  url: string;
  created_at: string;
}

interface AssetsResponse {
  items: Asset[];
  total: number;
  cursor?: string;
}

async function fetchAllAssets(): Promise<Asset[]> {
  const all: Asset[] = [];
  let cursor: string | undefined;

  do {
    const url = new URL(`${ASSET_API}/assets`);
    url.searchParams.set("pageSize", "100");
    if (cursor) url.searchParams.set("cursor", cursor);

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "x-prismic-repository": REPO,
        repository: REPO,
      },
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Assets API error ${res.status}: ${text}`);
    }

    const data = (await res.json()) as AssetsResponse;
    all.push(...data.items);
    cursor = data.cursor;
  } while (cursor);

  return all;
}

async function patchAlt(id: string, alt: string): Promise<void> {
  const res = await fetch(`${ASSET_API}/assets/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "x-prismic-repository": REPO,
      repository: REPO,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ alt }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PATCH failed for ${id} — ${res.status}: ${text}`);
  }
}

// ── Alt text generation ───────────────────────────────────────────────────────

/**
 * Converts a filename into human-readable alt text.
 *
 * Examples:
 *   "paris-gaels-banner.jpg"   → "Paris Gaels Banner"
 *   "2018_FranceChampions.png" → "2018 France Champions"
 *   "IMG_4032.jpg"             → "IMG 4032"
 */
function altFromFilename(filename: string): string {
  return filename
    .replace(/\.[^.]+$/, "")            // strip extension
    .replace(/([a-z])([A-Z])/g, "$1 $2") // split camelCase
    .replace(/[_\-\.]+/g, " ")           // separators → spaces
    .replace(/\s+/g, " ")               // collapse whitespace
    .trim()
    .split(" ")
    .map((word) =>
      // Title-case each word unless it looks like an acronym or number
      /^[A-Z]{2,}$/.test(word) || /^\d/.test(word)
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    )
    .join(" ");
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`Repository: ${REPO}`);
  console.log(`Mode:       ${DRY_RUN ? "DRY RUN (no writes)" : "LIVE"}`);
  console.log(`Force:      ${FORCE ? "yes (overwrite existing alt text)" : "no (skip assets with existing alt text)"}`);
  if (filterArg) console.log(`Filter:     filename contains "${filterArg}"`);
  console.log();

  console.log("Fetching assets...");
  let assets = await fetchAllAssets();
  console.log(`  ${assets.length} total assets\n`);

  if (filterArg) {
    assets = assets.filter((a) => a.filename.toLowerCase().includes(filterArg.toLowerCase()));
    console.log(`  After filter: ${assets.length} assets\n`);
  }

  const toUpdate = assets.filter((a) => FORCE || !a.alt);
  const skipped = assets.length - toUpdate.length;

  console.log(`  ${toUpdate.length} to update, ${skipped} already have alt text (skipped)\n`);

  if (toUpdate.length === 0) {
    console.log("Nothing to update.");
    return;
  }

  let updated = 0;
  let failed = 0;

  for (const asset of toUpdate) {
    const alt = altFromFilename(asset.filename);
    const existingLabel = asset.alt ? ` (was: "${asset.alt}")` : "";
    console.log(`  ${asset.filename} → "${alt}"${existingLabel}`);

    if (!DRY_RUN) {
      try {
        await patchAlt(asset.id, alt);
        updated++;
      } catch (err) {
        console.error(`    ❌ Failed: ${err}`);
        failed++;
      }
    }
  }

  if (DRY_RUN) {
    console.log(`\nDRY RUN — would update ${toUpdate.length} asset(s).`);
  } else {
    console.log(`\nDone — ${updated} updated, ${failed} failed.`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
