import Link from "next/link";
import { VAIWordmark } from "@/lib/logos";

export default function Header() {
  return (
    <header className="w-full border-border border-b bg-background">
      <nav className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center">
            <VAIWordmark className="h-[18px] w-auto text-foreground" />
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            <Link
              href="/sales"
              className="text-muted-foreground text-sm transition-colors hover:text-foreground"
            >
              Sales Demo
            </Link>
            <Link
              href="/contact"
              className="text-muted-foreground text-sm transition-colors hover:text-foreground"
            >
              Contact Demo
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
