import { describe, expect, it } from "vitest";

import { SEAMS, orientation, printLines, seamPath } from "./football";

describe("SEAMS", () => {
	it("has the 12 face edges and 12 strip seams of an 18-panel ball", () => {
		expect(SEAMS).toHaveLength(24);
	});
	it("lies on the surface of the ball", () => {
		for (const seam of SEAMS) for (const [x, y, z] of seam) expect(Math.hypot(x, y, z)).toBeCloseTo(1);
	});
});

describe("seamPath", () => {
	it("stays inside the ball's outline", () => {
		const r = 30;
		for (const spin of [0, 1, 2, 3]) {
			const numbers = seamPath(orientation(spin), r).match(/-?\d+(\.\d+)?/g)!.map(Number);
			for (let i = 0; i < numbers.length; i += 2) expect(Math.hypot(numbers[i], numbers[i + 1])).toBeLessThanOrEqual(r + 0.01);
		}
	});
});

describe("printLines", () => {
	it("shows the print on the front at rest, above the middle like the real ball", () => {
		const front = printLines(orientation(0), 30).filter((line) => line.opacity > 0);
		expect(front.map((line) => line.text)).toEqual(["O'NEILLS", "ALL-IRELAND"]);
		const y = Number(front[0].transform.match(/(-?[\d.]+)\)$/)![1]);
		expect(y).toBeLessThan(0);
	});
	it("hides the front print once the ball has turned half over", () => {
		const lines = printLines(orientation(Math.PI), 30);
		expect(lines.slice(0, 2).every((line) => line.opacity === 0)).toBe(true);
		expect(lines.slice(2).every((line) => line.opacity > 0)).toBe(true);
	});
});
