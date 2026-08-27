"use client";

import Link from "next/link";
import { useSession } from "@/lib/store";

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden>
        <circle cx="14" cy="7" r="5.5" stroke="#e4e9f4" strokeWidth="1.3" opacity="0.9" />
        <path
          d="M9.5 12.5 L6 25"
          stroke="#e4e9f4"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          d="M18.5 12.5 L22 25"
          stroke="#e4e9f4"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path d="M9.6 14.2 L3.5 20.4" stroke="#7cc3e8" strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />
        <path d="M18.4 14.2 L24.5 20.4" stroke="#e2b877" strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />
      </svg>
      <span className="font-display text-sm font-semibold tracking-[0.22em] text-ink">
        FUTURE&nbsp;YOU
      </span>
    </span>
  );
}

export function Nav() {
  const session = useSession((s) => s.session);
  const status = useSession((s) => s.status);
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="pointer-events-auto rounded-md" aria-label="FUTURE YOU home">
          <Logo />
        </Link>
        <nav className="pointer-events-auto flex items-center gap-1.5">
          <SignInItem />
          {session || status === "ready" ? (
            <>
              <Link href="/lab" className="hidden rounded-full px-3 py-1.5 text-xs text-faint transition-colors hover:text-mist md:block">
                LAB
              </Link>
              <Link href="/compare" className="hidden rounded-full px-3 py-1.5 text-xs text-faint transition-colors hover:text-mist md:block">
                COMPARE
              </Link>
              <Link href="/plan" className="hidden rounded-full px-3 py-1.5 text-xs text-faint transition-colors hover:text-mist md:block">
                BRIDGE
              </Link>
              <Link
                href="/universe"
                className="rounded-full border border-line-strong px-4 py-1.5 text-xs text-ink-dim transition-colors hover:border-future/50 hover:text-white"
              >
                OPEN UNIVERSE
              </Link>
            </>
          ) : (
            <Link
              href="/create"
              className="rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-void transition-colors hover:bg-white"
            >
              CREATE MY FUTURE
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

function SignInItem() {
  return (
    <Link
      href="/api/auth/signin"
      className="hidden text-xs text-faint transition-colors hover:text-mist md:block"
      aria-label="Sign in"
    >
      SIGN IN
    </Link>
  );
}