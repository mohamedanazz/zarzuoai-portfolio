import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

const styles: Record<Variant, string> = {
  primary:
    "bg-cyan text-ink hover:bg-cyan-soft",
  secondary:
    "text-fg border border-line-strong hover:border-fg-muted",
  ghost: "text-fg-muted hover:text-fg",
};

const sizes: Record<Size, string> = {
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2.5",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `inline-flex items-center justify-center rounded-full font-medium transition-colors duration-200 disabled:opacity-60 disabled:pointer-events-none ${styles[variant]} ${sizes[size]} ${extra}`;
}

type LinkButtonProps = {
  href: string;
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
  external?: boolean;
} & Omit<ComponentProps<"a">, "href" | "className" | "children">;

/** Link styled as a button. External links open in a new tab with safe rel attributes. */
export function LinkButton({ href, variant = "primary", size = "md", children, className = "", external, ...rest }: LinkButtonProps) {
  const isExternal = external ?? /^(https?:|mailto:|tel:)/.test(href);
  const cls = buttonClass(variant, size, className);
  if (isExternal) {
    const newTab = href.startsWith("http");
    return (
      <a href={href} className={cls} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {children}
        {newTab && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}
