import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[70svh] flex-col items-start justify-center pt-24">
      <h1 className="display text-[3rem] text-fg">This page doesn&apos;t exist.</h1>
      <p className="mt-4 text-fg-muted">The link may be out of date. The home page lists everything on this site.</p>
      <LinkButton href="/" className="mt-8">Back to home</LinkButton>
    </section>
  );
}
