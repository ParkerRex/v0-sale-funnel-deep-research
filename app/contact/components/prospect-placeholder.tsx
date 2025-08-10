"use client";

export default function ProspectPlaceholder() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-heading-32 tracking-[-0.02em]">
          Prospect demo
        </h1>
        <p className="mt-4 text-muted-foreground">
          This space is reserved for the Prospect demo. We’ll design a focused
          experience here next.
        </p>
        <div className="mt-8 rounded-xl border border-border bg-card/40 p-6">
          <p className="text-foreground">
            Placeholder content goes here. Use the toggle in the top bar to
            return to the Sales demo.
          </p>
        </div>
      </div>
    </main>
  );
}
