"use client";

export default function ProspectPlaceholder() {
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
          Prospect demo
        </h1>
        <p className="mt-4 text-neutral-400">
          This space is reserved for the Prospect demo. We’ll design a focused
          experience here next.
        </p>
        <div className="mt-8 rounded-xl border border-neutral-800 bg-neutral-900/40 p-6">
          <p className="text-neutral-300">
            Placeholder content goes here. Use the toggle in the top bar to
            return to the Sales demo.
          </p>
        </div>
      </div>
    </main>
  );
}
