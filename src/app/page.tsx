"use client";

import { useDemoMode } from "@/components/demo-mode-context";
import ProspectPlaceholder from "@/features/prospects/prospect-placeholder";
import SalesDemo from "@/features/prospects/sales-demo";

export default function Page() {
	const { isSalesDemo } = useDemoMode();
	return isSalesDemo ? <ProspectPlaceholder /> : <SalesDemo />;
}
