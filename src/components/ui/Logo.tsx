import Link from "next/link";
import { site } from "@/lib/site";

/** The brand name as text. There is no logo mark. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/#top" className={`inline-flex items-center ${className}`} aria-label={`${site.name}, home`}>
      <span className="text-[1.125rem] font-semibold tracking-tight text-fg">{site.name}</span>
    </Link>
  );
}
