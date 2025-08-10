"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { ThemeSwitcher } from "./ui/kibo-ui/theme-switcher";

export default function Footer() {
  const { theme, setTheme } = useTheme();

  return (
    <footer className="fixed bottom-0 left-0 right-0">
      <nav className="w-full border-t border-border bg-background">
        <div className="flex h-9 w-full items-center justify-between px-3">
          <Link
            href="/sales/thoughts"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Sales Thoughts
          </Link>
          <ThemeSwitcher
            value={theme as "light" | "dark" | "system"}
            onChange={setTheme}
          />
        </div>
      </nav>
    </footer>
  );
}
