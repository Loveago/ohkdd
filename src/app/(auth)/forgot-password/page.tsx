"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema } from "@/lib/validation";
import { AuthShell, AuthFooterLink } from "@/components/auth/auth-shell";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";
import { Mail, ArrowRight } from "lucide-react";

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [sent, setSent] = useState(false);
  const [resetPath, setResetPath] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: { email: string }) => {
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    setSent(true);
    if (json.resetPath) setResetPath(json.resetPath);
    toast("If that email exists, a reset link has been sent.", "success");
  };

  return (
    <AuthShell
      eyebrow="RECOVERY // LINK"
      title="Forgot password"
      subtitle="Enter your email address and we'll dispatch a password reset link."
    >
      {sent ? (
        <div className="space-y-3">
          <div className="rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-3 py-2.5 text-xs font-medium text-[#1F5C45] dark:text-[#52B788]">
            Check your inbox for the reset link.
          </div>
          {resetPath && (
            <a
              href={resetPath}
              className="block text-center font-mono text-xs font-semibold text-brand-500 hover:underline underline-offset-4 dark:text-brand-400"
            >
              Open reset link (dev)
            </a>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A54] dark:text-[#9A968C]"
            >
              Email address
            </label>
            <div className="relative">
              <Mail
                className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.75}
              />
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full h-10 rounded-md bg-[#F6F4EF] dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#2E2D28] pl-9 pr-3 text-sm text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 dark:placeholder:text-[#9A968C]/55 outline-none focus:border-brand-500 dark:focus:border-brand-400 focus:ring-1 focus:ring-brand-500/20 dark:focus:ring-brand-400/20 transition-colors"
                {...register("email")}
              />
            </div>
            {errors.email && (
              <p className="text-xs text-[#A93A1E] dark:text-[#EC987C]">{errors.email.message}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 rounded-md bg-brand-500 hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-400 text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <Spinner className="h-4 w-4 text-white" />
            ) : (
              <>
                <span>Send Reset Link</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </>
            )}
          </button>
        </form>
      )}
      <AuthFooterLink href="/login" prompt="Remember your password?" cta="Sign in" />
    </AuthShell>
  );
}
