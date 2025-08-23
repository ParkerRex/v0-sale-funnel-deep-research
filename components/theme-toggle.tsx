"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import * as React from "react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 rounded-full border border-border bg-secondary/60 hover:bg-secondary"
      >
        <Sun className="h-3.5 w-3.5 text-muted-foreground" />
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="h-7 w-7 rounded-full border border-border bg-secondary/60 hover:bg-secondary dark:bg-secondary/60 dark:hover:bg-secondary"
      aria-label="Toggle theme"
    >
      <Sun className="dark:-rotate-90 h-3.5 w-3.5 rotate-0 scale-100 text-foreground transition-all dark:scale-0" />
      <Moon className="absolute h-3.5 w-3.5 rotate-90 scale-0 text-foreground transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
