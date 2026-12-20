/**
 * The 3D jersey is built from the flat product shots: the shirt's outline is
 * inflated into a body, the front shot is mapped onto the front face and the
 * back shot (mirrored and fitted to the same outline by
 * scripts/jersey/textures.mjs) onto the back. Both faces share their edge, so
 * the shirt is closed from every angle.
 */

/** Texture size of public/jersey/*.webp, in pixels. */
export const TEXTURE_SIZE = 800;

/**
 * The front-of-shirt sponsor slot, in texture pixels: where HANNON sat. A logo
 * is fitted inside this box, centred.
 */
export const SLOT = { x: 283, y: 262, width: 260, height: 100 };

export type Face = { positions: Float32Array; uvs: Float32Array; index: Uint32Array };

/** The band closing the open hem between the faces: the shirt's inside, seen from below. */
export type Band = { positions: Float32Array; index: Uint32Array };

export type JerseyOptions = {
	/** Width of the whole texture in world units; the shirt is centred on the origin. */
	size?: number;
	/** Grid spacing, in mask pixels. */
	step?: number;
	/** How far the chest stands out from the outline, as a fraction of size. */
	depth?: number;
	/** Distance in from the edge (fraction of size) over which the body rounds up to full depth. */
	round?: number;
	/** The back is a little flatter than the front. */
	backDepth?: number;
	/**
	 * Leave the hem open, at the body's full depth, rather than pinching the
	 * faces together there.
	 */
	openHem?: boolean;
};

/**
 * Euclidean distance from each pixel to the nearest pixel where `feature` is
 * set, in pixels (Felzenszwalb and Huttenlocher's two-pass transform).
 */
export function distanceTransform(feature: Uint8Array, w: number, h: number): Float32Array {
	const INF = 1e20;
	const d = new Float64Array(w * h);
	for (let i = 0; i < w * h; i++) d[i] = feature[i] ? 0 : INF;
	const n = Math.max(w, h);
	const f = new Float64Array(n);
	const out = new Float64Array(n);
	const v = new Int32Array(n);
	const z = new Float64Array(n + 1);
	const pass = (len: number) => {
		let k = 0;
		v[0] = 0;
		z[0] = -INF;
		z[1] = INF;
		for (let q = 1; q < len; q++) {
			let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
			while (s <= z[k]) {
				k--;
				s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
			}
			k++;
			v[k] = q;
			z[k] = s;
			z[k + 1] = INF;
		}
		k = 0;
		for (let q = 0; q < len; q++) {
			while (z[k + 1] < q) k++;
			out[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
		}
	};
	for (let x = 0; x < w; x++) {
		for (let y = 0; y < h; y++) f[y] = d[y * w + x];
		pass(h);
		for (let y = 0; y < h; y++) d[y * w + x] = out[y];
	}
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) f[x] = d[y * w + x];
		pass(w);
		for (let x = 0; x < w; x++) d[y * w + x] = out[x];
	}
	const result = new Float32Array(w * h);
	for (let i = 0; i < w * h; i++) result[i] = Math.sqrt(d[i]);
	return result;
}

/** Signed distance to the outline, in pixels: positive inside the shirt, negative outside. */
export function signedDistance(inside: Uint8Array, w: number, h: number): Float32Array {
	const outside = new Uint8Array(w * h);
	for (let i = 0; i < w * h; i++) outside[i] = inside[i] ? 0 : 1;
	const toOutside = distanceTransform(outside, w, h);
	const toInside = distanceTransform(inside, w, h);
	const sd = new Float32Array(w * h);
	for (let i = 0; i < w * h; i++) sd[i] = inside[i] ? toOutside[i] - 0.5 : 0.5 - toInside[i];
	return sd;
}

/**
 * Build the front and back faces from the shirt's alpha mask (w×h, 0–255,
 * covering the whole texture).
 */
export function buildJersey(alpha: Uint8Array, w: number, h: number, options: JerseyOptions = {}): { front: Face; back: Face; hem: Band } {
	const { size = 2, step = 2, depth = 0.14, round = 0.3, backDepth = 0.9, openHem = true } = options;
	const inside = new Uint8Array(w * h);
	for (let i = 0; i < w * h; i++) inside[i] = alpha[i] > 127 ? 1 : 0;
	const sd = signedDistance(inside, w, h);
	const clampAt = (field: Float32Array) => (x: number, y: number) => field[Math.min(h - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)))];
	const at = clampAt(sd);
	// The body carries on below the hem, so the hem keeps its depth instead of closing up.
	const body = openHem ? hemExtended(inside, w, h) : inside;
	const bodyAt = openHem ? clampAt(signedDistance(body, w, h)) : at;

	const cols = Math.floor((w - 1) / step) + 1;
	const rows = Math.floor((h - 1) / step) + 1;
	const scale = size / w; // world units per mask pixel

	// Each grid vertex is inside, on the edge (an outside vertex next to an inside one,
	// moved onto the outline) or unused.
	const INSIDE = 1, EDGE = 2;
	const kind = new Uint8Array(cols * rows);
	for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (at(c * step, r * step) > 0) kind[r * cols + c] = INSIDE;
	for (let r = 0; r < rows; r++)
		for (let c = 0; c < cols; c++) {
			if (kind[r * cols + c]) continue;
			let near = false;
			for (let dr = -1; dr <= 1 && !near; dr++)
				for (let dc = -1; dc <= 1; dc++) {
					const rr = r + dr, cc = c + dc;
					if (rr >= 0 && rr < rows && cc >= 0 && cc < cols && kind[rr * cols + cc] === INSIDE) {
						near = true;
						break;
					}
				}
			if (near) kind[r * cols + c] = EDGE;
		}

	const vertexOf = new Int32Array(cols * rows).fill(-1);
	const px: number[] = [];
	const py: number[] = [];
	const height: number[] = [];
	const isEdge: boolean[] = [];
	for (let r = 0; r < rows; r++)
		for (let c = 0; c < cols; c++) {
			const k = kind[r * cols + c];
			if (!k) continue;
			let x = c * step, y = r * step;
			const d = at(x, y);
			// How far in the body runs from here. On the outline that is zero, except
			// along an open hem, where the body's own edge lies further off.
			const reach = k === EDGE ? bodyAt(x, y) - d : bodyAt(x, y);
			if (k === EDGE) {
				// Walk down the distance field's gradient onto the outline.
				const gx = (at(x + 1, y) - at(x - 1, y)) / 2;
				const gy = (at(x, y + 1) - at(x, y - 1)) / 2;
				const g = Math.hypot(gx, gy) || 1;
				x -= (d * gx) / g;
				y -= (d * gy) / g;
			}
			vertexOf[r * cols + c] = px.length;
			px.push(x);
			py.push(y);
			isEdge.push(k === EDGE);
			// Rises steeply from the edge and levels off: thin sleeves stay slim, the chest full.
			const t = Math.min(1, (Math.max(0, reach) * scale) / (round * size));
			height.push(depth * size * (1 - Math.pow(1 - t, 2.2)));
		}

	// Soften the ridges the distance field leaves along the middle of the body.
	const neighbours: number[][] = px.map(() => []);
	for (let r = 0; r < rows; r++)
		for (let c = 0; c < cols; c++) {
			const a = vertexOf[r * cols + c];
			if (a < 0) continue;
			if (c + 1 < cols && vertexOf[r * cols + c + 1] >= 0) {
				neighbours[a].push(vertexOf[r * cols + c + 1]);
				neighbours[vertexOf[r * cols + c + 1]].push(a);
			}
			if (r + 1 < rows && vertexOf[(r + 1) * cols + c] >= 0) {
				neighbours[a].push(vertexOf[(r + 1) * cols + c]);
				neighbours[vertexOf[(r + 1) * cols + c]].push(a);
			}
		}
	let hs = Float64Array.from(height);
	for (let it = 0; it < 6; it++) {
		const next = Float64Array.from(hs);
		for (let i = 0; i < hs.length; i++) {
			if ((isEdge[i] && hs[i] === 0) || neighbours[i].length === 0) continue;
			let s = 0;
			for (const j of neighbours[i]) s += hs[j];
			next[i] = 0.5 * hs[i] + (0.5 * s) / neighbours[i].length;
		}
		hs = next;
	}

	const tris: number[] = [];
	for (let r = 0; r + 1 < rows; r++)
		for (let c = 0; c + 1 < cols; c++) {
			const a = vertexOf[r * cols + c], b = vertexOf[r * cols + c + 1];
			const d = vertexOf[(r + 1) * cols + c], e = vertexOf[(r + 1) * cols + c + 1];
			const corners = [a, b, d, e];
			if (corners.every((v) => v >= 0)) {
				if (corners.every((v) => isEdge[v])) continue;
				tris.push(a, d, b, b, d, e);
			} else {
				// A corner of the outline: keep the one triangle that has all its vertices.
				for (const t of [[a, d, b], [b, d, e], [a, d, e], [a, e, b]])
					if (t.every((v) => v >= 0) && !t.every((v) => isEdge[v])) {
						tris.push(...t);
						break;
					}
			}
		}

	const n = px.length;
	const uvs = new Float32Array(n * 2);
	const front = new Float32Array(n * 3);
	const back = new Float32Array(n * 3);
	for (let i = 0; i < n; i++) {
		// Mask pixels sit at pixel centres; texture v runs bottom to top.
		uvs[i * 2] = (px[i] + 0.5) / w;
		uvs[i * 2 + 1] = 1 - (py[i] + 0.5) / h;
		const x = (px[i] + 0.5 - w / 2) * scale;
		const y = (h / 2 - py[i] - 0.5) * scale;
		front.set([x, y, hs[i]], i * 3);
		back.set([x, y, -hs[i] * backDepth], i * 3);
	}
	const frontIndex = Uint32Array.from(tris);
	const backIndex = new Uint32Array(tris.length);
	for (let i = 0; i < tris.length; i += 3) backIndex.set([tris[i], tris[i + 2], tris[i + 1]], i);
	return {
		front: { positions: front, uvs, index: frontIndex },
		back: { positions: back, uvs, index: backIndex },
		hem: hemBand(tris, front, back),
	};
}

/**
 * The mask with every column of the hem carried down to the bottom of the
 * texture. Hem columns are those whose lowest shirt pixel is in the bottom
 * fifth of the shirt (the sleeves end well above that).
 */
function hemExtended(inside: Uint8Array, w: number, h: number) {
	const lowest = new Int32Array(w).fill(-1);
	let top = h, bottom = -1;
	for (let y = 0; y < h; y++)
		for (let x = 0; x < w; x++)
			if (inside[y * w + x]) {
				lowest[x] = y;
				top = Math.min(top, y);
				bottom = Math.max(bottom, y);
			}
	const out = new Uint8Array(inside);
	const hemLine = bottom - (bottom - top) * 0.2;
	for (let x = 0; x < w; x++) if (lowest[x] >= hemLine) for (let y = lowest[x]; y < h; y++) out[y * w + x] = 1;
	return out;
}

/** Quads joining the front and back along every outline edge where the faces don't meet. */
function hemBand(tris: number[], front: Float32Array, back: Float32Array): Band {
	const uses = new Map<string, [number, number, number]>();
	for (let t = 0; t < tris.length; t += 3)
		for (let k = 0; k < 3; k++) {
			const a = tris[t + k], b = tris[t + ((k + 1) % 3)];
			const key = a < b ? `${a},${b}` : `${b},${a}`;
			const seen = uses.get(key);
			uses.set(key, seen ? [seen[0], seen[1], seen[2] + 1] : [a, b, 1]);
		}
	const positions: number[] = [];
	const index: number[] = [];
	for (const [a, b, count] of uses.values()) {
		if (count !== 1 || (front[a * 3 + 2] === 0 && front[b * 3 + 2] === 0)) continue;
		const base = positions.length / 3;
		for (const [src, i] of [[front, a], [front, b], [back, b], [back, a]] as const) positions.push(src[i * 3], src[i * 3 + 1], src[i * 3 + 2]);
		index.push(base, base + 1, base + 2, base, base + 2, base + 3);
	}
	return { positions: Float32Array.from(positions), index: Uint32Array.from(index) };
}

/**
 * Where a logo of the given size goes inside the slot: as large as fits,
 * centred, never stretched.
 */
export function fitLogo(width: number, height: number, slot = SLOT): { x: number; y: number; width: number; height: number } {
	const k = Math.min(slot.width / width, slot.height / height);
	const w = width * k, h = height * k;
	return { x: slot.x + (slot.width - w) / 2, y: slot.y + (slot.height - h) / 2, width: w, height: h };
}
