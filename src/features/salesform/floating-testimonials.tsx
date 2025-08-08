"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type TestimonialItem = {
	id?: string;
	src: string;
	label: string;
	size?: { w: number; h: number }; // optional, will fall back to cycle of defaults
};

export type FloatingTestimonialsProps = {
	items: TestimonialItem[];
	height?: number; // screen height in px (inside the TV bezel)
	maxWidth?: number; // max container width in px
	dimOpacity?: number; // 0..1
	glowColor?: string; // CSS color for primary glow
	pinInitialTop?: boolean; // place the first one at the top initially
	baseSpeed?: number; // px/sec
	speedVariance?: number; // px/sec randomness added/subtracted
	className?: string; // extra classes applied to the OUTER bezel
};

export default function FloatingTestimonials({
	items,
	height = 620,
	maxWidth = 832, // ~max-w-2xl
	dimOpacity = 0.5,
	glowColor = "rgb(16,185,129)", // emerald-500
	pinInitialTop = true,
	baseSpeed = 80,
	speedVariance = 20,
	className,
}: FloatingTestimonialsProps) {
	const normalized = useMemo(() => {
		const fallbackSizes = [
			{ w: 320, h: 180 },
			{ w: 280, h: 160 },
			{ w: 300, h: 168 },
			{ w: 260, h: 146 },
		];
		return items.map((it, i) => ({
			id: it.id ?? String(i),
			label: it.label,
			src: it.src,
			size: it.size ?? fallbackSizes[i % fallbackSizes.length],
		}));
	}, [items]);

	const containerRef = useRef<HTMLDivElement | null>(null);
	const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
	const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
	const velocities = useRef<Record<string, { vx: number; vy: number }>>({});
	const positions = useRef<Record<string, { x: number; y: number }>>({});
	const hovered = useRef<Record<string, boolean>>({});

	const [primaryId, setPrimaryId] = useState<string | null>(
		normalized[0]?.id ?? null,
	);

	// Initialize positions and velocities
	useEffect(() => {
		const init = () => {
			const container = containerRef.current;
			if (!container) return;
			const { clientWidth: W, clientHeight: H } = container;

			normalized.forEach((item, idx) => {
				const padding = 12;
				const maxX = Math.max(padding, W - item.size.w - padding);
				const maxY = Math.max(padding, H - item.size.h - padding);

				const x =
					Math.min(
						maxX,
						Math.abs(Math.sin((idx + 1) * 0.77)) *
							(W - item.size.w - padding * 2) +
							padding,
					) || padding;
				const y =
					Math.min(
						maxY,
						Math.abs(Math.cos((idx + 1) * 1.23)) *
							(H - item.size.h - padding * 2) +
							padding,
					) || padding;
				positions.current[item.id] = { x, y };

				const angle = Math.random() * Math.PI * 2;
				const speed = baseSpeed + (Math.random() * 2 - 1) * speedVariance; // base +/- variance
				velocities.current[item.id] = {
					vx: Math.cos(angle) * speed,
					vy: Math.sin(angle) * speed,
				};
			});

			if (pinInitialTop && normalized[0]) {
				const first = normalized[0];
				setPrimaryId(first.id);
				const W2 = container.clientWidth;
				const padding2 = 12;
				const x2 = Math.max(
					padding2,
					Math.min(
						W2 - first.size.w - padding2,
						Math.round((W2 - first.size.w) / 2),
					),
				);
				positions.current[first.id] = { x: x2, y: padding2 };
			}
		};

		init();
		const onResize = () => init();
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, [normalized, baseSpeed, speedVariance, pinInitialTop]);

	// Fixed-timestep animation loop for smooth speeds
	useEffect(() => {
		let raf = 0;
		let last = performance.now();
		let acc = 0;
		const STEP = 1 / 60;
		const MAX_STEPS = 5;

		const tick = (t: number) => {
			acc += Math.min(0.25, (t - last) / 1000);
			last = t;

			const container = containerRef.current;
			if (container) {
				const W = container.clientWidth;
				const H = container.clientHeight;

				let steps = 0;
				while (acc >= STEP && steps < MAX_STEPS) {
					normalized.forEach((item) => {
						const pos = positions.current[item.id];
						const vel = velocities.current[item.id];
						if (!pos || !vel) return;

						if (!hovered.current[item.id]) {
							pos.x += vel.vx * STEP;
							pos.y += vel.vy * STEP;

							// Bounce edges
							if (pos.x <= 0) {
								pos.x = 0;
								vel.vx = Math.abs(vel.vx);
							} else if (pos.x + item.size.w >= W) {
								pos.x = W - item.size.w;
								vel.vx = -Math.abs(vel.vx);
							}
							if (pos.y <= 0) {
								pos.y = 0;
								vel.vy = Math.abs(vel.vy);
							} else if (pos.y + item.size.h >= H) {
								pos.y = H - item.size.h;
								vel.vy = -Math.abs(vel.vy);
							}
						}
					});
					acc -= STEP;
					steps++;
				}

				// Render
				normalized.forEach((item) => {
					const node = itemRefs.current[item.id];
					const pos = positions.current[item.id];
					if (node && pos) {
						node.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
					}
				});
			}

			raf = requestAnimationFrame(tick);
		};

		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [normalized]);

	const dimClass = useMemo(
		() => `opacity-[${dimOpacity}] hover:opacity-100`,
		[dimOpacity],
	);

	// Build RGBA versions for the glow shadow
	const glow15 = glowColor.replace("rgb", "rgba").replace(")", ",0.15)");
	const glow30 = glowColor.replace("rgb", "rgba").replace(")", ",0.30)");

	return (
		<div className={cn("mx-auto w-full", className)} style={{ maxWidth }}>
			{/* TV Bezel */}
			<div
				className={cn(
					"relative rounded-[24px] border border-neutral-800",
					"bg-[radial-gradient(120%_120%_at_50%_-20%,rgba(255,255,255,0.06),rgba(0,0,0,0)_60%),linear-gradient(to_bottom,rgb(24,24,27),rgb(10,10,10))]",
					"shadow-[0_30px_80px_rgba(0,0,0,0.6)] ring-1 ring-black/40 p-2 sm:p-3",
				)}
			>
				{/* Screen (the original container lives inside) */}
				<div
					className="relative overflow-hidden rounded-[20px] bg-neutral-900/60 ring-1 ring-white/10"
					style={{ height }}
					role="region"
					aria-label="Customer testimonials"
				>
					{/* Floating videos layer */}
					<div ref={containerRef} className="absolute inset-0">
						{normalized.map((item, i) => {
							const isPrimary = item.id === primaryId;
							return (
								<div
									key={item.id}
									ref={(el) => {
										itemRefs.current[item.id] = el;
									}}
									className={cn(
										"absolute select-none overflow-hidden rounded-2xl",
										"ring-1 ring-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.45)]",
										"transition-[box-shadow,opacity] duration-300 will-change-transform",
										isPrimary ? undefined : dimClass,
									)}
									style={{
										width: item.size.w,
										height: item.size.h,
										zIndex: isPrimary ? 1000 : 10 + i,
										boxShadow: isPrimary
											? `0 0 0 6px ${glow15}, 0 10px 60px ${glow30}`
											: undefined,
										outline: isPrimary ? `2px solid ${glowColor}` : undefined,
										outlineOffset: isPrimary ? 0 : undefined,
									}}
									onMouseEnter={() => {
										hovered.current[item.id] = true;
										if (!isPrimary) setPrimaryId(item.id);
										const v = videoRefs.current[item.id];
										v?.play().catch(() => {});
									}}
									onMouseLeave={() => {
										hovered.current[item.id] = false;
										const v = videoRefs.current[item.id];
										v?.play().catch(() => {});
									}}
									aria-label={item.label}
									role="group"
								>
									<video
										ref={(el) => {
											videoRefs.current[item.id] = el;
										}}
										className="h-full w-full object-cover"
										src={item.src}
										crossOrigin="anonymous"
										preload="metadata"
										autoPlay
										muted
										loop
										playsInline
										onLoadedMetadata={(e) => {
											const v = e.currentTarget;
											v.play().catch(() => {});
										}}
									/>
									<div className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-neutral-900/70 px-2 py-1 text-xs font-medium text-neutral-100 ring-1 ring-white/10 backdrop-blur">
										{item.label}
									</div>
								</div>
							);
						})}
					</div>

					{/* Inner glass/inset shadow for TV screen */}
					<div
						aria-hidden
						className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05),inset_0_40px_80px_rgba(0,0,0,0.6)]"
					/>
				</div>

				{/* Vercel logo on the bezel */}
				<div
					aria-hidden
					className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 h-3 w-4 bg-neutral-200 shadow-[0_1px_4px_rgba(0,0,0,0.35)] ring-1 ring-white/10"
					style={{ clipPath: "polygon(50% 0, 0 100%, 100% 100%)" }}
				/>
			</div>

			{/* Simple stand/base */}
			<div
				aria-hidden
				className="mx-auto mt-2 h-1.5 w-24 rounded-full bg-neutral-900/80 ring-1 ring-black/40"
			/>
		</div>
	);
}
