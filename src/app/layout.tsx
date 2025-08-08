import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import DemoHeader from "@/components/demo-header";
import { DemoModeProvider } from "@/components/demo-mode-context";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});
const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "Vercel Sale Funnel",
	description: "Vercel Sale Funnel",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<body
				className={`${geistSans.variable} ${geistMono.variable} antialiased`}
			>
				<DemoModeProvider>
					<DemoHeader />
					{children}
				</DemoModeProvider>
				<Toaster />
			</body>
		</html>
	);
}
