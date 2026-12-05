"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Content } from "@prismicio/client";
import * as prismic from "@prismicio/client";
import { Link as PrismicNextLink } from "@/components/Link";

import { PrismicRichText } from "@/components/PrismicRichText";
import { formatScore, scoreStore, useScore } from "@/lib/score";

import {
	BALL_RADIUS,
	FORWARD_SPEED,
	GRAVITY,
	REST,
	TOWER_X,
	buildScenery,
	judgeAtPosts,
	project,
	swipeToVelocity,
	towerPath,
	type ShotResult,
	type Vec,
} from "./scene";

type Fields = Content.GameHeroSlice["primary"];

type Flight = { ball: Vec; v: Vec; judged: ShotResult | null; after: number; last: number; spin: number };

const FALLBACK = {
	prompt: "Swipe up from the ball to shoot.",
	point: "Point! Over the bar.",
	goal: "Goal! Back of the net — that's three.",
	wide: "Wide. Breathe, and go again.",
	short: "Dropped short. More power.",
	weak: "Swipe upwards — like you mean it.",
};

export function Game({ fields, children }: { fields: Fields; children?: React.ReactNode }) {
	const scenery = useMemo(buildScenery, []);
	const score = useScore();

	const [ball, setBall] = useState<Vec>(REST);
	const [spin, setSpin] = useState(0);
	const [message, setMessage] = useState(fields.message_prompt || FALLBACK.prompt);
	const [reward, setReward] = useState<number | null>(null);
	const [sparkle, setSparkle] = useState(false);
	const [aim, setAim] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);

	const flight = useRef<Flight | null>(null);
	const swipeStart = useRef<{ x: number; y: number } | null>(null);
	const raf = useRef(0);
	const sparkleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

	useEffect(
		() => () => {
			cancelAnimationFrame(raf.current);
			clearTimeout(sparkleTimer.current);
		},
		[],
	);

	const announce = useCallback(
		(result: ShotResult) => {
			if (result === "wide" || result === "short") {
				setMessage(fields[`message_${result}`] || FALLBACK[result]);
				return;
			}
			scoreStore.add(result);
			setMessage(fields[`message_${result}`] || FALLBACK[result]);
			const { goals, points } = scoreStore.get();
			if (fields.rewards.length > 0) setReward((goals + points - 1) % fields.rewards.length);
			setSparkle(true);
			clearTimeout(sparkleTimer.current);
			sparkleTimer.current = setTimeout(() => setSparkle(false), 2600);
		},
		[fields],
	);

	const shoot = useCallback(
		(velocity: Vec) => {
			if (flight.current) return;
			setReward(null);
			setMessage("…");
			flight.current = { ball: { ...REST }, v: { ...velocity }, judged: null, after: 0, last: performance.now(), spin: 0 };

			const tick = (now: number) => {
				const f = flight.current;
				if (!f) return;
				const dt = Math.min(0.033, (now - f.last) / 1000);
				f.last = now;
				const { ball: b, v } = f;
				b.x += v.x * dt;
				b.y += v.y * dt;
				b.z += v.z * dt;
				v.y -= GRAVITY * dt;

				const bounce = (keep: number) => {
					b.y = BALL_RADIUS;
					v.y = -v.y * keep;
					v.z *= 0.55;
					v.x *= 0.6;
				};

				if (!f.judged) {
					if (b.z >= 1) {
						f.judged = judgeAtPosts(b);
						// A goal stops in the net and drops.
						if (f.judged === "goal") {
							v.x = 0;
							v.y = 0;
							v.z = 0.04;
						}
						announce(f.judged);
					} else if (b.y <= BALL_RADIUS && v.y < 0) {
						bounce(0.35);
						if (v.y < 0.12) {
							f.judged = "short";
							announce("short");
						}
					}
				} else {
					f.after += dt;
					if (b.y <= BALL_RADIUS && v.y < 0) bounce(0.3);
				}

				f.spin += dt * 900;
				if (f.judged && f.after > 1.4) {
					flight.current = null;
					setBall(REST);
					return;
				}
				setBall({ ...b });
				setSpin(f.spin);
				raf.current = requestAnimationFrame(tick);
			};
			raf.current = requestAnimationFrame(tick);
		},
		[announce],
	);

	const toView = (e: React.PointerEvent<SVGSVGElement>) => {
		const r = e.currentTarget.getBoundingClientRect();
		const scale = Math.max(r.width / 1600, r.height / 900);
		return {
			x: (e.clientX - r.left - (r.width - 1600 * scale) / 2) / scale,
			y: (e.clientY - r.top - (r.height - 900 * scale) / 2) / scale,
		};
	};

	const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
		if (flight.current) return;
		swipeStart.current = toView(e);
		e.currentTarget.setPointerCapture(e.pointerId);
	};
	const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
		const start = swipeStart.current;
		if (!start) return;
		const now = toView(e);
		const p = project(ball);
		setAim({ x1: p.X, y1: p.Y, x2: p.X + now.x - start.x, y2: p.Y + now.y - start.y });
	};
	const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
		const start = swipeStart.current;
		if (!start) return;
		swipeStart.current = null;
		setAim(null);
		const end = toView(e);
		const dyUp = start.y - end.y;
		if (dyUp < 30) {
			setMessage(fields.message_weak || FALLBACK.weak);
			return;
		}
		shoot(swipeToVelocity(end.x - start.x, dyUp));
	};

	const assist = () => shoot({ x: (Math.random() - 0.5) * 0.25, y: 1.05 + Math.random() * 0.35, z: FORWARD_SPEED });

	const p = project(ball);
	const g = project({ ...ball, y: 0 });
	const r = 36 * p.s;
	const ballMarkup = (
		<>
			<ellipse cx={g.X} cy={g.ground} rx={r * 1.1} ry={r * 0.3} fill="#000" opacity={0.35} />
			<g transform={`translate(${p.X.toFixed(1)} ${p.Y.toFixed(1)}) rotate(${(spin % 360).toFixed(0)})`}>
				<circle r={r} fill="#F4F1EA" stroke="#C9C2B3" strokeWidth={1} />
				<ellipse rx={r * 0.92} ry={r * 0.32} fill="none" stroke="#C0392B" strokeWidth={r * 0.1} />
			</g>
		</>
	);
	const toast = reward === null ? null : fields.rewards[reward];

	return (
		<>
			{/* The pitch. On phones it is a fixed-height stage with the controls in a bar below; from md up it fills the hero. */}
			<div className="relative h-[44rem] md:absolute md:inset-0 md:h-auto">
				<svg
					viewBox="0 0 1600 900"
					preserveAspectRatio="xMidYMid slice"
					role="img"
					aria-label="A night pitch in Paris: Gaelic goalposts in front of the lit Eiffel Tower. Swipe up from the ball to shoot."
					className="absolute inset-0 h-full w-full touch-none cursor-crosshair"
					onPointerDown={onPointerDown}
					onPointerMove={onPointerMove}
					onPointerUp={onPointerUp}
					onPointerCancel={() => {
						swipeStart.current = null;
						setAim(null);
					}}
				>
					<defs>
						<linearGradient id="pg-sky" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#03050F" />
							<stop offset="1" stopColor="#16285E" />
						</linearGradient>
						<radialGradient id="pg-glow">
							<stop offset="0" stopColor="#F6C25B" stopOpacity={0.45} />
							<stop offset="1" stopColor="#F6C25B" stopOpacity={0} />
						</radialGradient>
						<pattern id="pg-net" patternUnits="userSpaceOnUse" width="14" height="14">
							<path d="M0 0 L14 0 M0 0 L0 14" stroke="#fff" strokeOpacity={0.28} strokeWidth={1.5} />
						</pattern>
					</defs>

					{/* Sky, stars and the tower */}
					<rect width="1600" height="440" fill="url(#pg-sky)" />
					{scenery.stars.map((s, i) => (
						<circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />
					))}
					<circle cx={TOWER_X} cy={300} r={sparkle ? 300 : 210} fill="url(#pg-glow)" style={{ transition: "r 600ms ease" }} />
					<path d={towerPath()} fill="#E8A93A" />
					<rect x={TOWER_X - 22} y={328} width={44} height={6} fill="#FFD58A" />
					<rect x={TOWER_X - 11} y={250} width={22} height={4} fill="#FFD58A" />
					<line x1={TOWER_X} y1={96} x2={TOWER_X} y2={118} stroke="#E8A93A" strokeWidth={2} />
					{sparkle &&
						scenery.sparkles.map((s, i) => (
							<circle key={i} className="twinkle" cx={s.x} cy={s.y} r={2.4} fill="#fff" style={{ animationDelay: s.delay }} />
						))}
					<path d={scenery.skyline} fill="#0A1230" />
					{scenery.windows.map((w, i) => (
						<rect key={i} x={w.x} y={w.y} width={6} height={9} fill="#F6C25B" opacity={w.o} />
					))}

					{/* Pitch */}
					<rect y="430" width="1600" height="470" fill="#0A3019" />
					{scenery.bands.map((b, i) => (
						<rect key={i} x="0" y={b.y} width="1600" height={b.h} fill={b.fill} />
					))}
					{/* Floodlight beams from just off-screen */}
					<polygon points="-80,120 -20,120 760,900 -80,900" fill="#fff" opacity={0.045} />
					<polygon points="1620,120 1680,120 1680,900 840,900" fill="#fff" opacity={0.045} />
					<line x1="0" y1="586.7" x2="1600" y2="586.7" stroke="#fff" strokeOpacity={0.55} strokeWidth={3} />
					<line x1="0" y1="653.6" x2="1600" y2="653.6" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />
					<line x1="-1120" y1="900" x2="526" y2="497" stroke="#fff" strokeOpacity={0.4} strokeWidth={3} />
					<line x1="2720" y1="900" x2="1074" y2="497" stroke="#fff" strokeOpacity={0.4} strokeWidth={3} />
					{fields.pitch_text && (
						<text
							x="800"
							y="0"
							transform="translate(0 772) scale(1 0.42)"
							textAnchor="middle"
							style={{ fontFamily: "var(--font-display)" }}
							fontWeight={900}
							fontSize={150}
							fill="#fff"
							fillOpacity={0.1}
						>
							{fields.pitch_text.toUpperCase()}
						</text>
					)}

					{ball.z > 1 && ballMarkup}

					{/* Goalposts: the legs splay like the tower's */}
					<polygon points="660,487 940,487 970,587 630,587" fill="url(#pg-net)" />
					<path d="M630 587 Q648 530 660 487 M970 587 Q952 530 940 487" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
					<path d="M664 570 Q800 500 936 570" fill="none" stroke="#E8A93A" strokeOpacity={0.7} strokeWidth={3} />
					<rect x="655" y="187" width="10" height="300" fill="#fff" />
					<rect x="935" y="187" width="10" height="300" fill="#fff" />
					<polygon points="665,190 700,200 665,212" fill="#E3262E" />
					<polygon points="945,190 980,200 945,212" fill="#E3262E" />
					<rect x="650" y="476" width="300" height="22" fill="#E3262E" />
					{fields.sponsor_board && (
						<text x="800" y="492" textAnchor="middle" style={{ fontFamily: "var(--font-sans)" }} fontWeight={700} fontSize={13} fill="#fff" letterSpacing={2}>
							{fields.sponsor_board.toUpperCase()}
						</text>
					)}

					{ball.z <= 1 && ballMarkup}
					{aim && (
						<line x1={aim.x1} y1={aim.y1} x2={aim.x2} y2={aim.y2} stroke="#fff" strokeWidth={4} strokeDasharray="10 8" strokeLinecap="round" />
					)}
				</svg>
				{children}
				{/* Reward card after a score */}
				{toast && (
					<div className="absolute inset-x-4 bottom-4 z-20 flex flex-col gap-2.5 rounded-2xl bg-white p-5 text-pg-navy shadow-[0_20px_50px_rgba(0,0,0,0.45)] md:inset-x-auto md:bottom-9 md:left-[max(2.5rem,calc((100vw-82.5rem)/2+2.5rem))] md:w-96 md:p-6">
						<button
							type="button"
							onClick={() => setReward(null)}
							aria-label="Close"
							className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-pg-navy/60 hover:text-pg-navy"
						>
							<svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden>
								<path d="M6 6l12 12M18 6L6 18" />
							</svg>
						</button>
						{toast.eyebrow && <span className="type-eyebrow text-[#C41E26]">{toast.eyebrow}</span>}
						{toast.heading && <p className="type-display pr-10 text-4xl">{toast.heading}</p>}
						<div className="text-[0.9375rem] leading-relaxed text-[#3B4366]">
							<PrismicRichText field={toast.description} />
						</div>
						{prismic.isFilled.link(toast.cta) && (
							<PrismicNextLink
								field={toast.cta}
								className="self-start rounded-full bg-pg-red px-5 py-3 font-bold text-white transition-colors hover:bg-pg-navy"
							/>
						)}
					</div>
				)}
			</div>

			<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-pg-rule bg-pg-night px-5 py-4 md:contents">
				{/* Scoreboard and commentary */}
				<div className="md:pointer-events-none md:absolute md:inset-x-0 md:top-28 md:z-10">
					<div className="flex flex-col items-start gap-2.5 md:mx-auto md:max-w-(--container-site) md:items-end md:px-10">
						<div className="flex items-center gap-4 rounded-lg border-2 border-[#2A2A33] bg-[#0B0B0F] px-3.5 py-2 md:gap-5 md:px-4 md:py-2.5">
							<span className="flex flex-col gap-0.5">
								<span className="text-[0.625rem] font-bold tracking-[0.12em] text-[#9A9AA6] uppercase md:text-[0.6875rem]">{fields.home_team || "Paris Gaels"}</span>
								<span className="type-display text-3xl text-pg-amber md:text-5xl">{formatScore(score)}</span>
							</span>
							<span aria-hidden className="h-10 w-px bg-[#2A2A33] md:h-12" />
							<span className="flex flex-col gap-0.5">
								<span className="text-[0.625rem] font-bold tracking-[0.12em] text-[#9A9AA6] uppercase md:text-[0.6875rem]">{fields.away_team || "Le monde"}</span>
								<span className="type-display text-3xl text-pg-amber md:text-5xl">0-00</span>
							</span>
						</div>
						<p aria-live="polite" className="text-sm font-semibold md:rounded-full md:bg-pg-night/75 md:px-3.5 md:py-2">
							{message}
						</p>
					</div>
				</div>

				{/* Keyboard- and mouse-friendly alternative to swiping */}
				<div className="flex items-center gap-3 md:absolute md:bottom-9 md:right-[max(2.5rem,calc((100vw-82.5rem)/2+2.5rem))] md:z-10">
					{fields.swipe_hint && <span className="hidden text-sm text-pg-mist md:inline">{fields.swipe_hint}</span>}
					<button
						type="button"
						onClick={assist}
						className="min-h-12 rounded-full bg-white px-6 font-bold text-pg-navy transition-colors hover:bg-pg-amber"
					>
						{fields.shot_label || "Take a shot"}
					</button>
				</div>
			</div>
		</>
	);
}
