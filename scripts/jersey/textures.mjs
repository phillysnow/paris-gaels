/**
 * Builds the 3D jersey's textures from O'Neill's flat product shots.
 *
 *   node scripts/jersey/textures.mjs
 *
 * In:  scripts/jersey/front.jpg, scripts/jersey/back.jpg (jersey on white, 800×800)
 * Out: public/jersey/front.webp, public/jersey/back.webp (RGBA, same size)
 *
 * - The white background becomes transparent. Colours are padded outwards past
 *   the edge so texture filtering never pulls white into the silhouette.
 * - The front sponsor (HANNON and its stripes) is painted out, so the slot is
 *   empty for the logo the page draws there (see SLOT in src/slices/JerseyPreview/jersey.ts).
 * - The back is mirrored (it is seen from behind) and stretched row by row onto
 *   the front's silhouette, so both faces share one outline and one set of UVs.
 *
 * Re-run it when the kit changes. If the sponsor moves, update SPONSOR below.
 */
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "../../public/jersey");

/** The current front sponsor, in source pixels: the wordmark, then the stripes under it. */
const SPONSOR = [
	{ x0: 288, y0: 276, x1: 538, y1: 336, onlyBright: true },
	{ x0: 326, y0: 334, x1: 490, y1: 360, onlyBright: false },
];

async function load(file) {
	const { data, info } = await sharp(path.join(here, file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
	return { w: info.width, h: info.height, rgb: new Float32Array(data) };
}

/** Jersey pixels: everything not reachable from the border through near-white. */
function silhouette({ w, h, rgb }) {
	const white = (i) => {
		const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
		return Math.min(r, g, b) > 236 && Math.max(r, g, b) - Math.min(r, g, b) < 14;
	};
	const bg = new Uint8Array(w * h);
	const stack = [];
	for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
	for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
	while (stack.length) {
		const i = stack.pop();
		if (bg[i] || !white(i)) continue;
		bg[i] = 1;
		const x = i % w, y = (i / w) | 0;
		if (x > 0) stack.push(i - 1);
		if (x < w - 1) stack.push(i + 1);
		if (y > 0) stack.push(i - w);
		if (y < h - 1) stack.push(i + w);
	}
	const mask = new Uint8Array(w * h);
	for (let i = 0; i < w * h; i++) mask[i] = bg[i] ? 0 : 1;
	return erode(mask, w, h); // drop the pixels blended with the white background
}

function erode(mask, w, h) {
	const outMask = new Uint8Array(mask);
	for (let y = 1; y < h - 1; y++)
		for (let x = 1; x < w - 1; x++) {
			const i = y * w + x;
			if (mask[i] && !(mask[i - 1] && mask[i + 1] && mask[i - w] && mask[i + w])) outMask[i] = 0;
		}
	return outMask;
}

/** Fill the masked pixels smoothly from their surroundings (Laplace, coarse to fine). */
function inpaint(img, hole) {
	const { w, h, rgb } = img;
	const idx = [];
	for (let i = 0; i < w * h; i++) if (hole[i]) idx.push(i);
	// Start from the average of the hole's border so convergence is quick.
	for (const i of idx) for (let c = 0; c < 3; c++) rgb[i * 3 + c] = 0;
	for (let step = 8; step >= 1; step >>= 1) {
		for (let it = 0; it < (step === 1 ? 1500 : 400); it++) {
			for (const i of idx) {
				const x = i % w, y = (i / w) | 0;
				const n = [];
				if (x >= step) n.push(i - step);
				if (x < w - step) n.push(i + step);
				if (y >= step) n.push(i - step * w);
				if (y < h - step) n.push(i + step * w);
				for (let c = 0; c < 3; c++) {
					let s = 0;
					for (const j of n) s += rgb[j * 3 + c];
					rgb[i * 3 + c] = s / n.length;
				}
			}
		}
	}
}

function sponsorHole(img) {
	const { w, h, rgb } = img;
	const hole = new Uint8Array(w * h);
	for (const r of SPONSOR) {
		for (let y = r.y0; y < r.y1; y++)
			for (let x = r.x0; x < r.x1; x++) {
				const i = y * w + x;
				// The wordmark is white on blue; anything noticeably lighter than the shirt is lettering.
				if (!r.onlyBright || rgb[i * 3] > 56) hole[i] = 1;
			}
	}
	// Grow the lettering by a few pixels to take its anti-aliased halo too.
	let grown = hole;
	for (let k = 0; k < 6; k++) {
		const next = new Uint8Array(grown);
		for (let y = 1; y < h - 1; y++)
			for (let x = 1; x < w - 1; x++) {
				const i = y * w + x;
				if (grown[i - 1] || grown[i + 1] || grown[i - w] || grown[i + w]) next[i] = 1;
			}
		grown = next;
	}
	return grown;
}

/** Each row's left and right edge, filtered over a few rows so the stretch doesn't comb. */
function rowExtents(mask, w, h) {
	const raw = [];
	for (let y = 0; y < h; y++) {
		let l = -1, r = -1;
		for (let x = 0; x < w; x++) if (mask[y * w + x]) { if (l < 0) l = x; r = x; }
		raw.push(l < 0 ? null : [l, r]);
	}
	const filled = raw.map((r, y) => (r ? y : -1)).filter((y) => y >= 0);
	const top = filled[0], bottom = filled[filled.length - 1];
	const rows = raw.map((r, y) => {
		if (!r) return null;
		// A median keeps the step at the cuffs sharp while removing single-row noise.
		const near = [];
		for (let k = -4; k <= 4; k++) if (raw[y + k]) near.push(raw[y + k]);
		const median = (v) => v.sort((a, b) => a - b)[v.length >> 1];
		return [median(near.map((e) => e[0])), median(near.map((e) => e[1]))];
	});
	// The cuff line: the last row where the sleeves still make the shirt much wider than the waist.
	const widest = Math.max(...filled.map((y) => rows[y][1] - rows[y][0]));
	const waist = rows[Math.round(top + (bottom - top) * 0.75)];
	const threshold = (widest + (waist[1] - waist[0])) / 2;
	let cuff = top;
	for (const y of filled) if (rows[y][1] - rows[y][0] > threshold) cuff = y;
	return { raw, rows, top, bottom, cuff };
}

/** Map a front row to the back row at the same place on the shirt: collar, cuffs and hem line up. */
function matchRow(F, B, y) {
	if (y <= F.cuff) return B.top + ((y - F.top) / (F.cuff - F.top)) * (B.cuff - B.top);
	return B.cuff + ((y - F.cuff) / (F.bottom - F.cuff)) * (B.bottom - B.cuff);
}

function sample(img, x, y) {
	const { w, h, rgb } = img;
	x = Math.min(Math.max(x, 0), w - 1.001);
	y = Math.min(Math.max(y, 0), h - 1.001);
	const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
	const o = [0, 0, 0];
	for (const [dx, dy, k] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
		const i = ((y0 + dy) * w + x0 + dx) * 3;
		for (let c = 0; c < 3; c++) o[c] += rgb[i + c] * k;
	}
	return o;
}

/** Mirror the back and stretch each of its rows onto the front's row at the same place. */
function fitBackToFront(back, backMask, frontMask) {
	const { w, h } = back;
	const F = rowExtents(frontMask, w, h);
	const B = rowExtents(backMask, w, h);
	const rgb = new Float32Array(w * h * 3);
	for (let y = F.top; y <= F.bottom; y++) {
		const fr = F.rows[y];
		if (!fr) continue;
		const sy = matchRow(F, B, y);
		const br = B.rows[Math.round(sy)] ?? B.rows[Math.floor(sy)] ?? B.rows[Math.ceil(sy)];
		if (!br) continue;
		for (let x = 0; x < w; x++) {
			if (!frontMask[y * w + x]) continue;
			const t = Math.min(1, Math.max(0, (x - fr[0]) / Math.max(1, fr[1] - fr[0])));
			// Mirrored: the front's left edge meets the back's right edge.
			rgb.set(sample(back, br[1] - t * (br[1] - br[0]), sy), (y * w + x) * 3);
		}
	}
	// Where an edge jumps (the cuffs end at slightly different rows left and right), the
	// row's own stretch smears the sleeve across the back. Carry the row above down instead.
	for (let y = F.top + 1; y <= F.bottom; y++) {
		const a = F.raw[y - 1], b = F.raw[y];
		if (!a || !b || (Math.abs(a[0] - b[0]) < 6 && Math.abs(a[1] - b[1]) < 6)) continue;
		rgb.copyWithin(y * w * 3, (y - 1) * w * 3, y * w * 3);
	}
	return { w, h, rgb };
}

/** Copy edge colours outwards so filtering at the silhouette never meets white. */
function padOutwards(img, mask, rings = 24) {
	const { w, h, rgb } = img;
	let known = new Uint8Array(mask);
	for (let k = 0; k < rings; k++) {
		const next = new Uint8Array(known);
		for (let y = 0; y < h; y++)
			for (let x = 0; x < w; x++) {
				const i = y * w + x;
				if (known[i]) continue;
				const s = [0, 0, 0];
				let n = 0;
				for (const j of [x > 0 && i - 1, x < w - 1 && i + 1, y > 0 && i - w, y < h - 1 && i + w]) {
					if (j === false || !known[j]) continue;
					for (let c = 0; c < 3; c++) s[c] += rgb[j * 3 + c];
					n++;
				}
				if (!n) continue;
				for (let c = 0; c < 3; c++) rgb[i * 3 + c] = s[c] / n;
				next[i] = 1;
			}
		known = next;
	}
}

async function write(img, mask, file) {
	const { w, h, rgb } = img;
	const rgba = Buffer.alloc(w * h * 4);
	for (let i = 0; i < w * h; i++) {
		for (let c = 0; c < 3; c++) rgba[i * 4 + c] = Math.round(Math.min(255, Math.max(0, rgb[i * 3 + c])));
		rgba[i * 4 + 3] = mask[i] ? 255 : 0;
	}
	await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
		.webp({ quality: 88, alphaQuality: 100, smartSubsample: true })
		.toFile(path.join(out, file));
	console.log("wrote", path.relative(process.cwd(), path.join(out, file)));
}

const front = await load("front.jpg");
const back = await load("back.jpg");
const frontMask = silhouette(front);
const backMask = silhouette(back);

inpaint(front, sponsorHole(front));
padOutwards(front, frontMask);
await write(front, frontMask, "front.webp");

const fitted = fitBackToFront(back, backMask, frontMask);
padOutwards(fitted, frontMask);
await write(fitted, frontMask, "back.webp");
