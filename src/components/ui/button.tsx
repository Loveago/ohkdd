import * as React from "react";
import { cn } from "@/lib/utils";

type Variant =
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link";
type Size = "default" | "sm" | "lg" | "icon";

const variants: Record<Variant, string> = {
  default:
    "bg-[#C84B2A] text-[#FDF3EF] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:text-[#141413] dark:hover:bg-[#EC7B5B] focus-visible:ring-[#C84B2A] dark:focus-visible:ring-[#E2603C]",
  destructive:
    "bg-[#B42318] text-white hover:bg-[#912018] dark:bg-[#D92D20] dark:hover:bg-[#B42318] focus-visible:ring-[#B42318] dark:focus-visible:ring-[#F06B5E]",
  outline:
    "border border-[#DFDBD2] bg-white text-[#141413] hover:bg-[#EDEAE2] hover:border-[#C7C1B5] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#22221E] dark:hover:border-[#424039] focus-visible:ring-[#C84B2A] dark:focus-visible:ring-[#E2603C]",
  secondary:
    "bg-[#EDEAE2] text-[#141413] hover:bg-[#DFDBD2] dark:bg-[#22221E] dark:text-[#F2EFE9] dark:hover:bg-[#2E2D28] focus-visible:ring-[#C84B2A] dark:focus-visible:ring-[#E2603C]",
  ghost:
    "text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9] focus-visible:ring-[#C84B2A] dark:focus-visible:ring-[#E2603C]",
  link: "text-[#C84B2A] underline-offset-4 hover:underline dark:text-[#E2603C]",
};

const sizes: Record<Size, string> = {
  default: "h-9 px-4 py-2 text-sm",
  sm: "h-8 px-3 text-xs",
  lg: "h-10 px-6 text-base",
  icon: "h-9 w-9",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", type, ...props }, ref) => (
    <button
      ref={ref}
      type={type ?? "button"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F4EF] dark:focus-visible:ring-offset-[#10100E] disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";
