import { describe, expect, it } from "vitest";

import { SLOT, buildJersey, distanceTransform, fitLogo, signedDistance } from "./jersey";

/** A w×w alpha mask holding a filled disc. */
function disc(w: number, radius: number) {
	const alpha = new Uint8Array(w * w);
	for (let y = 0; y < w; y++)
		for (let x = 0; x < w; x++) if (Math.hypot(x + 0.5 - w / 2, y + 0.5 - w / 2) < radius) alpha[y * w + x] = 255;
	return alpha;
}

describe("distanceTransform", () => {
	it("measures straight-line distance to the nearest feature", () => {
		const w = 9;
		const feature = new Uint8Array(w * w);
		feature[4 * w + 4] = 1;
		const d = distanceTransform(feature, w, w);
		expect(d[4 * w + 4]).toBe(0);
		expect(d[4 * w + 8]).toBeCloseTo(4);
		expect(d[0]).toBeCloseTo(Math.hypot(4, 4));
	});
});

describe("signedDistance", () => {
	it("is positive inside, negative outside and about zero at the edge", () => {
		const w = 64;
		const inside = new Uint8Array(disc(64, 20).map((a) => (a ? 1 : 0)));
		const sd = signedDistance(inside, w, w);
		expect(sd[32 * w + 32]).toBeGreaterThan(18);
		expect(sd[0]).toBeLessThan(-20);
		expect(Math.abs(sd[32 * w + 32 + 20])).toBeLessThan(1);
	});
});

describe("buildJersey", () => {
	const w = 128;
	const { front, back, hem } = buildJersey(disc(w, 40), w, w, { size: 2, step: 2, openHem: false });
	const count = front.positions.length / 3;

	it("shares vertices and UVs between the faces", () => {
		expect(back.positions.length).toBe(front.positions.length);
		expect(back.index.length).toBe(front.index.length);
		expect(front.uvs.length).toBe(count * 2);
		for (const i of front.index) expect(i).toBeLessThan(count);
		expect(front.positions.every(Number.isFinite)).toBe(true);
	});

	it("closes: the outline vertices lie on the outline, with both faces meeting there", () => {
		const radius = (40 / w) * 2;
		let onEdge = 0;
		for (let i = 0; i < count; i++) {
			const [x, y, z] = front.positions.subarray(i * 3, i * 3 + 3);
			if (z !== 0) continue;
			onEdge++;
			expect(Math.abs(Math.hypot(x, y) - radius)).toBeLessThan(0.03);
			expect(back.positions[i * 3 + 2]).toBeCloseTo(0);
		}
		expect(onEdge).toBeGreaterThan(40);
	});

	it("bulges forward at the front and backward at the back", () => {
		const zs = Array.from({ length: count }, (_, i) => front.positions[i * 3 + 2]);
		expect(Math.min(...zs)).toBe(0);
		expect(Math.max(...zs)).toBeGreaterThan(0.1);
		expect(Math.max(...zs)).toBeLessThanOrEqual(0.3);
		for (let i = 0; i < count; i++) expect(back.positions[i * 3 + 2]).toBeLessThanOrEqual(0);
	});

	it("faces the front triangles towards the viewer and the back ones away", () => {
		const normalZ = (p: Float32Array, idx: Uint32Array, t: number) => {
			const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]].map((i) => [p[i * 3], p[i * 3 + 1]]);
			return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
		};
		let frontward = 0, backward = 0;
		for (let t = 0; t < front.index.length; t += 3) {
			if (normalZ(front.positions, front.index, t) > 0) frontward++;
			if (normalZ(back.positions, back.index, t) < 0) backward++;
		}
		// Slivers squashed onto the outline can tip over; the body must not.
		expect(frontward / (front.index.length / 3)).toBeGreaterThan(0.97);
		expect(backward / (back.index.length / 3)).toBeGreaterThan(0.97);
	});

	it("needs no hem band when the faces meet all round", () => {
		expect(hem.index.length).toBe(0);
	});
});

describe("buildJersey with an open hem", () => {
	// A plain rectangle of shirt: its bottom edge is the hem.
	const w = 96;
	const alpha = new Uint8Array(w * w);
	for (let y = 16; y < 80; y++) for (let x = 24; x < 72; x++) alpha[y * w + x] = 255;
	const { front, back, hem } = buildJersey(alpha, w, w, { size: 2, step: 2 });
	const count = front.positions.length / 3;
	const bottom = Math.min(...Array.from({ length: count }, (_, i) => front.positions[i * 3 + 1]));

	it("keeps the body's depth along the hem", () => {
		const centre = Array.from({ length: count }, (_, i) => i).find((i) => Math.abs(front.positions[i * 3]) < 0.03 && Math.abs(front.positions[i * 3 + 1] - bottom) < 0.02);
		expect(centre).toBeDefined();
		expect(front.positions[centre! * 3 + 2]).toBeGreaterThan(0.1);
		expect(back.positions[centre! * 3 + 2]).toBeLessThan(-0.1);
	});

	it("closes the hem with a band between the faces, and only there", () => {
		expect(hem.index.length).toBeGreaterThan(0);
		for (let i = 0; i < hem.positions.length / 3; i++) expect(hem.positions[i * 3 + 1]).toBeLessThan(bottom + 0.4);
	});

	it("still closes the top and sides", () => {
		const top = Math.max(...Array.from({ length: count }, (_, i) => front.positions[i * 3 + 1]));
		for (let i = 0; i < count; i++) if (Math.abs(front.positions[i * 3 + 1] - top) < 0.01) expect(front.positions[i * 3 + 2]).toBe(0);
	});
});

describe("fitLogo", () => {
	it("fits a wide logo to the slot's width, centred vertically", () => {
		const r = fitLogo(1000, 100);
		expect(r.width).toBeCloseTo(SLOT.width);
		expect(r.height).toBeCloseTo(SLOT.width / 10);
		expect(r.y + r.height / 2).toBeCloseTo(SLOT.y + SLOT.height / 2);
	});

	it("fits a tall logo to the slot's height, centred horizontally", () => {
		const r = fitLogo(100, 400);
		expect(r.height).toBeCloseTo(SLOT.height);
		expect(r.x + r.width / 2).toBeCloseTo(SLOT.x + SLOT.width / 2);
	});
});
