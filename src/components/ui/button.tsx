"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium tracking-[0.01em] transition-all duration-200 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-ink text-void hover:bg-white shadow-[0_1px_0_rgba(255,255,255,.12)_inset,0_12px_32px_-12px_rgba(124,195,232,.35)] hover:shadow-[0_1px_0_rgba(255,255,255,.16)_inset,0_16px_40px_-12px_rgba(124,195,232,.5)]",
        ghost:
          "border border-line-strong bg-transparent text-ink hover:border-future/40 hover:text-white",
        subtle: "text-mist hover:text-ink hover:bg-white/[0.04]",
        danger: "border border-line-strong text-risk hover:border-risk/50 hover:text-red-300",
        decision:
          "border border-decision/40 text-decision hover:border-decision hover:bg-decision/10",
        outline: "border border-line text-ink-dim hover:border-line-strong hover:text-ink",
        glass: "bg-white/[0.04] border border-line backdrop-blur-xl text-ink hover:bg-white/[0.08]",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-sm",
        xl: "h-14 px-8 text-[15px]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";

export { buttonVariants, cva };