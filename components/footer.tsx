"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { ThemeSwitcher } from "./ui/kibo-ui/theme-switcher";

export default function Footer() {
  const { theme, setTheme } = useTheme();

  return (
    <footer className="fixed right-0 bottom-0 left-0">
      <nav className="w-full border-border border-t bg-background">
        <div className="flex h-9 w-full items-center justify-between px-3">
          <Link
            href="/sales/thoughts"
            className="text-muted-foreground text-xs transition-colors hover:text-foreground"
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
