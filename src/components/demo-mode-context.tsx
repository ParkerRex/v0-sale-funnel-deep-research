"use client";

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";

type DemoModeContextValue = {
	isSalesDemo: boolean;
	toggleDemoMode: () => void;
};

const DemoModeContext = createContext<DemoModeContextValue | undefined>(
	undefined,
);

export function DemoModeProvider({ children }: { children: React.ReactNode }) {
	// Default to prospect mode across the app per requirements
	const [isSalesDemo, setIsSalesDemo] = useState(false);

	useEffect(() => {
		try {
			const saved = localStorage.getItem("v0-demo-mode");
			if (saved === "sales") setIsSalesDemo(true);
			if (saved === "prospect") setIsSalesDemo(false);
		} catch {}
	}, []);

	useEffect(() => {
		try {
			localStorage.setItem("v0-demo-mode", isSalesDemo ? "sales" : "prospect");
		} catch {}
	}, [isSalesDemo]);

	const toggleDemoMode = useCallback(() => {
		setIsSalesDemo((prev) => !prev);
	}, []);

	const value = useMemo(
		() => ({ isSalesDemo, toggleDemoMode }),
		[isSalesDemo, toggleDemoMode],
	);

	return (
		<DemoModeContext.Provider value={value}>
			{children}
		</DemoModeContext.Provider>
	);
}

export function useDemoMode() {
	const ctx = useContext(DemoModeContext);
	if (!ctx)
		throw new Error("useDemoMode must be used within a DemoModeProvider");
	return ctx;
}
