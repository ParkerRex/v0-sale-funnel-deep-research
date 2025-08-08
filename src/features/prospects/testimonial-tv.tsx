"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type TestimonialItem = {
	id?: string;
	src: string;
	label: string;
};

export type FloatingTestimonialsProps = {
	items: TestimonialItem[];
	height?: number; // Used to compute a sensible max width; layout is responsive
	maxWidth?: number; // Optional hard max width override
	glowColor?: string;
	className?: string;
	defaultPrimaryIndex?: number;
	orientation?: "portrait" | "landscape";
};

export default function FloatingTestimonials({
	items,
	height = 620,
	glowColor = "rgb(16,185,129)",
	className,
	defaultPrimaryIndex = 0,
	orientation = "landscape",
	maxWidth,
}: FloatingTestimonialsProps) {
	// Compute a target max width from the provided height and orientation, then allow it to scale down responsively.
	const targetMaxWidth = useMemo(() => {
		const computed =
			orientation === "portrait"
				? Math.round((height * 9) / 16)
				: Math.round((height * 16) / 9);
		return maxWidth ? Math.min(maxWidth, computed) : computed;
	}, [height, orientation, maxWidth]);

	const normalized = useMemo(
		() =>
			items.map((it, i) => ({
				id: it.id ?? String(i),
				src: it.src,
				label: it.label,
			})),
		[items],
	);

	const [primaryIndex, setPrimaryIndex] = useState(
		Math.min(
			Math.max(defaultPrimaryIndex, 0),
			Math.max(0, normalized.length - 1),
		),
	);
	const [muted, setMuted] = useState(true);
	const mainVideoRef = useRef<HTMLVideoElement | null>(null);

	// Ensure autoplay on mount/switch
	useEffect(() => {
		const v = mainVideoRef.current;
		if (!v) return;
		v.muted = true;
		v.play().catch(() => {});
	}, [primaryIndex]);

	// Prepare carousel items (exclude primary)
	const carouselItems = useMemo(() => {
		if (normalized.length <= 1) return [];
		return normalized.filter((_, i) => i !== primaryIndex);
	}, [normalized, primaryIndex]);

	// Simple infinite ticker
	const trackRef = useRef<HTMLDivElement | null>(null);
	const frameRef = useRef<number | null>(null);
	const offsetRef = useRef(0);

	useEffect(() => {
		const track = trackRef.current;
		if (!track) return;
		if (frameRef.current) cancelAnimationFrame(frameRef.current);
		offsetRef.current = 0;

		const speed = 0.25;
		const step = () => {
			const first = track.firstElementChild as HTMLDivElement | null;
			if (first) {
				const firstWidth = first.getBoundingClientRect().width;
				offsetRef.current += speed;
				if (offsetRef.current >= firstWidth) {
					offsetRef.current -= firstWidth;
					track.appendChild(first);
				}
				track.style.transform = `translateX(-${offsetRef.current}px)`;
			}
			frameRef.current = requestAnimationFrame(step);
		};

		frameRef.current = requestAnimationFrame(step);
		return () => {
			if (frameRef.current) cancelAnimationFrame(frameRef.current);
		};
	}, [primaryIndex, carouselItems.length]);

	const glow15 = glowColor.replace("rgb", "rgba").replace(")", ",0.15)");
	const glow30 = glowColor.replace("rgb", "rgba").replace(")", ",0.30)");

	// Choose aspect class by orientation
	const aspectClass =
		orientation === "portrait" ? "aspect-[9/16]" : "aspect-[16/9]";

	return (
		<div
			className={cn("mx-auto w-full", className)}
			style={{ maxWidth: targetMaxWidth }}
		>
			<div
				className={cn(
					"relative mx-auto w-full rounded-[24px] border border-neutral-800",
					"bg-[radial-gradient(120%_120%_at_50%_-20%,rgba(255,255,255,0.06),rgba(0,0,0,0)_60%),linear-gradient(to_bottom,rgb(24,24,27),rgb(10,10,10))]",
					"shadow-[0_30px_80px_rgba(0,0,0,0.6)] ring-1 ring-black/40 p-2 sm:p-3",
				)}
				style={{
					boxShadow: `0 0 0 6px ${glow15}, 0 20px 80px ${glow30}`,
				}}
			>
				{/* Screen area keeps aspect ratio and scales with width */}
				<div
					className={cn(
						"relative mx-auto w-full overflow-hidden rounded-[18px] bg-black ring-1 ring-white/10",
						aspectClass,
					)}
					role="region"
					aria-label="Customer testimonial TV"
				>
					{/* Primary video (top area) */}
					<div className="relative h-[70%] w-full">
						<video
							key={normalized[primaryIndex]?.id}
							ref={mainVideoRef}
							className="absolute inset-0 h-full w-full object-cover"
							src={normalized[primaryIndex]?.src}
							preload="metadata"
							autoPlay
							muted={muted}
							playsInline
							loop
							crossOrigin="anonymous"
							onLoadedMetadata={(e) => {
								const v = e.currentTarget;
								v.muted = true;
								v.play().catch(() => {});
							}}
						/>
						{/* Sound toggle */}
						<button
							type="button"
							aria-label={muted ? "Unmute video" : "Mute video"}
							onClick={() => {
								const next = !muted;
								setMuted(next);
								const v = mainVideoRef.current;
								if (v) {
									v.muted = next;
									if (!next) v.play().catch(() => {});
								}
							}}
							className={cn(
								"absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full",
								"bg-black/50 text-neutral-200 ring-1 ring-white/15 backdrop-blur transition-colors hover:bg-black/70",
							)}
						>
							{muted ? (
								<VolumeX className="h-4 w-4" />
							) : (
								<Volume2 className="h-4 w-4" />
							)}
						</button>

						{/* Label */}
						<div className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-neutral-900/70 px-2 py-1 text-xs font-medium text-neutral-100 ring-1 ring-white/10 backdrop-blur">
							{normalized[primaryIndex]?.label}
						</div>
					</div>

					{/* Carousel (bottom area) */}
					<div className="relative h-[30%] w-full border-t border-white/10">
						<div className="absolute inset-0 overflow-hidden">
							<div
								ref={trackRef}
								className="flex h-full items-center gap-3 px-3 will-change-transform"
								style={{ transform: "translateX(0px)" }}
							>
								{[...carouselItems, ...carouselItems].map((it, i) => (
									<button
										key={`${it.id}-${i}`}
										type="button"
										className="relative h-[80%] shrink-0 overflow-hidden rounded-md ring-1 ring-white/10 hover:ring-white/20"
										style={{ width: "28%" }}
										onClick={() =>
											setPrimaryIndex(
												normalized.findIndex((n) => n.id === it.id),
											)
										}
										aria-label={`Play ${it.label}`}
										title={it.label}
									>
										<div className="h-full w-full overflow-hidden rounded">
											<video
												className="h-full w-full object-cover opacity-80 transition-opacity hover:opacity-100"
												src={it.src}
												preload="metadata"
												autoPlay
												muted
												loop
												playsInline
												crossOrigin="anonymous"
												onLoadedMetadata={(e) => {
													const v = e.currentTarget;
													v.play().catch(() => {});
												}}
											/>
										</div>
										<div className="pointer-events-none absolute bottom-1 left-1 right-1 truncate rounded bg-black/50 px-1 py-0.5 text-[10px] text-neutral-200 ring-1 ring-white/10">
											{it.label}
										</div>
									</button>
								))}
							</div>
							{/* Gradient edges */}
							<div
								aria-hidden
								className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black to-transparent"
							/>
							<div
								aria-hidden
								className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-black to-transparent"
							/>
						</div>
					</div>
				</div>

				{/* Small stand / feet */}
				<div
					aria-hidden
					className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 h-2.5 w-3.5 bg-neutral-200 ring-1 ring-white/10"
					style={{ clipPath: "polygon(50% 0, 0 100%, 100% 100%)" }}
				/>
			</div>

			<div
				aria-hidden
				className="mx-auto mt-2 h-1.5 w-24 rounded-full bg-neutral-900/80 ring-1 ring-black/40"
			/>
		</div>
	);
}
