"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";

import type { Print, Viewer } from "./viewer";

export type JerseyLabels = {
	slot: string;
	upload: string;
	white: string;
	reset: string;
	hint: string;
	alt: string;
};

type Logo = HTMLCanvasElement;

/**
 * The 3D shirt and its controls. three.js loads after the page, once the shirt
 * is on or near the screen; until then (and without WebGL) the flat shot stands in.
 * Uploaded logos are drawn in the browser and never leave the device.
 * It sits in a page hero: `children` is the hero's heading block, with the shirt
 * beside it; `actions` (the hero's buttons) lead the row with the upload button.
 */
export function JerseyViewer({ labels, children, actions }: { labels: JerseyLabels; children: React.ReactNode; actions?: React.ReactNode }) {
	const stage = useRef<HTMLDivElement>(null);
	const fontProbe = useRef<HTMLSpanElement>(null);
	const viewer = useRef<Viewer | null>(null);
	const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");
	const [logo, setLogo] = useState<Logo | null>(null);
	const [white, setWhite] = useState(false);
	const [error, setError] = useState(false);

	const print = (): Print =>
		logo ? { kind: "logo", image: logo, white } : { kind: "placeholder", label: labels.slot, font: fontProbe.current ? getComputedStyle(fontProbe.current).fontFamily : "sans-serif" };
	const printRef = useRef(print);
	printRef.current = print;

	useEffect(() => {
		const el = stage.current;
		if (!el) return;
		let cancelled = false;
		const start = async () => {
			try {
				await document.fonts.ready;
				const { createViewer } = await import("./viewer");
				if (cancelled) return;
				const v = await createViewer(el, printRef.current(), () => !cancelled && setState("ready"));
				if (cancelled) v.dispose();
				else viewer.current = v;
			} catch {
				if (!cancelled) setState("failed");
			}
		};
		const near = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				near.disconnect();
				start();
			},
			{ rootMargin: "400px 0px" },
		);
		near.observe(el);
		return () => {
			cancelled = true;
			near.disconnect();
			viewer.current?.dispose();
			viewer.current = null;
		};
	}, []);

	useEffect(() => {
		viewer.current?.setPrint(printRef.current());
	}, [logo, white, state]);

	const onFile = async (file: File | undefined) => {
		if (!file) return;
		setError(false);
		try {
			const { readLogo } = await import("./viewer");
			setLogo(await readLogo(file));
		} catch {
			setError(true);
		}
	};

	return (
		// Phones: heading, then the shirt, then the controls under it, so a logo lands in view.
		// Wider: heading and controls on the left, the shirt beside them.
		<div className="grid gap-x-14 gap-y-8 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:grid-rows-[1fr_auto_auto_1fr]">
			<div className="flex flex-col gap-8 md:col-start-1 md:row-start-2">{children}</div>

			<div className="relative mx-auto aspect-[5/6] w-full max-w-[34rem] md:col-start-2 md:row-span-4 md:row-start-1">
				{/* Spotlight and floor shadow. */}
				<div aria-hidden className="absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,rgba(31,79,168,0.55),transparent)]" />
				<div aria-hidden className="absolute inset-x-[22%] bottom-[1%] h-[6%] rounded-[50%] bg-black/55 blur-xl" />
				{/* eslint-disable-next-line @next/next/no-img-element -- a fixed, pre-sized texture, not a content image */}
				<img
					src="/jersey/front.webp"
					alt={state === "ready" ? "" : labels.alt}
					width={800}
					height={800}
					fetchPriority="high"
					className={clsx("absolute inset-0 m-auto h-[88%] w-auto object-contain transition-opacity duration-500", state === "ready" && "opacity-0")}
				/>
				<div ref={stage} role="img" aria-label={labels.alt} className={clsx("absolute inset-0 cursor-grab active:cursor-grabbing", state === "failed" && "hidden")} />
				{/* Lets the canvas use the poster typeface for the slot label. */}
				<span ref={fontProbe} aria-hidden className="type-display invisible absolute">
					&nbsp;
				</span>
			</div>

			<div className="flex flex-col gap-4 md:col-start-1 md:row-start-3">
				<div className="flex flex-wrap items-center gap-3">
					{actions}
					{/* Without WebGL there is nothing to try a logo on, but the hero's buttons stay. */}
					{state !== "failed" && (
						<label
							className={clsx(
								"inline-flex min-h-12 cursor-pointer items-center rounded-full border-[1.5px] border-white/40 px-6 font-bold transition-colors focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-white hover:border-white",
								state !== "ready" && "pointer-events-none opacity-60",
							)}
						>
							<input
								type="file"
								accept="image/png,image/svg+xml,image/jpeg,image/webp"
								className="sr-only"
								disabled={state !== "ready"}
								onChange={(e) => {
									onFile(e.target.files?.[0]);
									e.target.value = "";
								}}
							/>
							{labels.upload}
						</label>
					)}
					{logo && (
						<>
							<label className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full border-[1.5px] border-white/40 px-5 font-semibold hover:border-white">
								<input type="checkbox" className="h-4 w-4 accent-pg-gold" checked={white} onChange={(e) => setWhite(e.target.checked)} />
								{labels.white}
							</label>
							<button
								type="button"
								className="inline-flex min-h-12 items-center rounded-full px-4 font-semibold text-pg-mist underline-offset-4 hover:text-white hover:underline"
								onClick={() => {
									setLogo(null);
									setWhite(false);
								}}
							>
								{labels.reset}
							</button>
						</>
					)}
				</div>
				{error && (
					<p role="alert" className="text-sm text-pg-red-soft">
						PNG · SVG · JPG
					</p>
				)}
				{labels.hint && state !== "failed" && <p className="text-sm text-pg-mist-2">{labels.hint}</p>}
			</div>
		</div>
	);
}
