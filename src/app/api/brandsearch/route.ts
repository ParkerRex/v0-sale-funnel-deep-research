import type { NextRequest } from "next/server";
import { getCompanyBrand } from "@/app/actions/get-company-brand";

export async function GET(req: NextRequest) {
	const { searchParams } = new URL(req.url);
	const q = searchParams.get("q") || "";
	const results = await getCompanyBrand(q);
	return Response.json(results, {
		headers: {
			"Cache-Control": "public, max-age=300",
		},
	});
}
