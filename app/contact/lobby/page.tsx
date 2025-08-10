"use client";

import ProspectLobby from "./components/prospect-lobby";

export default function Page() {
  // Move this to psql db , use vercel mktplace.
  // const userName = searchParams.get("name") || "";
  // const userEmail = searchParams.get("email") || "";
  // const company = searchParams.get("company") || "";

  return (
    <main className="relative min-h-screen w-full bg-background text-foreground">
      <ProspectLobby />
    </main>
  );
}
