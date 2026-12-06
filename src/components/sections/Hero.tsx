import { HeroRobot } from "@/components/three/HeroRobot";
import { HeroCtas } from "./HeroCtas";

/**
 * The headline is set in the robot's LED dot-matrix and spans the page; the robot
 * stands beside it (desktop), so the page opens like the mascot's visor. The robot lives only here.
 */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="container-page relative flex min-h-[100svh] flex-col justify-center pb-14 pt-28 lg:pb-10">
        <h1 id="hero-title" className="display led relative z-10 text-[3.1rem] sm:text-[5.2rem] lg:text-[clamp(4.75rem,6.9vw,6.75rem)]">
          We automate
          <br />
          the busywork.
        </h1>

        <div className="mt-10 grid gap-8 lg:mt-12 lg:grid-cols-12">
          <div className="relative z-10 lg:col-span-6">
            <p className="max-w-[33rem] text-lg leading-relaxed text-fg-muted">
              ZarzuoAI is an AI engineering studio in Tamil Nadu. We build AI agents, website and WhatsApp
              assistants, n8n automations and the Python backends behind them, around how your business already works.
            </p>
            <div className="mt-9">
              <HeroCtas />
            </div>
          </div>

          {/* data-robot-anchor: the travelling robot (desktop) starts here, standing in front of the headline. */}
          <div
            data-robot-anchor
            className="relative z-20 h-[420px] sm:h-[500px] lg:col-span-5 lg:col-start-8 lg:-mt-[min(46svh,420px)] lg:h-[min(78svh,660px)]"
          >
            <HeroRobot />
          </div>
        </div>
      </div>
    </section>
  );
}
