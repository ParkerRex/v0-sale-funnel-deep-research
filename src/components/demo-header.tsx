"use client";

import { useCallback } from "react";
import { useDemoMode } from "@/components/demo-mode-context";
import { cn } from "@/lib/utils";

export default function DemoHeader() {
	const { isSalesDemo, toggleDemoMode } = useDemoMode();

	const setSales = useCallback(() => {
		if (!isSalesDemo) toggleDemoMode();
	}, [isSalesDemo, toggleDemoMode]);

	const setProspect = useCallback(() => {
		if (isSalesDemo) toggleDemoMode();
	}, [isSalesDemo, toggleDemoMode]);

	return (
		<header>
			<nav className="w-full border-b border-white/10 bg-black/90">
				<div className="flex h-9 w-full items-center justify-center px-3">
					{/* Subtle segmented toggle */}
					<div
						role="tablist"
						aria-label="Demo mode"
						className={cn(
							"inline-flex items-center rounded-full border border-white/10 bg-neutral-900/60 p-0.5",
							"shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
						)}
					>
						{/* Prospect first (default) */}
						<button
							type="button"
							role="tab"
							aria-selected={!isSalesDemo}
							onClick={setProspect}
							className={cn(
								"h-7 px-3 text-[11px] font-medium rounded-full transition-colors outline-none",
								!isSalesDemo
									? "bg-neutral-100 text-neutral-900"
									: "text-neutral-300 hover:text-white",
							)}
						>
							Prospect
						</button>
						{/* Sales second */}
						<button
							type="button"
							role="tab"
							aria-selected={isSalesDemo}
							onClick={setSales}
							className={cn(
								"h-7 px-3 text-[11px] font-medium rounded-full transition-colors outline-none",
								isSalesDemo
									? "bg-neutral-100 text-neutral-900"
									: "text-neutral-300 hover:text-white",
							)}
						>
							Sales
						</button>
					</div>
				</div>
			</nav>
		</header>
	);
}
