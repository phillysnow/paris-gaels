"use client";

import { useState, useCallback, useEffect } from "react";
import { PrismicNextImage } from "@prismicio/next";
import type { ImageField } from "@prismicio/client";

interface GalleryItem {
	image: ImageField;
	caption?: string | null;
}

interface GalleryGridProps {
	items: GalleryItem[];
}

function downloadImgixImage(url: string) {
	const u = new URL(url);
	u.searchParams.delete("w");
	u.searchParams.delete("h");
	u.searchParams.delete("fit");
	u.searchParams.delete("crop");
	u.searchParams.set("dl", "");
	const a = document.createElement("a");
	a.href = u.toString();
	a.download = "image.jpg";
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
}

export function GalleryGrid({ items }: GalleryGridProps) {
	const [showAll, setShowAll] = useState(false);
	const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
	const [shareStatus, setShareStatus] = useState<"idle" | "copied">("idle");

	const preview = items.slice(0, 5);
	const currentItem = lightboxIndex !== null ? items[lightboxIndex] : null;

	const openLightbox = useCallback((i: number) => setLightboxIndex(i), []);
	const closeLightbox = useCallback(() => setLightboxIndex(null), []);

	const navigate = useCallback(
		(dir: 1 | -1) =>
			setLightboxIndex((prev) =>
				prev === null ? null : (prev + dir + items.length) % items.length,
			),
		[items.length],
	);

	useEffect(() => {
		if (lightboxIndex === null) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") closeLightbox();
			if (e.key === "ArrowLeft") navigate(-1);
			if (e.key === "ArrowRight") navigate(1);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [lightboxIndex, closeLightbox, navigate]);

	useEffect(() => {
		const locked = showAll || lightboxIndex !== null;
		document.body.style.overflow = locked ? "hidden" : "";
		return () => {
			document.body.style.overflow = "";
		};
	}, [showAll, lightboxIndex]);

	const handleShare = async () => {
		if (!currentItem?.image?.url) return;
		const url = currentItem.image.url.split("?")[0];
		if (navigator.share) {
			try {
				await navigator.share({ url });
			} catch {
				// user cancelled
			}
		} else {
			await navigator.clipboard.writeText(url);
			setShareStatus("copied");
			setTimeout(() => setShareStatus("idle"), 2000);
		}
	};

	return (
		<>
			{/* ── Main gallery grid ─────────────────────────────────── */}
			<div className="relative overflow-hidden rounded-lg">
				<div
					className={[
						"grid gap-1",
						preview.length === 1
							? "grid-cols-1 h-96"
							: preview.length <= 4
								? "grid-cols-2 sm:grid-cols-4 h-64 sm:h-80"
								: "grid-cols-2 sm:grid-cols-4 sm:grid-rows-2 h-[360px] sm:h-[500px]",
					].join(" ")}
				>
					{/* Featured image */}
					{preview[0] && (
						<button
							onClick={() => openLightbox(0)}
							className={[
								"relative overflow-hidden group focus-visible:outline-hidden",
								preview.length >= 5 ? "col-span-2 row-span-2" : "",
							].join(" ")}
							aria-label="Open image"
						>
							<PrismicNextImage
								field={preview[0].image}
								fill
								className="object-cover transition-transform duration-500 group-hover:scale-105"
								sizes="(max-width: 640px) 100vw, 50vw"
							/>
						</button>
					)}

					{/* Thumbnails */}
					{preview.slice(1).map((item, i) => {
						const globalIndex = i + 1;
						const isLast = i === preview.length - 2;
						const hasMore = isLast && items.length > 5;
						return (
							<button
								key={globalIndex}
								onClick={() => openLightbox(globalIndex)}
								className="relative overflow-hidden group focus-visible:outline-hidden"
								aria-label="Open image"
							>
								<PrismicNextImage
									field={item.image}
									fill
									className="object-cover transition-transform duration-500 group-hover:scale-105"
									sizes="(max-width: 640px) 50vw, 25vw"
								/>
								{hasMore && (
									<div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-none">
										<span className="text-white font-semibold text-lg">
											+{items.length - 5} more
										</span>
									</div>
								)}
							</button>
						);
					})}
				</div>

				{/* View all button */}
				<button
					onClick={() => setShowAll(true)}
					className="absolute bottom-4 right-4 flex items-center gap-2 rounded-sm bg-white px-4 py-2 text-sm font-semibold text-pg-royal shadow-md hover:bg-pg-royal hover:text-white transition-colors"
				>
					<GridIcon />
					View all {items.length} photos
				</button>
			</div>

			{/* ── All photos overlay ────────────────────────────────── */}
			{showAll && (
				<div className="fixed inset-0 z-50 bg-black/95 overflow-y-auto">
					<div className="sticky top-0 z-10 flex items-center justify-between bg-black/80 backdrop-blur-xs px-6 py-4 border-b border-white/10">
						<span className="text-white font-semibold">
							{items.length} photos
						</span>
						<button
							onClick={() => setShowAll(false)}
							className="text-white/60 hover:text-white transition-colors p-1 rounded-sm"
							aria-label="Close gallery"
						>
							<CloseIcon />
						</button>
					</div>
					<div className="grid grid-cols-2 gap-1 p-1 sm:grid-cols-3 lg:grid-cols-4">
						{items.map((item, i) => (
							<button
								key={i}
								onClick={() => {
									setShowAll(false);
									openLightbox(i);
								}}
								className="relative aspect-square overflow-hidden group focus-visible:outline-hidden"
								aria-label="Open image"
							>
								<PrismicNextImage
									field={item.image}
									fill
									className="object-cover transition-transform duration-300 group-hover:scale-105"
									sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
								/>
							</button>
						))}
					</div>
				</div>
			)}

			{/* ── Lightbox ──────────────────────────────────────────── */}
			{currentItem && (
				<div className="fixed inset-0 z-60 flex flex-col bg-black">
					{/* Header bar */}
					<div className="flex items-center justify-between px-4 py-3 sm:px-6 border-b border-white/10">
						<span className="text-white/50 text-sm tabular-nums">
							{(lightboxIndex ?? 0) + 1} / {items.length}
						</span>
						<div className="flex items-center gap-2">
							<button
								onClick={handleShare}
								className="flex items-center gap-1.5 rounded-sm border border-white/20 px-3 py-1.5 text-sm text-white hover:bg-white/10 transition-colors"
							>
								<ShareIcon />
								<span>{shareStatus === "copied" ? "Copied!" : "Share"}</span>
							</button>
							<button
								onClick={() =>
									currentItem.image?.url &&
									downloadImgixImage(currentItem.image.url)
								}
								className="flex items-center gap-1.5 rounded-sm border border-white/20 px-3 py-1.5 text-sm text-white hover:bg-white/10 transition-colors"
							>
								<DownloadIcon />
								<span>Download</span>
							</button>
							<button
								onClick={closeLightbox}
								className="ml-1 text-white/50 hover:text-white transition-colors p-1.5 rounded-sm"
								aria-label="Close"
							>
								<CloseIcon />
							</button>
						</div>
					</div>

					{/* Image area */}
					<div className="relative flex flex-1 items-center justify-center overflow-hidden">
						<button
							onClick={() => navigate(-1)}
							className="absolute left-3 z-10 text-white/50 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
							aria-label="Previous image"
						>
							<ChevronLeftIcon />
						</button>

						<div className="relative w-full h-full">
							<PrismicNextImage
								field={currentItem.image}
								fill
								className="object-contain"
								sizes="100vw"
							/>
						</div>

						<button
							onClick={() => navigate(1)}
							className="absolute right-3 z-10 text-white/50 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
							aria-label="Next image"
						>
							<ChevronRightIcon />
						</button>
					</div>

					{/* Caption */}
					{currentItem.caption && (
						<div className="px-6 py-3 text-center text-white/50 text-sm border-t border-white/10">
							{currentItem.caption}
						</div>
					)}
				</div>
			)}
		</>
	);
}

function GridIcon() {
	return (
		<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
			<rect x="3" y="3" width="7" height="7" />
			<rect x="14" y="3" width="7" height="7" />
			<rect x="3" y="14" width="7" height="7" />
			<rect x="14" y="14" width="7" height="7" />
		</svg>
	);
}

function CloseIcon() {
	return (
		<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
			<line x1="18" y1="6" x2="6" y2="18" />
			<line x1="6" y1="6" x2="18" y2="18" />
		</svg>
	);
}

function ShareIcon() {
	return (
		<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
			<circle cx="18" cy="5" r="3" />
			<circle cx="6" cy="12" r="3" />
			<circle cx="18" cy="19" r="3" />
			<line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
			<line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
		</svg>
	);
}

function DownloadIcon() {
	return (
		<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
			<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
			<polyline points="7 10 12 15 17 10" />
			<line x1="12" y1="15" x2="12" y2="3" />
		</svg>
	);
}

function ChevronLeftIcon() {
	return (
		<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
			<polyline points="15 18 9 12 15 6" />
		</svg>
	);
}

function ChevronRightIcon() {
	return (
		<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
			<polyline points="9 18 15 12 9 6" />
		</svg>
	);
}
