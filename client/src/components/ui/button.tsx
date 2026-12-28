import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// From shadcn/ui, changed to match DESIGN.md: 8px corners, 48px tall on phones and 40px on desktop
const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent text-label-md whitespace-nowrap transition-colors duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        outline: "border-border bg-surface text-foreground hover:bg-muted aria-expanded:bg-muted",
        // The same look: DESIGN.md has one secondary style, and shadcn components use both names
        secondary: "border-border bg-surface text-foreground hover:bg-muted aria-expanded:bg-muted",
        ghost: "text-primary hover:bg-primary-container aria-expanded:bg-primary-container",
        destructive: "bg-error-container text-destructive hover:bg-error-container/70",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-12 px-4 lg:h-10",
        sm: "h-9 px-3 lg:h-8",
        icon: "size-12 lg:size-10",
        "icon-sm": "size-9 lg:size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

/** For a link that looks like a button, use `<Link className={buttonVariants()}>` instead. */
function Button({
  className,
  variant,
  size,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
