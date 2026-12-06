/**
 * The ball: an O'Neill's All-Ireland Gaelic football, drawn as a real sphere so
 * it can tumble in flight. Like a volleyball it has 18 panels: six faces (as on
 * a cube), each cut into three strips, with neighbouring faces' strips running
 * at right angles. Ball space: x right, y up, z towards the viewer, radius 1.
 */

export type V3 = readonly [number, number, number];
/** A rotation, as three rows. */
export type M3 = readonly [V3, V3, V3];

/** For each pair of opposite faces: the face's axis, and the axis its strips are cut across. */
const FACES = [
	{ face: 2, cut: 1 }, // front and back: horizontal strips, where the print sits
	{ face: 1, cut: 0 }, // top and bottom: strips run front to back
	{ face: 0, cut: 2 }, // sides: strips run top to bottom
] as const;

/** How far the ball is tipped back at rest, so the print faces the kicker like the real thing. */
export const TILT = 0.2;

const STEPS = 12;

function curve(at: (t: number) => V3): V3[] {
	return Array.from({ length: STEPS + 1 }, (_, i) => {
		const [x, y, z] = at(-1 + (2 * i) / STEPS);
		const len = Math.hypot(x, y, z);
		return [x / len, y / len, z / len] as const;
	});
}

function point(entries: [axis: number, value: number][]): V3 {
	const p = [0, 0, 0];
	for (const [axis, value] of entries) p[axis] = value;
	return p as unknown as V3;
}

/** Every seam on the ball, as points on the unit sphere. */
export const SEAMS: V3[][] = (() => {
	const seams: V3[][] = [];
	// Where two faces meet: the twelve edges of the cube, pushed out onto the sphere.
	for (let along = 0; along < 3; along++) {
		const [i, j] = [(along + 1) % 3, (along + 2) % 3];
		for (const a of [-1, 1])
			for (const b of [-1, 1])
				seams.push(
					curve((t) =>
						point([
							[along, t],
							[i, a],
							[j, b],
						]),
					),
				);
	}
	// Between the three strips of each face.
	for (const { face, cut } of FACES) {
		const along = 3 - face - cut;
		for (const side of [-1, 1])
			for (const strip of [-1 / 3, 1 / 3])
				seams.push(
					curve((t) =>
						point([
							[along, t],
							[face, side],
							[cut, strip],
						]),
					),
				);
	}
	return seams;
})();

function rotateX(a: number): M3 {
	const c = Math.cos(a);
	const s = Math.sin(a);
	return [
		[1, 0, 0],
		[0, c, -s],
		[0, s, c],
	];
}

function apply(m: M3, [x, y, z]: V3): V3 {
	return [m[0][0] * x + m[0][1] * y + m[0][2] * z, m[1][0] * x + m[1][1] * y + m[1][2] * z, m[2][0] * x + m[2][1] * y + m[2][2] * z];
}

/** The ball's orientation after `spin` radians of backspin (the top rolls back towards the kicker). */
export function orientation(spin: number): M3 {
	return rotateX(TILT + spin);
}

const n = (v: number) => +v.toFixed(2);
const screen = ([x, y]: V3, r: number) => `${n(x * r)} ${n(-y * r)}`;

/** Where a seam running from a (in front) to b (behind) crosses the ball's outline. */
function rim(a: V3, b: V3): V3 {
	const t = a[2] / (a[2] - b[2]);
	const x = a[0] + (b[0] - a[0]) * t;
	const y = a[1] + (b[1] - a[1]) * t;
	const len = Math.hypot(x, y) || 1;
	return [x / len, y / len, 0];
}

/** SVG path data for the seams on the visible half of the ball, centred on 0 0, radius r. */
export function seamPath(m: M3, r: number): string {
	let d = "";
	for (const seam of SEAMS) {
		let prev: V3 | null = null;
		let drawing = false;
		for (const p of seam) {
			const q = apply(m, p);
			if (q[2] >= 0) {
				if (!drawing) d += prev ? `M${screen(rim(q, prev), r)}L${screen(q, r)}` : `M${screen(q, r)}`;
				else d += `L${screen(q, r)}`;
				drawing = true;
			} else if (drawing && prev) {
				d += `L${screen(rim(prev, q), r)}`;
				drawing = false;
			}
			prev = q;
		}
	}
	return d;
}

/**
 * The print, line by line. `lat` is how far above the ball's equator the line
 * sits (radians); sizes are in hundredths of the radius.
 */
export const PRINT = [
	{ text: "O'NEILLS", lat: 0.5, size: 32, width: 116, weight: 900 },
	{ text: "ALL-IRELAND", lat: 0.15, size: 17, width: 140, weight: 700 },
] as const;

export type PrintLine = (typeof PRINT)[number] & { transform: string; opacity: number };

/**
 * Lays each line of the print flat on the sphere, on the front face and again
 * on the back, and works out where it lands on screen. Lines on the far side
 * come back with opacity 0.
 */
export function printLines(m: M3, r: number): PrintLine[] {
	const k = r / 100;
	return [0, Math.PI].flatMap((turn) => {
		const face = rotateX(turn);
		return PRINT.map((line) => {
			const centre = apply(m, apply(face, [0, Math.sin(line.lat), Math.cos(line.lat)]));
			const up = apply(m, apply(face, [0, Math.cos(line.lat), -Math.sin(line.lat)]));
			const right = apply(m, [1, 0, 0]);
			const opacity = Math.min(1, Math.max(0, (centre[2] - 0.1) / 0.25));
			const scale = [right[0] * k, -right[1] * k, -up[0] * k, up[1] * k].map((v) => +v.toFixed(4));
			const transform = `matrix(${scale.join(" ")} ${n(centre[0] * r)} ${n(-centre[1] * r)})`;
			return { ...line, transform, opacity: n(opacity) };
		});
	});
}
