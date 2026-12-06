import { describe, expect, it } from "vitest";

import { POSTS, buildGoal, buildScenery, judgeAtPosts, project, swipeToVelocity } from "./scene";

describe("judgeAtPosts", () => {
	it("scores a point over the bar between the posts", () => {
		expect(judgeAtPosts({ x: 0, y: POSTS.crossbar + 0.1, z: 1 })).toBe("point");
	});
	it("scores a goal under the bar between the posts", () => {
		expect(judgeAtPosts({ x: 0.1, y: POSTS.crossbar - 0.1, z: 1 })).toBe("goal");
	});
	it("calls it wide outside the posts", () => {
		expect(judgeAtPosts({ x: POSTS.halfWidth + 0.05, y: 0.5, z: 1 })).toBe("wide");
		expect(judgeAtPosts({ x: -(POSTS.halfWidth + 0.05), y: 0.1, z: 1 })).toBe("wide");
	});
});

describe("project", () => {
	it("puts the crossbar where the posts are drawn", () => {
		const bar = project({ x: POSTS.halfWidth, y: POSTS.crossbar, z: 1 });
		expect(bar.X).toBeCloseTo(940, 0);
		expect(bar.Y).toBeCloseTo(486.7, 0);
	});
});

describe("swipeToVelocity", () => {
	it("turns a longer upward swipe into a higher shot, capped", () => {
		expect(swipeToVelocity(0, 240).y).toBeCloseTo(1);
		expect(swipeToVelocity(0, 5000).y).toBe(2.4);
	});
});

describe("buildGoal", () => {
	it("stands straight uprights where the ball is judged, with the crossbar at the scoring height", () => {
		const goal = buildGoal();
		const bar = project({ x: POSTS.halfWidth, y: POSTS.crossbar, z: 1 });
		expect(goal.uprights).toEqual([1600 - bar.X, bar.X]);
		expect(goal.crossbar).toBeCloseTo(bar.Y);
		expect(goal.ground).toBeGreaterThan(goal.crossbar);
		expect(goal.top).toBeLessThan(goal.crossbar);
	});
});

describe("buildScenery", () => {
	it("is deterministic, so server and browser render the same skyline", () => {
		expect(buildScenery()).toEqual(buildScenery());
	});
});
