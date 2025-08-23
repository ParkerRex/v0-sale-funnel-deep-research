"use client";

import type NextError from "next/error";
import { Button } from "@/components/ui/button";
import { mono, sans, serif } from "@/lib/fonts";
import { cn } from "@/lib/utils";

type GlobalErrorProperties = {
  readonly error: NextError & { digest?: string };
  readonly reset: () => void;
};

const GlobalError = ({ error, reset }: GlobalErrorProperties) => {
  return (
    <html lang="en">
      <body
        className={cn(
          sans.variable,
          serif.variable,
          mono.variable,
          "bg-background text-foreground antialiased",
        )}
      >
        <h1>Oops, something went wrong</h1>
        {error.digest && (
          <p className="text-muted-foreground text-sm">
            Error ID: {error.digest}
          </p>
        )}
        <Button onClick={() => reset()}>Try again</Button>
      </body>
    </html>
  );
};

export default GlobalError;
