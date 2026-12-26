"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Save, UserRound, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Spinner } from "@/components/shared";
import { useToast } from "@/components/toast";

interface Initial {
  name: string;
  email: string;
  phone: string;
}

export function ProfileForms({ initial }: { initial: Initial }) {
  const { toast } = useToast();
  const router = useRouter();
  const [name, setName] = React.useState(initial.name);
  const [email, setEmail] = React.useState(initial.email);
  const [phone, setPhone] = React.useState(initial.phone);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [pwError, setPwError] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError("");
    if (newPassword || confirmPassword || currentPassword) {
      if (!currentPassword) {
        return setPwError("Enter your current password to set a new one.");
      }
      if (newPassword.length < 8) {
        return setPwError("New password must be at least 8 characters.");
      }
      if (newPassword !== confirmPassword) {
        return setPwError("New password and confirmation do not match.");
      }
    }
    setSaving(true);
    try {
      const body: Record<string, string> = { name, email, phone };
      if (newPassword) {
        body.newPassword = newPassword;
        body.currentPassword = currentPassword;
      }
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) return toast(json.error ?? "Update failed", "error");
      toast(
        newPassword
          ? "Profile & password updated — other sessions signed out"
          : "Profile updated successfully",
        "success"
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "h-10 rounded-md border-[#DFDBD2] bg-[#F6F4EF] text-sm text-[#141413] focus-visible:border-[#C84B2A] focus-visible:ring-0 dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:focus-visible:border-[#E2603C]";

  return (
    <form onSubmit={save} className="space-y-6">
      {/* Account details */}
      <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex items-center gap-3 border-b border-[#DFDBD2] pb-4 dark:border-[#2E2D28]">
          <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:text-[#E2603C]">
            <UserRound strokeWidth={1.75} className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
              01 / Account Details
            </h3>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Update your primary identification and contact information
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Full Name
            </Label>
            <Input
              id="name"
              className={inputCls}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email" className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="phone" className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Phone Number
            </Label>
            <Input
              id="phone"
              type="tel"
              inputMode="tel"
              placeholder="0241234567"
              className={`${inputCls} font-mono tabular-nums`}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              maxLength={10}
            />
            <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
              Used for account verification, urgent delivery alerts, and billing receipts.
            </p>
          </div>
        </div>
      </div>

      {/* Security & Password */}
      <div className="rounded-lg border border-[#DFDBD2] bg-white p-5 sm:p-6 dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="flex items-center gap-3 border-b border-[#DFDBD2] pb-4 dark:border-[#2E2D28]">
          <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#1F5C45]/30 bg-[#1F5C45]/10 text-[#1F5C45] dark:text-[#4FA886]">
            <KeyRound strokeWidth={1.75} className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F2EFE9]">
              02 / Security &amp; Password
            </h3>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Leave blank if you do not wish to change your existing password
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label
              htmlFor="currentPassword"
              className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]"
            >
              Current Password
            </Label>
            <Input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className={inputCls}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="newPassword"
              className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]"
            >
              New Password
            </Label>
            <Input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Min 8 characters"
              className={inputCls}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="confirmPassword"
              className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]"
            >
              Confirm Password
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm new"
              className={inputCls}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>

        {pwError && (
          <div className="mt-4 rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/10 p-3 text-xs font-semibold text-[#A93A1E] dark:text-[#E2603C]">
            {pwError}
          </div>
        )}

        <div className="mt-4 flex items-center gap-2 rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF] p-3 text-[11px] text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]">
          <Shield strokeWidth={1.75} className="h-4 w-4 shrink-0 text-[#1F5C45] dark:text-[#4FA886]" />
          <span>Updating your password will automatically sign out any other active sessions.</span>
        </div>

        <div className="mt-6 flex justify-end border-t border-[#DFDBD2] pt-4 dark:border-[#2E2D28]">
          <Button
            type="submit"
            disabled={saving}
            className="rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] dark:text-[#10100E] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-white transition disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <Spinner className="mr-2 h-4 w-4" />
            ) : (
              <Save strokeWidth={1.75} className="mr-2 h-4 w-4" />
            )}
            Save Changes
          </Button>
        </div>
      </div>
    </form>
  );
}
