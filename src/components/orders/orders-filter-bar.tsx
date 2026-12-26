"use client";

import { Input, Select, Label } from "@/components/ui/input";

const NETWORKS = [
  { key: "MTN", label: "MTN" },
  { key: "TELECEL", label: "Telecel" },
  { key: "AIRTELTIGO", label: "AT iShare" },
  { key: "AIRTELTIGO_BIGTIME", label: "AT Big Time" },
];

export function OrdersFilterBar({
  status,
  network,
  q,
  onChange,
}: {
  status: string;
  network: string;
  q: string;
  onChange: (patch: { status?: string; network?: string; q?: string }) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div className="space-y-1.5">
        <Label className="font-mono text-[10px] font-medium uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
          Status
        </Label>
        <Select
          value={status}
          onChange={(e) => onChange({ status: e.target.value })}
          className="rounded-md border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] text-xs font-mono"
        >
          <option value="">All</option>
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
          <option value="Processed">Processed</option>
          <option value="Refund">Refund</option>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="font-mono text-[10px] font-medium uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
          Carrier
        </Label>
        <Select
          value={network}
          onChange={(e) => onChange({ network: e.target.value })}
          className="rounded-md border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] text-xs font-mono"
        >
          <option value="">All</option>
          {NETWORKS.map((n) => (
            <option key={n.key} value={n.key}>
              {n.label}
            </option>
          ))}
        </Select>
      </div>
      <div className="col-span-2 space-y-1.5">
        <Label className="font-mono text-[10px] font-medium uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
          Search Phone
        </Label>
        <Input
          placeholder="024…"
          value={q}
          onChange={(e) => onChange({ q: e.target.value })}
          className="rounded-md border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] font-mono tabular-nums text-xs"
        />
      </div>
    </div>
  );
}
