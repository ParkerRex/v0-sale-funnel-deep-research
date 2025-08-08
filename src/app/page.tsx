"use client";

import { useDemoMode } from "@/components/demo-mode-context";
import ProspectForm from "@/features/prospects/prospect-form";
import ProspectPlaceholder from "@/features/prospects/prospect-placeholder";

export default function Page() {
	const { isSalesDemo } = useDemoMode();
	return isSalesDemo ? <ProspectPlaceholder /> : <ProspectForm />;
}
