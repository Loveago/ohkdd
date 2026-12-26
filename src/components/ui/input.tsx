import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      "flex h-9 w-full rounded-md border border-[#DFDBD2] bg-white px-3 py-1 text-sm text-[#141413] transition-colors placeholder:text-[#87837A] caret-[#C84B2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B2A] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:placeholder:text-[#6B6860] dark:caret-[#E2603C] dark:focus-visible:ring-[#E2603C]",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[70px] w-full rounded-md border border-[#DFDBD2] bg-white px-3 py-2 text-sm text-[#141413] transition-colors placeholder:text-[#87837A] caret-[#C84B2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B2A] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:placeholder:text-[#6B6860] dark:caret-[#E2603C] dark:focus-visible:ring-[#E2603C]",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "flex h-9 w-full appearance-none rounded-md border border-[#DFDBD2] bg-white px-3 py-1 text-sm text-[#141413] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B2A] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:focus-visible:ring-[#E2603C] [&>option]:bg-white [&>option]:text-[#141413] dark:[&>option]:bg-[#181815] dark:[&>option]:text-[#F2EFE9]",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "text-sm font-medium leading-none text-[#141413] dark:text-[#F2EFE9]",
      className
    )}
    {...props}
  />
));
Label.displayName = "Label";
