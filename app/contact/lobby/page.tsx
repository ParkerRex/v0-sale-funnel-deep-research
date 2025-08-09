"use client";

import { useSearchParams } from "next/navigation";
import ProspectLobby from "./components/prospect-lobby";

export default function Page() {
  const searchParams = useSearchParams();

  // Get user data from URL params
  const userName = searchParams.get("name") || "";
  const userEmail = searchParams.get("email") || "";
  const company = searchParams.get("company") || "";

  return (
    <main className="relative min-h-screen w-full bg-neutral-950 text-neutral-100">
      <ProspectLobby
        userName={userName}
        userEmail={userEmail}
        company={company}
      />
    </main>
  );
}
