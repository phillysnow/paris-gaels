import { describe, expect, it } from "vitest";

import { formatScore, scoreStore } from "./score";

describe("formatScore", () => {
	it("writes a GAA scoreline as goals-points with two-digit points", () => {
		expect(formatScore({ goals: 0, points: 0 })).toBe("0-00");
		expect(formatScore({ goals: 1, points: 4 })).toBe("1-04");
		expect(formatScore({ goals: 2, points: 12 })).toBe("2-12");
	});
});

describe("scoreStore", () => {
	it("counts goals and points and notifies listeners", () => {
		const start = scoreStore.get();
		let calls = 0;
		const unsubscribe = scoreStore.subscribe(() => calls++);
		scoreStore.add("point");
		scoreStore.add("goal");
		unsubscribe();
		scoreStore.add("point");
		expect(calls).toBe(2);
		expect(scoreStore.get()).toEqual({ goals: start.goals + 1, points: start.points + 2 });
	});
});
