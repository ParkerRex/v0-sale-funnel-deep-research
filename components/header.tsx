import Image from "next/image";
import Link from "next/link";

export default function Header() {
  return (
    <header className="w-full border-b border-border bg-background">
      <nav className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center">
            <Image
              src="/vercel-wordmark.svg"
              alt="Vercel"
              width={76}
              height={18}
              className="h-[18px] w-auto dark:invert"
              priority
            />
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/sales"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Sales Demo
            </Link>
            <Link
              href="/contact"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Contact Demo
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
