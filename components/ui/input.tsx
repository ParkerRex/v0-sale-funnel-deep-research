import type * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // Base styles with proper theming
        "flex h-11 w-full rounded-[var(--radius-sm)] border bg-input px-3 py-2 text-sm",
        "placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
        "outline-none transition-colors duration-200",

        // Default state - theme-aware border
        "border-border",

        // Focus state - ring color with outline
        "focus:border-ring focus:ring-1 focus:ring-ring/20",

        // Error state - destructive color
        "aria-invalid:border-destructive aria-invalid:focus:border-destructive",

        // File input styles
        "file:border-0 file:bg-transparent file:font-medium file:text-sm",

        className,
      )}
      {...props}
    />
  );
}

export { Input };
