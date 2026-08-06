import Link from "next/link";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { Button } from "@/components/ui";

export default function LandingPage() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#0f3d44_0%,#1f6f78_42%,#d9ebe4_42%,#f3f6f4_100%)]" />
        <div className="absolute inset-y-0 left-0 w-full bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.12),transparent_28%)]" />
      </div>

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-6 py-8 lg:px-10">
        <header className="flex items-center justify-between">
          <p className="font-display text-2xl text-white">{APP_NAME}</p>
          <div className="flex gap-2">
            <Link href="/login">
              <Button variant="secondary">Sign in</Button>
            </Link>
            <Link href="/signup">
              <Button>Get started</Button>
            </Link>
          </div>
        </header>

        <section className="grid gap-10 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div className="max-w-xl text-white">
            <h1 className="font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl">
              {APP_NAME}
            </h1>
            <p className="mt-5 max-w-md text-lg text-teal-50/90">{APP_TAGLINE}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup">
                <Button className="bg-white text-[var(--forest)] hover:bg-[var(--cream)]">
                  Start organising your home
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  variant="ghost"
                  className="text-white ring-1 ring-white/30 hover:bg-white/10 hover:text-white"
                >
                  I already have an account
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] bg-white/90 p-6 text-[var(--ink)] shadow-xl ring-1 ring-black/5 backdrop-blur">
            <p className="text-sm uppercase tracking-[0.18em] text-[var(--muted)]">
              What you keep in one place
            </p>
            <ul className="mt-5 space-y-4 text-sm leading-relaxed">
              <li>Appliance records with model, serial, and purchase details</li>
              <li>Warranty expiry tracking with timely reminders</li>
              <li>Repair history, invoices, and service contacts</li>
              <li>Maintenance schedules before things break</li>
            </ul>
          </div>
        </section>

        <footer className="text-sm text-white/70">
          Built for households who want fewer surprises and clearer records.
        </footer>
      </div>
    </main>
  );
}
