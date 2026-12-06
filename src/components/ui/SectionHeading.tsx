import type { ReactNode } from "react";

type Props = {
  title: ReactNode;
  intro?: ReactNode;
  id?: string;
  /** "split": heading left, intro right (wide sections). "stack": intro under the heading (narrow columns). */
  layout?: "split" | "stack";
};

export function SectionHeading({ title, intro, id, layout = "split" }: Props) {
  if (layout === "stack" || !intro) {
    return (
      <div className="max-w-2xl">
        <h2 id={id} className="display text-[2.75rem] text-fg sm:text-[4rem]">{title}</h2>
        {intro && <p className="mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-fg-muted">{intro}</p>}
      </div>
    );
  }
  return (
    <div className="grid gap-5 lg:grid-cols-12 lg:items-end">
      <h2 id={id} className="display text-[2.75rem] text-fg sm:text-[4rem] lg:col-span-7">{title}</h2>
      <p className="max-w-xl text-[1.0625rem] leading-relaxed text-fg-muted lg:col-span-4 lg:col-start-9">{intro}</p>
    </div>
  );
}
