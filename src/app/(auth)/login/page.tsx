"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginSchema, type LoginInput } from "@/lib/validation";
import { AuthShell, AuthFooterLink } from "@/components/auth/auth-shell";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";
import {
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
} from "lucide-react";

const INPUT_CLASS =
  "w-full h-10 rounded-md bg-[#F6F4EF] dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#2E2D28] pl-9 pr-3 text-sm text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 dark:placeholder:text-[#9A968C]/55 outline-none focus:border-brand-500 dark:focus:border-brand-400 focus:ring-1 focus:ring-brand-500/20 dark:focus:ring-brand-400/20 transition-colors";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // OTP State
  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [otpTicket, setOtpTicket] = useState<string>("");
  const [otpEmail, setOtpEmail] = useState<string>("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState<string>("");
  const [verifyingOtp, setVerifyingOtp] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginInput) => {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error ?? "Login failed");
        return;
      }

      if (json.requireOtp) {
        setStep("otp");
        setOtpTicket(json.otpTicket);
        setOtpEmail(json.email);
        if (json.devOtp) setDevOtp(json.devOtp);
        toast("One-Time Passcode sent to your email", "info");
        return;
      }

      toast("Signed in successfully", "success");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setServerError("An unexpected connection error occurred. Please try again.");
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCode || otpCode.length !== 6) {
      toast("Please enter the 6-digit code", "error");
      return;
    }
    setVerifyingOtp(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otpTicket, code: otpCode }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error ?? "OTP verification failed", "error");
        return;
      }
      toast("Signed in successfully", "success");
      router.push("/dashboard");
      router.refresh();
    } finally {
      setVerifyingOtp(false);
    }
  };

  return (
    <AuthShell
      eyebrow={step === "credentials" ? "01 // SIGN IN" : "02 // VERIFY OTP"}
      title={step === "credentials" ? "Sign in to okdata." : "Enter security code"}
      subtitle={
        step === "credentials"
          ? "Access your okdata reseller console and dispatch wallet."
          : `Check ${otpEmail} for your 6-digit one-time passcode.`
      }
    >
      <div className="space-y-4">
        {serverError && (
          <div className="rounded-md border border-[#C84B2A]/35 bg-[#FDF3EF] dark:bg-[#2C0E07]/40 px-3 py-2.5 text-xs text-[#8B2F18] dark:text-[#F4C0AE]">
            {serverError}
          </div>
        )}

        {step === "credentials" ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email Input */}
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
                  {...register("email")}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={INPUT_CLASS}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-[#A93A1E] dark:text-[#EC987C]">{errors.email.message}</p>
              )}
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A54] dark:text-[#9A968C]"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="font-mono text-[11px] text-brand-500 hover:text-brand-600 dark:text-brand-400 dark:hover:text-brand-300 hover:underline underline-offset-4"
                >
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <Lock
                  className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] absolute left-3 top-1/2 -translate-y-1/2"
                  strokeWidth={1.75}
                />
                <input
                  id="password"
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••••"
                  className={`${INPUT_CLASS} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-[#A93A1E] dark:text-[#EC987C]">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 rounded-md bg-brand-500 hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-400 text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Spinner className="h-4 w-4 text-white" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="space-y-3 text-center">
              <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-brand-500 dark:text-brand-400">
                <KeyRound className="h-5 w-5" strokeWidth={1.75} />
              </div>
              {devOtp && (
                <div className="rounded-md border border-[#B8860B]/35 bg-[#B8860B]/10 px-3 py-2 text-xs font-mono text-[#7C5A08] dark:text-[#E6C25C]">
                  Development OTP: <strong>{devOtp}</strong>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="otp-code"
                className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A54] dark:text-[#9A968C] text-center"
              >
                6-Digit Verification Code
              </label>
              <input
                id="otp-code"
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full h-11 text-center text-lg font-mono tabular-nums tracking-[0.35em] rounded-md bg-[#F6F4EF] dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#2E2D28] text-[#141413] dark:text-[#F2EFE9] outline-none focus:border-brand-500 dark:focus:border-brand-400 focus:ring-1 focus:ring-brand-500/20 dark:focus:ring-brand-400/20"
              />
            </div>

            <button
              type="button"
              onClick={handleVerifyOtp}
              disabled={verifyingOtp || otpCode.length !== 6}
              className="w-full h-10 rounded-md bg-brand-500 hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-400 text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {verifyingOtp ? (
                <Spinner className="h-4 w-4 text-white" />
              ) : (
                <span>Verify &amp; Enter Console</span>
              )}
            </button>
          </div>
        )}
      </div>

      <AuthFooterLink
        href="/register"
        prompt="Don't have an account?"
        cta="Create an account"
      />
    </AuthShell>
  );
}
