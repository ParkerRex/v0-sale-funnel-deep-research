"use client";

import {
	ArrowLeft,
	ArrowRight,
	CheckCircle2,
	CircleHelp,
	CircleX,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import FloatingTestimonials, {
	type TestimonialItem,
} from "@/features/salesform/floating-testimonials";
import { cn } from "@/lib/utils";

type StepKey = "company" | "fullName" | "email";

type Step = {
	key: StepKey;
	title: string;
	description: string;
	placeholder: string;
	type: "text" | "email";
	validate: (v: string) => boolean;
};

const steps: Step[] = [
	{
		key: "company",
		title: "First things first.",
		description: "What company do you represent?",
		placeholder: "e.g., Under Armour",
		type: "text",
		validate: (v) => v.trim().length >= 2,
	},
	{
		key: "fullName",
		title: "What’s your name?",
		description: "We’ll personalize your workspace.",
		placeholder: "e.g., Alex Johnson",
		type: "text",
		validate: (v) =>
			v.trim().split(" ").filter(Boolean).length >= 2 && v.trim().length >= 4,
	},
	{
		key: "email",
		title: "What’s your email?",
		description: "We’ll send confirmations here.",
		placeholder: "you@example.com",
		type: "email",
		validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
	},
];

export default function Page() {
	const [index, setIndex] = useState(0);
	const [values, setValues] = useState<Record<StepKey, string>>({
		company: "",
		fullName: "",
		email: "",
	});

	const current = steps[index];
	const value = values[current.key];
	const isValid = current.validate(value);

	const onChange = useCallback(
		(v: string) => setValues((prev) => ({ ...prev, [current.key]: v })),
		[current.key],
	);

	const onNext = useCallback(() => {
		if (!isValid) return;
		if (index < steps.length - 1) {
			setIndex((i) => i + 1);
		} else {
			toast.success("Thanks! We’ve saved your details.");
		}
	}, [index, isValid]);

	const onBack = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

	const nextLabel = useMemo(
		() => (index === steps.length - 1 ? "Finish" : "Next"),
		[index],
	);

	const videos: TestimonialItem[] = useMemo(
		() => [
			{
				src: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
				label: "Sam, PM",
			},
			{
				src: "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
				label: "Chris, CTO",
			},
			{
				src: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
				label: "Jordan, Founder",
			},
			{
				src: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
				label: "Taylor, Designer",
			},
		],
		[],
	);

	return (
		<main className="min-h-screen w-full bg-neutral-950 text-neutral-100">
			<div className="mx-auto flex w-full max-w-6xl flex-col md:flex-row">
				{/* Left panel */}
				<section className="relative w-full p-6 sm:p-10 md:w-[46%]">
					{/* Progress dots + help icon */}
					<div className="mb-8 flex items-center justify-between">
						<div className="flex items-center gap-2">
							{steps.map((_, i) => (
								<span
									key={i}
									aria-hidden
									className={cn(
										"h-1.5 w-8 rounded-full transition-colors",
										i <= index ? "bg-neutral-200" : "bg-neutral-700",
									)}
								/>
							))}
						</div>
						<CircleHelp className="h-5 w-5 text-neutral-500" aria-hidden />
					</div>

					{/* Heading */}
					<div className="max-w-md space-y-2">
						<h1 className="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
							{current.title}
						</h1>
						<p className="text-sm text-neutral-400">{current.description}</p>
					</div>

					{/* Field */}
					<div className="relative mt-6 max-w-md">
						<Label htmlFor="onboarding-input" className="sr-only">
							{current.title}
						</Label>
						<Input
							id="onboarding-input"
							type={current.type}
							placeholder={current.placeholder}
							value={value}
							onChange={(e) => onChange(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter") onNext();
							}}
							aria-invalid={value.length > 0 && !isValid}
							className={cn(
								"h-11 bg-neutral-900/60 text-neutral-100 placeholder:text-neutral-500",
								"border-2 pr-10",
								isValid && value
									? "border-emerald-600/80 focus-visible:ring-emerald-600/40"
									: value
										? "border-red-600/70 focus-visible:ring-red-600/40"
										: "border-neutral-700 focus-visible:ring-neutral-600/40",
							)}
						/>
						<span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2">
							{value ? (
								isValid ? (
									<CheckCircle2
										className="h-5 w-5 text-emerald-500"
										aria-hidden
									/>
								) : (
									<CircleX className="h-5 w-5 text-red-500" aria-hidden />
								)
							) : null}
						</span>
					</div>

					{/* Nav */}
					<div className="mt-8 flex items-center gap-3">
						<Button
							type="button"
							variant="outline"
							onClick={onBack}
							disabled={index === 0}
							className="border-neutral-700 bg-neutral-900/50 text-neutral-200 hover:bg-neutral-800 hover:text-neutral-100"
						>
							<ArrowLeft className="mr-1.5 h-4 w-4" />
							Back
						</Button>
						<Button
							type="button"
							onClick={onNext}
							disabled={!isValid}
							className={cn(
								"bg-neutral-100 text-neutral-900 hover:bg-white",
								!isValid && "opacity-60",
							)}
						>
							{nextLabel}
							<ArrowRight className="ml-1.5 h-4 w-4" />
						</Button>
					</div>

					{/* Subtle corner flourish (decorative) */}
					<div
						aria-hidden
						className="pointer-events-none absolute bottom-6 right-6 hidden h-4 w-6 rounded-sm border-2 border-emerald-500/80 md:block"
					/>
				</section>

				{/* Divider */}
				<div className="hidden w-px bg-neutral-800 md:block" />

				{/* Right panel: reusable floating testimonials */}
				<aside className="relative w-full overflow-hidden p-6 sm:p-10 md:w-[54%]">
					<FloatingTestimonials
						items={videos}
						height={620}
						maxWidth={832}
						dimOpacity={0.5}
						glowColor="rgb(16,185,129)"
						pinInitialTop={true}
						baseSpeed={80}
						speedVariance={20}
					/>
				</aside>
			</div>
		</main>
	);
}
