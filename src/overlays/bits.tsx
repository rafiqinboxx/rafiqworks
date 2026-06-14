import Reveal from "../components/Reveal";
import type { ReactNode } from "react";

export function Hook({ children }: { children: ReactNode }) {
  return (
    <Reveal mode="mount">
      <p className="font-display text-summit font-medium leading-[1.08] text-balance text-ink">
        {children}
      </p>
    </Reveal>
  );
}

export function Body({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <Reveal mode="mount" delay={delay}>
      <p className="text-pretty text-lg leading-relaxed text-ink/80 sm:text-xl">{children}</p>
    </Reveal>
  );
}

export function Learned({ children }: { children: ReactNode }) {
  return (
    <Reveal mode="mount">
      <div className="rounded-2xl border border-sage/40 bg-sage/10 p-6 sm:p-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-teal">
          What I learned
        </p>
        <p className="text-pretty text-lg leading-relaxed text-ink/85">{children}</p>
      </div>
    </Reveal>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <Reveal mode="mount">
      <p className="border-l-2 border-brown/30 pl-5 text-base italic leading-relaxed text-ink/65">
        {children}
      </p>
    </Reveal>
  );
}

export function CtaLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Reveal mode="mount">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-center gap-2 rounded-full bg-teal px-7 py-3.5 text-base font-medium text-oatmeal shadow-lift transition-colors duration-300 hover:bg-ink"
      >
        {children}
        <span className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
      </a>
    </Reveal>
  );
}
