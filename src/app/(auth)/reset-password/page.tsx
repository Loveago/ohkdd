"use client";

import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { resetPasswordSchema } from "@/lib/validation";
import { AuthShell, AuthFooterLink } from "@/components/auth/auth-shell";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";
import { Lock, ArrowRight } from "lucide-react";

function ResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: "" },
  });

  const onSubmit = async (data: z.infer<typeof resetPasswordSchema>) => {
    setServerError(null);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password: data.password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setServerError(json.error ?? "Reset failed");
      return;
    }
    toast("Password reset. Please sign in.", "success");
    router.push("/login");
  };

  if (!token) {
    return (
      <div className="rounded-md border border-[#C84B2A]/35 bg-[#FDF3EF] dark:bg-[#2C0E07]/40 px-3 py-2.5 text-xs text-[#8B2F18] dark:text-[#F4C0AE]">
        Invalid or missing reset token.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <div className="rounded-md border border-[#C84B2A]/35 bg-[#FDF3EF] dark:bg-[#2C0E07]/40 px-3 py-2.5 text-xs text-[#8B2F18] dark:text-[#F4C0AE]">
          {serverError}
        </div>
      )}
      <div className="space-y-1.5">
        <label
          htmlFor="password"
          className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A54] dark:text-[#9A968C]"
        >
          New password
        </label>
        <div className="relative">
          <Lock
            className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.75}
          />
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••••••"
            className="w-full h-10 rounded-md bg-[#F6F4EF] dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#2E2D28] pl-9 pr-3 text-sm text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 dark:placeholder:text-[#9A968C]/55 outline-none focus:border-brand-500 dark:focus:border-brand-400 focus:ring-1 focus:ring-brand-500/20 dark:focus:ring-brand-400/20 transition-colors"
            {...register("password")}
          />
        </div>
        {errors.password && (
          <p className="text-xs text-[#A93A1E] dark:text-[#EC987C]">{errors.password.message}</p>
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
            <span>Reset password</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </>
        )}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      eyebrow="RECOVERY // RESET"
      title="Reset your password"
      subtitle="Enter a new password for your okdata account."
    >
      <Suspense fallback={<Spinner className="mx-auto" />}>
        <ResetForm />
      </Suspense>
      <AuthFooterLink href="/login" prompt="Remember your password?" cta="Sign in" />
    </AuthShell>
  );
}
