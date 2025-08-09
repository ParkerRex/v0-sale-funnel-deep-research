"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { ThemeSwitcher } from "./ui/kibo-ui/theme-switcher";

export default function Footer() {
  const { theme, setTheme } = useTheme();

  return (
    <footer className="fixed bottom-0 left-0 right-0">
      <nav className="w-full border-t border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex h-9 w-full items-center justify-between px-3">
          <Link href="/" className="text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100">
            Exit Demo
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
