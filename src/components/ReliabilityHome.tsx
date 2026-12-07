import { ArrowDown, ArrowRight, Bot, ShieldCheck, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { governanceModules } from "@/lib/governance-modules";

export default function ReliabilityHome() {
  return (
    <>
      <section id="home" className="relative overflow-hidden border-b border-border bg-background pt-20">
        <div className="pointer-events-none absolute inset-0 tech-grid-bg opacity-40" aria-hidden="true" />
        <div className="container relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 md:px-8 md:py-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              <ShieldCheck size={15} /> Independent AI agent reliability infrastructure
            </p>
            <h1 className="text-4xl font-bold leading-tight text-foreground sm:text-5xl">
              Make Every AI Agent Reliable, Verifiable and Governable.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
              YAIDEV provides independent infrastructure for testing, monitoring, recovering, verifying and governing AI agents across different models, frameworks and platforms.
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
              <span className="font-semibold text-foreground">YAIDEV</span> — Yielding Advanced Intelligence Through Development, Evaluation and Verification.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href="#platform">Explore the Platform <ArrowDown size={16} /></a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/auth">Get Started</Link>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <a href="mailto:contact@yaidev.com?subject=YAIDEV%20Platform%20Enquiry">Contact us</a>
              </Button>
            </div>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Build. Govern. Trust. Scale.
            </p>
          </div>

          <div className="mx-auto w-full max-w-xl" aria-label="YAIDEV reliability control architecture">
            <div className="border border-border bg-card p-5 shadow-sm sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">YAIDEV control plane</p>
                  <p className="mt-1 text-sm text-muted-foreground">One reliability layer across agent systems</p>
                </div>
                <div className="flex size-11 shrink-0 items-center justify-center border border-primary/20 bg-primary/10 text-primary">
                  <Bot size={23} />
                </div>
              </div>
              <div className="grid gap-2.5 pt-4 sm:grid-cols-2">
                {governanceModules.map(({ key, shortTitle, icon: Icon }, index) => (
                  <div key={key} className="flex min-h-14 items-center gap-3 border border-border/80 bg-background px-3 py-2.5">
                    <span className="font-mono text-[11px] text-muted-foreground">0{index + 1}</span>
                    <Icon size={16} className="shrink-0 text-primary" />
                    <span className="text-sm font-medium text-foreground">{shortTitle}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 border-t border-border pt-3 text-xs leading-5 text-muted-foreground">
                Designed to work across models, frameworks and platforms. Runtime connections are added explicitly; no agent is assumed to be connected.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="platform" className="scroll-mt-20 bg-secondary/40 py-12 md:py-16">
        <div className="container mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">The YAIDEV platform</p>
              <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Five systems. One reliability layer.</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">Start with the control your team needs. Each workspace keeps its configuration and evidence tied to your account.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {governanceModules.map(({ key, route, title, description, icon: Icon }, index) => (
              <Link
                key={key}
                to={route}
                className="group flex min-h-48 flex-col border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center border border-primary/20 bg-primary/10 text-primary">
                    <Icon size={20} />
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">0{index + 1}</span>
                </div>
                <h3 className="text-base font-semibold leading-6 text-foreground">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-5 text-muted-foreground">{description}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                  Open workspace <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 border-b border-border bg-background py-12 md:py-16">
        <div className="container mx-auto max-w-7xl px-4 md:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">How YAIDEV works</p>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">A shared layer for agent reliability.</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Define controls, evaluate behavior, and review the evidence available to your account. External agents and runtimes are connected explicitly—not assumed.
            </p>
          </div>
          <div className="mt-7 grid gap-3 md:grid-cols-3">
            {[
              { number: "01", title: "Register and define", text: "Describe an agent, its intended capabilities, permissions, and operating limits." },
              { number: "02", title: "Configure controls", text: "Set evaluation scenarios, recovery guidance, and financial approval policies." },
              { number: "03", title: "Review evidence", text: "Inspect the YAIDEV execution records and events available for your account." },
            ].map((step) => (
              <article key={step.number} className="border border-border bg-card p-5">
                <span className="font-mono text-xs font-semibold text-primary">{step.number}</span>
                <h3 className="mt-3 text-base font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="paywithyai" className="scroll-mt-20 bg-secondary/40 py-12 md:py-16">
        <div className="container mx-auto max-w-7xl px-4 md:px-8">
          <div className="flex flex-col gap-6 border border-primary/20 bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex size-11 items-center justify-center border border-primary/20 bg-primary/10 text-primary"><WalletCards size={21} /></span>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Upcoming integration</p>
              </div>
              <h2 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">PAYWITHYAI — Payment Infrastructure for AI Agents.</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Intended to enable authorised AI agents to make controlled payments under YAIDEV’s financial governance rules, including defined budgets, expenditure limits, and payment approvals. Payment integration is not currently available.
              </p>
            </div>
            <a href="mailto:contact@yaidev.com?subject=YAIDEV%20Platform%20Enquiry" className="inline-flex shrink-0 items-center justify-center gap-2 border border-primary px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Contact us <ArrowRight size={16} />
            </a>
          </div>
          <p className="mt-5 text-center text-sm text-muted-foreground">
            Contact <a className="font-semibold text-primary underline-offset-4 hover:underline" href="mailto:contact@yaidev.com">contact@yaidev.com</a>
          </p>
        </div>
      </section>
    </>
  );
}