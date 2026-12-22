import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors focus-visible:ring-2 disabled:opacity-60",
  {
    variants: {
      variant: {
        default: "bg-stone-900 text-white hover:bg-stone-700 px-6 h-12",
        outline: "border border-stone-400 px-5 h-12",
        icon: "size-11 hover:bg-black/5",
      },
    },
  },
);
export function Button({
  className,
  variant = "default",
  asChild,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={twMerge(buttonVariants({ variant }), className)}
      {...props}
    />
  );
}
