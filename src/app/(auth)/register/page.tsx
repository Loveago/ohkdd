"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { registerSchema, type RegisterInput } from "@/lib/validation";
import { AuthShell, AuthFooterLink } from "@/components/auth/auth-shell";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";
import {
  User,
  AtSign,
  Phone,
  Mail,
  Lock,
  Ticket,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  CreditCard,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";

interface SignupFeeInfo {
  enabled: boolean;
  amount: number;
  currency: string;
  description: string;
  paystackConfigured: boolean;
}

const INPUT_CLASS =
  "w-full h-10 rounded-md bg-[#F6F4EF] dark:bg-[#10100E] border border-[#DFDBD2] dark:border-[#2E2D28] pl-9 pr-3 text-sm text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54]/60 dark:placeholder:text-[#9A968C]/55 outline-none focus:border-brand-500 dark:focus:border-brand-400 focus:ring-1 focus:ring-brand-500/20 dark:focus:ring-brand-400/20 transition-colors";

const LABEL_CLASS =
  "block font-mono text-[11px] uppercase tracking-[0.08em] text-[#5C5A54] dark:text-[#9A968C]";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [signupCodeMode, setSignupCodeMode] = useState<"DISABLED" | "OPTIONAL" | "REQUIRED">("OPTIONAL");
  const [codeStatus, setCodeStatus] = useState<{ checked: boolean; valid: boolean; message?: string } | null>(null);
  const [validatingCode, setValidatingCode] = useState(false);
  const [signupFee, setSignupFee] = useState<SignupFeeInfo | null>(null);
  const [registrationClosed, setRegistrationClosed] = useState(false);
  const [redirectingPayment, setRedirectingPayment] = useState<{ url: string; amount: number } | null>(null);

  // Check for affiliate referral link parameters
  const rawRef =
    searchParams.get("ref") ||
    searchParams.get("code") ||
    searchParams.get("aff") ||
    searchParams.get("affiliate") ||
    searchParams.get("invite") ||
    "";
  const refParam = rawRef.trim();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      username: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
      signupCode: refParam,
      ref: refParam,
    },
  });

  // Autofill signupCode and ref when an affiliate / invite code is in URL
  useEffect(() => {
    if (refParam) {
      setValue("ref", refParam);
      setValue("signupCode", refParam);
    }
  }, [refParam, setValue]);

  const enteredCode = watch("signupCode");
  const enteredPassword = watch("password") || "";
  const enteredConfirm = watch("confirmPassword") || "";
  const hasMinLen = enteredPassword.length >= 8;
  const hasNumber = /\d/.test(enteredPassword);
  const passwordsMatch = enteredConfirm.length > 0 && enteredPassword === enteredConfirm;

  // Load registration settings
  useEffect(() => {
    fetch("/api/auth/registration-settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.signupCodeMode) setSignupCodeMode(data.signupCodeMode);
        if (data.allowRegistration === false) setRegistrationClosed(true);
        if (data.signupFee) setSignupFee(data.signupFee);
      })
      .catch(() => {
        fetch("/api/auth/signup-code-mode")
          .then((r) => r.json())
          .then((data) => {
            if (data.mode) setSignupCodeMode(data.mode);
          })
          .catch(() => {});
      });
  }, []);

  // Handle URL errors (e.g. redirected from Paystack callback on cancel/failure)
  useEffect(() => {
    const error = searchParams.get("error");
    const reason = searchParams.get("reason");
    const message = searchParams.get("message");
    if (error === "payment_failed") {
      setServerError(
        reason
          ? `Payment failed: ${reason}. Please try signing up again to complete activation.`
          : "Payment was not completed. Please try again to activate your account."
      );
    } else if (error === "verification_error") {
      setServerError(message || "An error occurred while verifying your payment. Please try again.");
    } else if (error === "transaction_not_found") {
      setServerError("Registration transaction record not found. Please try submitting again.");
    }
  }, [searchParams]);

  // Validate signup / affiliate code with debounce
  useEffect(() => {
    const codeToValidate = enteredCode?.trim();
    if (!codeToValidate) {
      setCodeStatus(null);
      return;
    }

    const timer = setTimeout(async () => {
      setValidatingCode(true);
      try {
        const res = await fetch(`/api/auth/validate-code?code=${encodeURIComponent(codeToValidate)}`);
        const data = await res.json();
        setCodeStatus({
          checked: true,
          valid: !!data.valid,
          message: data.valid
            ? data.message || "Valid signup code"
            : data.message || "Invalid or expired signup code",
        });
      } catch {
        setCodeStatus(null);
      } finally {
        setValidatingCode(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [enteredCode]);

  const onSubmit = async (data: RegisterInput) => {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error ?? "Registration failed");
        return;
      }

      // Check if account monetization fee payment is required
      if (json.requiresPayment && json.authorizationUrl) {
        setRedirectingPayment({
          url: json.authorizationUrl,
          amount: json.amount || signupFee?.amount || 0,
        });
        toast("Account registered! Redirecting to Paystack for activation...", "info");
        setTimeout(() => {
          window.location.href = json.authorizationUrl;
        }, 1000);
        return;
      }

      toast("Account created. Welcome to okdata!", "success");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setServerError("An unexpected connection error occurred. Please try again.");
    }
  };

  const hasFee = signupFee?.enabled && signupFee.amount > 0;

  return (
    <AuthShell
      eyebrow="01 // REGISTER"
      title="Create your account"
      subtitle="Start dispatching data bundles on okdata."
    >
      {/* Payment Redirecting Modal / Prompt */}
      {redirectingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10100E]/70 p-4">
          <div className="w-full max-w-sm rounded-md bg-white dark:bg-[#181815] p-6 border border-[#DFDBD2] dark:border-[#2E2D28] border-t-2 border-t-brand-500 text-center space-y-4">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-[#EDEAE2] dark:bg-[#22221E] text-brand-500 dark:text-brand-400 border border-[#DFDBD2] dark:border-[#2E2D28]">
              <Spinner className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-500 dark:text-brand-400 mb-1">
                Payment Redirect
              </p>
              <h3 className="font-display text-lg font-bold text-[#141413] dark:text-[#F2EFE9]">
                Redirecting to Paystack…
              </h3>
              <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] mt-2 leading-relaxed">
                Complete the activation fee of{" "}
                <strong className="text-[#141413] dark:text-[#F2EFE9] font-semibold font-mono tabular-nums">
                  GHS {redirectingPayment.amount.toFixed(2)}
                </strong>{" "}
                to activate your account and access your console.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                window.location.href = redirectingPayment.url;
              }}
              className="w-full h-10 rounded-md bg-brand-500 hover:bg-brand-600 text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Proceed to Paystack</span>
              <ExternalLink className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}

      {registrationClosed ? (
        <div className="rounded-md border border-[#B8860B]/35 bg-[#B8860B]/10 p-5 text-center text-xs text-[#7C5A08] dark:text-[#E6C25C] space-y-2">
          <AlertTriangle className="mx-auto h-6 w-6 text-[#B8860B]" strokeWidth={1.75} />
          <p className="font-display font-bold text-sm text-[#141413] dark:text-[#F2EFE9]">
            Registrations are currently closed
          </p>
          <p className="text-[#5C5A54] dark:text-[#9A968C]">
            New user sign-ups are temporarily paused by the administrator. Please check back later.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input type="hidden" {...register("ref")} />

          {/* Server Error Alert */}
          {serverError && (
            <div className="rounded-md border border-[#C84B2A]/35 bg-[#FDF3EF] dark:bg-[#2C0E07]/40 px-3 py-2.5 text-xs text-[#8B2F18] dark:text-[#F4C0AE]">
              {serverError}
            </div>
          )}

          {/* Affiliate Referral Indicator */}
          {refParam && (
            <div className="flex items-center justify-between rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] px-3 py-2 text-xs">
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#5C5A54] dark:text-[#9A968C]">
                Partner Referral
              </span>
              <span className="font-mono font-semibold uppercase tracking-wider text-brand-500 dark:text-brand-400 bg-white dark:bg-[#181815] border border-[#DFDBD2] dark:border-[#2E2D28] px-2 py-0.5 rounded-sm">
                {refParam}
              </span>
            </div>
          )}

          {/* Activation Fee Banner */}
          {hasFee && (
            <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] p-3 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium flex items-center gap-1.5 text-[#141413] dark:text-[#F2EFE9]">
                  <CreditCard className="h-4 w-4 text-brand-500 dark:text-brand-400" strokeWidth={1.75} />
                  {signupFee.description || "Account Activation Fee"}
                </span>
                <span className="rounded-sm bg-white dark:bg-[#181815] border border-[#DFDBD2] dark:border-[#2E2D28] px-2 py-0.5 text-xs font-semibold text-[#141413] dark:text-[#F2EFE9] font-mono tabular-nums">
                  GHS {signupFee.amount.toFixed(2)}
                </span>
              </div>
              <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
                A one-time activation fee is required. You will be redirected to Paystack after submission.
              </p>
            </div>
          )}

          {/* Full Name Input */}
          <div className="space-y-1.5">
            <label htmlFor="name" className={LABEL_CLASS}>
              Full name
            </label>
            <div className="relative">
              <User
                className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.75}
              />
              <input
                id="name"
                {...register("name")}
                type="text"
                autoComplete="name"
                placeholder="e.g. Kwame Mensah"
                className={INPUT_CLASS}
              />
            </div>
            {errors.name && (
              <p className="text-xs text-[#A93A1E] dark:text-[#EC987C]">{errors.name.message}</p>
            )}
          </div>

          {/* Username & Phone Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="username" className={LABEL_CLASS}>
                Username <span className="text-brand-500">*</span>
              </label>
              <div className="relative">
                <AtSign
                  className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] absolute left-3 top-1/2 -translate-y-1/2"
                  strokeWidth={1.75}
                />
                <input
                  id="username"
                  {...register("username")}
                  type="text"
                  autoComplete="username"
                  required
                  minLength={3}
                  maxLength={24}
                  placeholder="kwame_gh"
                  className={`${INPUT_CLASS} font-mono text-xs lowercase`}
                />
              </div>
              {errors.username && (
                <p className="text-xs text-[#A93A1E] dark:text-[#EC987C]">{errors.username.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="phone" className={LABEL_CLASS}>
                Phone number
              </label>
              <div className="relative">
                <Phone
                  className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] absolute left-3 top-1/2 -translate-y-1/2"
                  strokeWidth={1.75}
                />
                <input
                  id="phone"
                  {...register("phone")}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={10}
                  placeholder="0241234567"
                  className={`${INPUT_CLASS} font-mono text-xs tabular-nums`}
                />
              </div>
              {errors.phone && (
                <p className="text-xs text-[#A93A1E] dark:text-[#EC987C]">{errors.phone.message}</p>
              )}
            </div>
          </div>

          {/* Email Address Input */}
          <div className="space-y-1.5">
            <label htmlFor="email" className={LABEL_CLASS}>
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
            <label htmlFor="password" className={LABEL_CLASS}>
              Password
            </label>
            <div className="relative">
              <Lock
                className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.75}
              />
              <input
                id="password"
                {...register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="Min. 8 characters"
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
              <p className="text-xs text-[#A93A1E] dark:text-[#EC987C]">{errors.password.message}</p>
            )}
          </div>

          {/* Confirm Password Input */}
          <div className="space-y-1.5">
            <label htmlFor="confirmPassword" className={LABEL_CLASS}>
              Confirm password
            </label>
            <div className="relative">
              <Lock
                className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.75}
              />
              <input
                id="confirmPassword"
                {...register("confirmPassword")}
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter password"
                required
                className={`${INPUT_CLASS} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-xs text-[#A93A1E] dark:text-[#EC987C]">
                {errors.confirmPassword.message}
              </p>
            )}

            {/* Compact Live Password Checklist */}
            {(enteredPassword.length > 0 || enteredConfirm.length > 0) && (
              <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-[10px]">
                <span
                  className={`inline-flex items-center gap-1 ${
                    hasMinLen
                      ? "text-[#1F5C45] dark:text-[#52B788]"
                      : "text-[#5C5A54] dark:text-[#9A968C]"
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                  8+ chars
                </span>
                <span
                  className={`inline-flex items-center gap-1 ${
                    hasNumber
                      ? "text-[#1F5C45] dark:text-[#52B788]"
                      : "text-[#5C5A54] dark:text-[#9A968C]"
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                  1+ number
                </span>
                <span
                  className={`inline-flex items-center gap-1 ${
                    passwordsMatch
                      ? "text-[#1F5C45] dark:text-[#52B788]"
                      : "text-[#5C5A54] dark:text-[#9A968C]"
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                  Match
                </span>
              </div>
            )}
          </div>

          {/* Signup / Affiliate Invite Code Input */}
          {signupCodeMode !== "DISABLED" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="signupCode" className={LABEL_CLASS}>
                  {signupCodeMode === "REQUIRED" ? (
                    <span>
                      Invite code <span className="text-brand-500">*</span>
                    </span>
                  ) : (
                    <span>
                      Invite code{" "}
                      <span className="normal-case tracking-normal opacity-75">(Optional)</span>
                    </span>
                  )}
                </label>
                {validatingCode && <Spinner className="h-3.5 w-3.5 text-brand-500 dark:text-brand-400" />}
              </div>
              <div className="relative">
                <Ticket
                  className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] absolute left-3 top-1/2 -translate-y-1/2"
                  strokeWidth={1.75}
                />
                <input
                  id="signupCode"
                  {...register("signupCode")}
                  type="text"
                  placeholder="e.g. AGENT-123"
                  className={`${INPUT_CLASS} uppercase tracking-wider font-mono text-xs`}
                />
              </div>
              {codeStatus?.checked && (
                <p
                  className={`flex items-center gap-1.5 text-xs font-medium ${
                    codeStatus.valid
                      ? "text-[#1F5C45] dark:text-[#52B788]"
                      : "text-[#A93A1E] dark:text-[#EC987C]"
                  }`}
                >
                  {codeStatus.valid ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  )}
                  <span>{codeStatus.message}</span>
                </p>
              )}
              {errors.signupCode && (
                <p className="text-xs text-[#A93A1E] dark:text-[#EC987C]">
                  {errors.signupCode.message}
                </p>
              )}
            </div>
          )}

          {/* Create Account Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 rounded-md bg-brand-500 hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-400 text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Spinner className="h-4 w-4 text-white" />
                <span>Creating account...</span>
              </>
            ) : hasFee ? (
              <>
                <span>Create Account &amp; Pay GHS {signupFee.amount.toFixed(2)}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </>
            )}
          </button>

          {/* Terms & Conditions Notice */}
          <p className="text-center text-[11px] text-[#5C5A54] dark:text-[#9A968C] leading-relaxed pt-1">
            By registering, you agree to our{" "}
            <Link
              href="/terms"
              target="_blank"
              className="text-brand-500 dark:text-brand-400 hover:underline underline-offset-4"
            >
              Terms
            </Link>
            ,{" "}
            <Link
              href="/privacy"
              target="_blank"
              className="text-brand-500 dark:text-brand-400 hover:underline underline-offset-4"
            >
              Privacy
            </Link>
            , and{" "}
            <Link
              href="/refund-policy"
              target="_blank"
              className="text-brand-500 dark:text-brand-400 hover:underline underline-offset-4"
            >
              Refunds
            </Link>
            .
          </p>
        </form>
      )}

      <AuthFooterLink
        href="/login"
        prompt="Already have an account?"
        cta="Sign in"
      />
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F4EF] dark:bg-[#10100E] flex justify-center items-center">
          <Spinner className="h-7 w-7 text-brand-500 dark:text-brand-400" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
