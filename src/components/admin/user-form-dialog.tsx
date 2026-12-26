"use client";

import * as React from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/shared";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  balance: number;
  pricingProfileId: string | null;
  signupCodeUsage?: {
    signupCode: { code: string };
    usedAt: string;
  } | null;
  registrationPayment?: {
    id: string;
    reference: string | null;
    amount: number;
    status: string;
    note: string | null;
    paidAt: string | null;
    createdAt: string;
  } | null;
}

const ROLES = ["USER", "AGENT", "RESELLER", "MANAGER", "SECRETARY", "ADMIN"];

export function UserFormDialog({
  open,
  onClose,
  user,
  profiles,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  user: AdminUser | null;
  profiles: { id: string; name: string }[];
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState("USER");
  const [status, setStatus] = React.useState("ACTIVE");
  const [balance, setBalance] = React.useState("0");
  const [profileId, setProfileId] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setName(user?.name ?? "");
      setEmail(user?.email ?? "");
      setPassword("");
      setRole(user?.role ?? "USER");
      setStatus(user?.status ?? "ACTIVE");
      setBalance(String(user?.balance ?? 0));
      setProfileId(user?.pricingProfileId ?? "");
    }
  }, [open, user]);

  const save = async () => {
    setSaving(true);
    try {
      const url = user ? `/api/admin/users/${user.id}` : "/api/admin/users";
      const body: Record<string, unknown> = { name, email, role, status, balance: Number(balance), pricingProfileId: profileId };
      if (!user) body.password = password || undefined;
      else if (password) body.password = password;

      const res = await fetch(url, {
        method: user ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) return toast(json.error ?? "Save failed", "error");
      toast(user ? "User updated" : "User created", "success");
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title={user ? `Edit ${user.name}` : "Add user"}>
      <div className="space-y-3 text-sm">
        {user?.signupCodeUsage?.signupCode?.code && (
          <div className="rounded-lg bg-brand-50/70 border border-brand-200 dark:border-brand-500/20 dark:bg-brand-500/10 p-3 flex justify-between items-center text-xs">
            <div>
              <span className="text-[#5C5A54] dark:text-[#9A968C] block font-medium">Signup Code:</span>
              <span className="font-mono font-bold text-brand-700 dark:text-brand-300 text-sm">
                {user.signupCodeUsage.signupCode.code}
              </span>
            </div>
            <div className="text-right text-[#5C5A54] dark:text-[#9A968C]">
              <span className="block font-medium">Used At:</span>
              <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                {new Date(user.signupCodeUsage.usedAt).toLocaleString()}
              </span>
            </div>
          </div>
        )}
        {user?.status === "PENDING_PAYMENT" && (
          <div className="rounded-lg bg-[#B8860B]/10 border border-[#B8860B]/30 dark:border-[#E5B842]/30 dark:bg-[#B8860B]/15 p-3 flex justify-between items-center text-xs">
            <div className="space-y-0.5">
              <span className="font-bold text-[#7A5900] dark:text-[#E5B842] block">
                ⚡ Account Awaiting Payment
              </span>
              <span className="text-[#7A5900]/80 dark:text-[#E5B842] text-[11px]">
                You can activate this account to grant immediate access.
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setStatus("ACTIVE");
                toast("Status changed to ACTIVE. Click Save changes below to persist.", "info");
              }}
              className="text-xs bg-white dark:bg-[#181815] border-[#B8860B]/30 text-[#7A5900] dark:text-[#E5B842] hover:bg-[#B8860B]/10 dark:hover:bg-[#B8860B]/20"
            >
              Set Active
            </Button>
          </div>
        )}
        <div className="space-y-1.5">
          <Label>Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Email</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>{user ? "New password (leave blank to keep)" : "Password"}</Label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={user ? "••••••••" : "min 8 characters"}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} disabled={!!user && user.role === "ADMIN"}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
              <option value="DISABLED">DISABLED</option>
              <option value="FROZEN">FROZEN</option>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Wallet balance (GHS)</Label>
            <Input type="number" min="0" step="0.01" value={balance} onChange={(e) => setBalance(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Pricing profile</Label>
            <Select value={profileId} onChange={(e) => setProfileId(e.target.value)}>
              <option value="">Default (retail)</option>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </Select>
          </div>
        </div>
        {user?.registrationPayment && (
          <div className="rounded-lg border border-[#DFDBD2] bg-[#F6F4EF] p-3 text-xs space-y-1.5 dark:border-[#2E2D28] dark:bg-[#22221E]">
            <div className="flex items-center justify-between font-semibold">
              <span className="text-[#141413] dark:text-[#D4CFC5]">Registration Fee</span>
              {user.registrationPayment.status === "APPROVED" ? (
                <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold bg-forest-500/10 text-forest-500 dark:bg-forest-500/20 dark:text-[#34966F]">
                  Paid (₵{user.registrationPayment.amount.toFixed(2)})
                </span>
              ) : user.registrationPayment.status === "PENDING" ? (
                <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold bg-[#B8860B]/10 text-[#7A5900] dark:bg-[#B8860B]/15 dark:text-[#E5B842]">
                  Pending (₵{user.registrationPayment.amount.toFixed(2)})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold bg-[#B3261E]/10 text-[#B3261E] dark:bg-[#B3261E]/20 dark:text-[#E05A4F]">
                  {user.registrationPayment.status}
                </span>
              )}
            </div>
            {user.registrationPayment.reference && (
              <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
                <span>Paystack Reference:</span>
                <span className="font-mono font-bold text-[#141413] dark:text-[#F2EFE9] select-all">
                  {user.registrationPayment.reference}
                </span>
              </div>
            )}
            {user.registrationPayment.note && (
              <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] border-t border-[#DFDBD2] dark:border-[#2E2D28] pt-1">
                {user.registrationPayment.note}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 pt-2 border-t border-[#DFDBD2] dark:border-[#2E2D28]">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-bold" onClick={save} disabled={saving}>
            {saving && <Spinner />} {user ? "Save changes" : "Create user"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
