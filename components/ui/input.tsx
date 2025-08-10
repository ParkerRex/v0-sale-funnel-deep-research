import type * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // Base styles
        "flex h-11 w-full rounded-lg border-2 bg-white px-3 py-2 text-sm",
        "placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-50",
        "transition-all duration-200 outline-none",
        
        // Default state - light gray border
        "border-gray-200",
        
        // Focus state - darker gray border with subtle shadow
        "focus:border-gray-400 focus:shadow-sm",
        
        // Error state - red border
        "aria-invalid:border-red-500 aria-invalid:focus:border-red-500",
        
        // File input styles
        "file:border-0 file:bg-transparent file:text-sm file:font-medium",
        
        className,
      )}
      {...props}
    />
  );
}

export { Input };
