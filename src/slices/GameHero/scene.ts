/**
 * Geometry for the homepage game. Everything is drawn in a 1600×900 SVG
 * viewBox. The ball lives in a small "world": x is left/right, y is height and
 * z is depth, where z = 1 is the line of the goalposts.
 */

export const VIEW = { width: 1600, height: 900, horizon: 430 } as const;

/** Where the posts stand, in world units. */
export const POSTS = { halfWidth: 0.35, crossbar: 0.25, top: 1 } as const;

export const BALL_RADIUS = 0.03;
export const REST = { x: 0, y: BALL_RADIUS, z: 0.1 } as const;
export const GRAVITY = 1.6;
export const FORWARD_SPEED = 1.15;

/** The Eiffel Tower's centre line, placed just beside the right-hand post. */
export const TOWER_X = 1010;

export type Vec = { x: number; y: number; z: number };

export function project({ x, y, z }: Vec) {
	const s = 1 / (1 + 2 * z);
	const ground = VIEW.horizon + (VIEW.height - VIEW.horizon) * s;
	return { X: 800 + x * 1200 * s, Y: ground - y * 1200 * s, ground, s };
}

export type ShotResult = "point" | "goal" | "wide" | "short";

/** Decide what happened as the ball crosses the line of the posts. */
export function judgeAtPosts(ball: Vec): Exclude<ShotResult, "short"> {
	const between = Math.abs(ball.x) < POSTS.halfWidth;
	if (between && ball.y > POSTS.crossbar) return "point";
	if (between && ball.y > 0) return "goal";
	return "wide";
}

/** Turn a swipe (in viewBox units, up is positive) into a launch velocity. */
export function swipeToVelocity(dx: number, dyUp: number): Vec {
	return { x: dx / 1400, y: Math.min(2.4, dyUp / 240), z: FORWARD_SPEED };
}

/** Seeded random numbers, so the skyline is the same on the server and in the browser. */
function seeded(seed: number) {
	let s = seed;
	return () => {
		s = (s * 16807) % 2147483647;
		return (s - 1) / 2147483646;
	};
}

export function buildScenery() {
	const rnd = seeded(7);
	const stars = Array.from({ length: 90 }, () => ({
		x: Math.round(rnd() * 1600),
		y: Math.round(rnd() * 330),
		r: +(0.6 + rnd() * 1.4).toFixed(1),
		o: +(0.3 + rnd() * 0.7).toFixed(2),
	}));

	let skyline = `M0 ${VIEW.horizon}`;
	const windows: { x: number; y: number; o: number }[] = [];
	for (let x = 0; x < 1600; ) {
		const w = 40 + rnd() * 70;
		const top = 345 + rnd() * 65;
		skyline += ` L${x.toFixed(0)} ${(top + 14).toFixed(0)} L${(x + 8).toFixed(0)} ${top.toFixed(0)} L${(x + w - 8).toFixed(0)} ${top.toFixed(0)} L${(x + w).toFixed(0)} ${(top + 14).toFixed(0)}`;
		for (let k = 0; k < 3; k++) {
			if (rnd() < 0.55) {
				windows.push({
					x: Math.round(x + 10 + rnd() * (w - 26)),
					y: Math.round(top + 22 + rnd() * Math.max(0, 400 - top - 22)),
					o: +(0.35 + rnd() * 0.6).toFixed(2),
				});
			}
		}
		x += w;
	}
	skyline += ` L1600 ${VIEW.horizon} Z`;

	const sparkles = Array.from({ length: 46 }, () => {
		const y = 125 + rnd() * 300;
		const half = y < 290 ? 1 + ((y - 120) / 170) * 6 : 7 + ((y - 290) / 140) * 38;
		return { x: +(TOWER_X + (rnd() * 2 - 1) * half).toFixed(1), y: Math.round(y), delay: `${(rnd() * 0.6).toFixed(2)}s` };
	});

	const bands: { y: number; h: number; fill: string }[] = [];
	for (let i = 0; i < 16; i++) {
		const near = project({ x: 0, y: 0, z: i * 0.25 }).ground;
		const far = project({ x: 0, y: 0, z: (i + 1) * 0.25 }).ground;
		bands.push({ y: +far.toFixed(1), h: +(near - far + 0.5).toFixed(1), fill: i % 2 ? "#0F4127" : "#0C3820" });
	}

	return { stars, skyline, windows, sparkles, bands };
}

/** How far the net runs back behind the goal line, in world units. */
export const NET_DEPTH = 0.18;

/**
 * The goal: straight uprights, a plain crossbar and a net that runs back from
 * the crossbar to a bar on the ground, as on a real Gaelic pitch.
 */
export function buildGoal() {
	const { halfWidth: w, crossbar: bar, top } = POSTS;
	const back = 1 + NET_DEPTH;
	const at = (x: number, y: number, z: number) => {
		const p = project({ x, y, z });
		return `${+p.X.toFixed(1)} ${+p.Y.toFixed(1)}`;
	};

	let net = "";
	// Back of the net, from the crossbar down to the back bar
	for (let i = 1; i < 8; i++) {
		const t = i / 8;
		net += `M${at(-w, bar * (1 - t), 1 + NET_DEPTH * t)} L${at(w, bar * (1 - t), 1 + NET_DEPTH * t)} `;
	}
	for (let i = 1; i < 20; i++) {
		const x = -w + (2 * w * i) / 20;
		net += `M${at(x, bar, 1)} L${at(x, 0, back)} `;
	}
	// Side nets, from each post back to its corner
	for (const x of [-w, w]) {
		for (let i = 1; i < 5; i++) net += `M${at(x, (bar * i) / 5, 1)} L${at(x, 0, back)} `;
		for (let i = 1; i < 4; i++) {
			const t = i / 4;
			net += `M${at(x, 0, 1 + NET_DEPTH * t)} L${at(x, bar * (1 - t), 1 + NET_DEPTH * t)} `;
		}
	}
	// Along the ground
	for (let i = 1; i < 3; i++) net += `M${at(-w, 0, 1 + (NET_DEPTH * i) / 3)} L${at(w, 0, 1 + (NET_DEPTH * i) / 3)} `;

	const left = project({ x: -w, y: top, z: 1 });
	const right = project({ x: w, y: top, z: 1 });
	return {
		net: net.trim(),
		/** The back bar and the two stays that hold the net out. */
		frame: `M${at(-w, 0, back)} L${at(w, 0, back)} M${at(-w, bar, 1)} L${at(-w, 0, back)} M${at(w, bar, 1)} L${at(w, 0, back)}`,
		uprights: [left.X, right.X],
		top: left.Y,
		ground: left.ground,
		crossbar: project({ x: w, y: bar, z: 1 }).Y,
	};
}

/** The tower's outline, centred on TOWER_X. */
export function towerPath(cx = TOWER_X): string {
	const p = (dx: number, y: number) => `${cx + dx} ${y}`;
	return `M${p(-45, 430)} C${p(-22, 380)} ${p(-10, 330)} ${p(-7, 290)} L${p(-4, 200)} L${p(-1, 118)} L${p(1, 118)} L${p(4, 200)} L${p(7, 290)} C${p(10, 330)} ${p(22, 380)} ${p(45, 430)} Z`;
}
