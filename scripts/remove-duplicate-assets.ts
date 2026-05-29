#!/usr/bin/env npx tsx
/**
 * Finds duplicate images in the Prismic asset library (same title), cross-references
 * with all published documents to identify which copies are unused, then deletes them.
 *
 * Usage:
 *   PRISMIC_WRITE_TOKEN=<token> npx tsx scripts/remove-duplicate-assets.ts
 *
 * Add --dry-run to preview without deleting:
 *   PRISMIC_WRITE_TOKEN=<token> npx tsx scripts/remove-duplicate-assets.ts --dry-run
 */

import * as prismic from "@prismicio/client";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const DRY_RUN = process.argv.includes("--dry-run");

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
  url: string;
  width?: number;
  height?: number;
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

async function deleteAsset(id: string): Promise<void> {
  const res = await fetch(`${ASSET_API}/assets/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "x-prismic-repository": REPO,
      repository: REPO,
    },
  });

  if (!res.ok && res.status !== 204) {
    const text = await res.text();
    throw new Error(`Delete failed for ${id} — ${res.status}: ${text}`);
  }
}

// ── Document scanning ────────────────────────────────────────────────────────

/** Recursively walk any value and collect all prismic.io image URLs found. */
function collectUrls(value: unknown, found: Set<string>): void {
  if (!value || typeof value !== "object") return;

  if (Array.isArray(value)) {
    for (const item of value) collectUrls(item, found);
    return;
  }

  const obj = value as Record<string, unknown>;

  // Prismic image URLs contain "images.prismic.io" — grab the base ID portion
  for (const v of Object.values(obj)) {
    if (typeof v === "string" && v.includes("images.prismic.io")) {
      // Strip query params and extract the asset ID segment
      try {
        const clean = v.split("?")[0];
        found.add(clean);
      } catch {}
    }
    collectUrls(v, found);
  }
}

async function collectUsedAssetUrls(): Promise<Set<string>> {
  const client = prismic.createClient(REPO, { accessToken: undefined });
  const docs = await client.dangerouslyGetAll();

  const used = new Set<string>();
  for (const doc of docs) {
    collectUrls(doc.data, used);
  }
  return used;
}

// ── Main ─────────────────────────────────────────────────────────────────────

function stripCdnParams(url: string): string {
  return url.split("?")[0];
}

/** Extract the stable asset ID from a Prismic CDN URL path. */
function assetIdFromUrl(url: string): string {
  // e.g. https://images.prismic.io/paris-gaels/abc123_filename.png
  return stripCdnParams(url).split("/").pop() ?? url;
}

async function main() {
  console.log(`Repository: ${REPO}`);
  console.log(`Mode: ${DRY_RUN ? "DRY RUN (no deletions)" : "LIVE"}\n`);

  // 1. Fetch all assets
  console.log("Fetching assets...");
  const assets = await fetchAllAssets();
  console.log(`  Found ${assets.length} total assets\n`);

  // 2. Group by normalised filename (strip extension, lowercase)
  const byTitle = new Map<string, Asset[]>();
  for (const asset of assets) {
    const key = asset.filename.replace(/\.[^.]+$/, "").toLowerCase().trim();
    const group = byTitle.get(key) ?? [];
    group.push(asset);
    byTitle.set(key, group);
  }

  const duplicateGroups = [...byTitle.entries()].filter(([, g]) => g.length > 1);
  console.log(`Found ${duplicateGroups.length} duplicate title group(s)\n`);

  if (duplicateGroups.length === 0) {
    console.log("No duplicates found.");
    return;
  }

  // 3. Collect all asset URLs referenced across published documents
  console.log("Scanning documents for asset references...");
  const usedUrls = await collectUsedAssetUrls();
  console.log(`  Scanned — ${usedUrls.size} unique image URL(s) found in documents\n`);

  // Helper: is this asset used in any document?
  function isUsed(asset: Asset): boolean {
    const assetPathKey = assetIdFromUrl(asset.url);
    for (const used of usedUrls) {
      if (used.includes(assetPathKey) || used.includes(asset.id)) return true;
    }
    return false;
  }

  // 4. For each duplicate group, keep the used one (or the oldest if none used),
  //    and collect the rest for deletion.
  const toDelete: Asset[] = [];
  let totalKept = 0;

  for (const [title, group] of duplicateGroups) {
    const used = group.filter(isUsed);
    const unused = group.filter((a) => !isUsed(a));

    console.log(`📁 "${title}" — ${group.length} copies, ${used.length} used`);
    for (const a of group) {
      const status = isUsed(a) ? "✅ USED" : "🗑  UNUSED";
      const date = a.created_at ? new Date(a.created_at).toISOString().slice(0, 10) : "?";
      console.log(`   ${status}  ${a.id}  ${a.filename}  (${date})`);
    }

    if (used.length > 0) {
      // Keep all used copies, delete all unused ones
      toDelete.push(...unused);
      totalKept += used.length;
      if (unused.length === 0) {
        // All copies are used — keep oldest, delete newer duplicates
        const sorted = [...group].sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        );
        toDelete.pop(); // undo the push above since unused was empty
        toDelete.push(...sorted.slice(1));
        totalKept = 1;
        console.log(`   ⚠️  All copies in use — keeping oldest, flagging ${sorted.length - 1} newer duplicate(s) for deletion`);
      }
    } else {
      // None used — keep oldest, delete the rest
      const sorted = [...group].sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );
      toDelete.push(...sorted.slice(1));
      totalKept++;
      console.log(`   ℹ️  None in use — keeping oldest copy`);
    }
    console.log();
  }

  console.log(`\nSummary: ${toDelete.length} asset(s) to delete, ${totalKept} kept\n`);

  if (toDelete.length === 0) {
    console.log("Nothing to delete.");
    return;
  }

  if (DRY_RUN) {
    console.log("DRY RUN — would delete:");
    for (const a of toDelete) console.log(`  ${a.id}  ${a.filename}`);
    return;
  }

  // 5. Delete
  console.log("Deleting...");
  let deleted = 0;
  for (const asset of toDelete) {
    try {
      await deleteAsset(asset.id);
      console.log(`  ✅ Deleted ${asset.id}  ${asset.filename}`);
      deleted++;
    } catch (err) {
      console.error(`  ❌ Failed to delete ${asset.id}: ${err}`);
    }
  }

  console.log(`\nDone — ${deleted}/${toDelete.length} deleted.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
