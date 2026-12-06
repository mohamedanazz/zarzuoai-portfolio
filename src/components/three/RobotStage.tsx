"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { robotStore } from "@/lib/robot-store";
import { mascot } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const RobotScene = dynamic(() => import("./RobotScene"), { ssr: false, loading: () => null });

type Capability = "pending" | "webgl" | "fallback";

function detectWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function isLowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
    (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2) ||
    nav.connection?.saveData === true
  );
}

/**
 * Hero stage for the 3D mascot.
 * - Mounts the WebGL scene only after the page is idle (never blocks first paint).
 * - Pauses rendering when scrolled out of view.
 * - Falls back to the static brand render when WebGL is unavailable.
 * - Feeds scroll progress to the robot through a scrubbed GSAP ScrollTrigger.
 */
export function RobotStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [cap, setCap] = useState<Capability>("pending");
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [lowPower, setLowPower] = useState(false);
  const [modelUrl, setModelUrl] = useState<string | undefined>();
  const [modelChecked, setModelChecked] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);


    const webgl = detectWebGL();
    setCap(webgl ? "webgl" : "fallback");

    // Use the Meshy GLB if it has been added to /public/models.
    if (webgl) {
      fetch(mascot.modelUrl, { method: "HEAD" })
        .then((r) => {
          const type = r.headers.get("content-type") ?? "";
          if (r.ok && !type.includes("text/html")) setModelUrl(mascot.modelUrl);
        })
        .catch(() => {})
        .finally(() => setModelChecked(true));
    } else {
      setModelChecked(true);
    }
    setLowPower(isLowPower());

    // Defer the 3D bundle until the browser is idle after first paint.
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    let id: number;
    if (w.requestIdleCallback) id = w.requestIdleCallback(() => setMount(true), { timeout: 1200 });
    else id = window.setTimeout(() => setMount(true), 300);
    return () => {
      mq.removeEventListener("change", onChange);
      if (w.cancelIdleCallback) w.cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, []);

  // Pause the render loop when off-screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Scroll storytelling: as the hero leaves, the robot turns and looks down toward the content.
  useGSAP(
    () => {
      // Look the hero up on the document: useGSAP's scope would resolve "#top" inside this stage only.
      const hero = document.getElementById("top");
      if (!hero) return;
      const proxy = { p: 0 };
      gsap.to(proxy, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
        onUpdate: () => robotStore.setScroll(proxy.p),
      });
    },
    { scope: ref }
  );

  /* ───────── 360° spin: drag (mouse or touch) or arrow keys ───────── */
  const [spun, setSpun] = useState(false);
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const spin = robotStore.get().spin;
    spin.dragging = true;
    spin.moved = false;
    spin.velocity = 0;
    let lastX = e.clientX;
    let lastT = performance.now();
    const startX = e.clientX;
    const move = (ev: PointerEvent) => {
      const now = performance.now();
      const dx = ev.clientX - lastX;
      const delta = dx * 0.012; // ~520px of drag = one full turn
      spin.angle += delta;
      spin.velocity = (delta / Math.max(1, now - lastT)) * 1000;
      lastX = ev.clientX;
      lastT = now;
      if (!spin.moved && Math.abs(ev.clientX - startX) > 5) {
        spin.moved = true;
        setSpun(true);
      }
    };
    const up = () => {
      spin.dragging = false;
      if (performance.now() - lastT > 80) spin.velocity = 0; // held still before letting go
      spin.velocity = Math.max(-14, Math.min(14, spin.velocity));
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      // Let the click that follows this pointerup see `moved`, then clear it.
      setTimeout(() => (spin.moved = false), 0);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    robotStore.get().spin.velocity += e.key === "ArrowRight" ? 3 : -3;
    if (reducedMotion) robotStore.get().spin.angle += e.key === "ArrowRight" ? Math.PI / 8 : -Math.PI / 8;
    setSpun(true);
  };
  const interactive = cap === "webgl" && ready;

  return (
    <div ref={ref} className="relative h-full w-full">
      {/* Floor glow + halo, pure CSS so it shows instantly. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[44%] h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(47_216_255/0.14),transparent)]" />
        <div className="absolute bottom-[6%] left-1/2 h-16 w-[55%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(closest-side,rgb(59_107_255/0.28),transparent)] blur-md" />
      </div>

      {cap === "fallback" && (
        <div className="relative mx-auto flex h-full max-w-md items-center justify-center">
          <Image
            src="/brand/zarzuo-robot-reference.webp"
            alt="The ZarzuoAI robot mascot: a silver robot with a dark visor showing a glowing cyan smile"
            width={960}
            height={672}
            className="h-auto w-full rounded-[2rem] opacity-90 [mask-image:radial-gradient(closest-side,black_70%,transparent)]"
            priority={false}
          />
        </div>
      )}

      {cap === "webgl" && mount && modelChecked && (
        <div
          role="group"
          aria-label="3D robot. Drag, or use the left and right arrow keys, to spin it all the way around."
          tabIndex={interactive ? 0 : -1}
          onPointerDown={onPointerDown}
          onKeyDown={onKeyDown}
          className={`absolute inset-0 cursor-grab touch-pan-y rounded-3xl transition-opacity duration-1000 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`}
        >
          <RobotScene active={active} reducedMotion={reducedMotion} lowPower={lowPower} modelUrl={modelUrl} onReady={() => setReady(true)} />
        </div>
      )}

      {cap !== "fallback" && !ready && (
        <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
          <span className="relative block h-16 w-16">
            <span className="absolute inset-0 rounded-full border border-cyan/40 [animation:pulse-ring_1.6s_ease-out_infinite]" />
            <span className="absolute inset-[38%] rounded-full bg-cyan/60" />
          </span>
        </div>
      )}

      {interactive && (
        <p
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 text-center text-sm text-fg-subtle transition-opacity duration-500 ${spun ? "opacity-0" : "opacity-100"}`}
        >
          Drag to spin
        </p>
      )}

      <p className="sr-only">
        Interactive 3D model of the ZarzuoAI robot mascot. Drag it to spin it 360 degrees; it waves when clicked.
      </p>
    </div>
  );
}
