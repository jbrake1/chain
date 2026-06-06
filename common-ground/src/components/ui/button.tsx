import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Brand-themed button. All sizes meet the 44px minimum tap height (CLAUDE.md
 * hard rule). Colors come only from the shadcn semantic tokens, which are
 * mapped to the brand palette in index.css.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-base font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground hover:bg-terracotta-deep active:bg-terracotta-deep",
        secondary:
          "bg-secondary text-secondary-foreground hover:brightness-95",
        outline:
          "border border-border bg-card text-foreground hover:border-olive hover:bg-cream",
        ghost: "text-bark-olive hover:bg-muted/40 hover:text-terracotta",
        destructive:
          "bg-destructive text-destructive-foreground hover:brightness-95",
        link: "text-terracotta underline-offset-4 hover:underline px-0",
      },
      size: {
        default: "min-h-[44px] px-5 py-2.5",
        sm: "min-h-[44px] px-4 py-2 text-sm",
        lg: "min-h-[48px] px-7 py-3 text-base",
        icon: "min-h-[44px] min-w-[44px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        data-slot="button"
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
