"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { process } from "@/content/profile";
import { SectionHeading } from "@/components/ui/SectionHeading";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Process() {
  const ref = useRef<HTMLDivElement>(null);

  // A progress rail that fills as the steps scroll past; steps light up in sequence.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-rail]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-steps]", start: "top 70%", end: "bottom 60%", scrub: 0.5 },
          }
        );
        gsap.utils.toArray<HTMLElement>("[data-step]").forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0.35 },
            {
              opacity: 1,
              duration: 0.6,
              scrollTrigger: { trigger: el, start: "top 68%", toggleActions: "play none none reverse" },
            }
          );
        });
      });
      return () => mm.revert();
    },
    { scope: ref }
  );

  return (
    <section id="process" aria-labelledby="process-title" className="bg-graphite py-28 sm:py-36">
      <div ref={ref} className="container-page grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              id="process-title"
              layout="stack"
              title="How a project runs"
              intro="Every engagement is scoped on its own. A small automation can move through these stages in days, and not every project needs all six. What never changes: scope is agreed before anything is built."
            />
          </div>
        </div>

        <div data-steps className="relative lg:col-span-6 lg:col-start-7">
          <div className="absolute bottom-2 left-[15px] top-2 w-px bg-line" aria-hidden="true" />
          <div data-rail className="absolute bottom-2 left-[15px] top-2 w-px origin-top bg-cyan" aria-hidden="true" />
          <ol className="space-y-12">
            {process.map((p, i) => (
              <li key={p.step} data-step className="relative pl-14">
                <span className="absolute left-0 top-0 flex h-[31px] w-[31px] items-center justify-center rounded-full border border-line-strong bg-graphite text-sm font-medium text-fg">
                  {i + 1}
                </span>
                <h3 className="text-xl font-semibold text-fg">{p.step}</h3>
                <p className="mt-2 max-w-md leading-relaxed text-fg-muted">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
