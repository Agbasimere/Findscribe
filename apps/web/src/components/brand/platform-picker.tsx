"use client";

import { providerSupports, type Platform, type ProviderCapability } from "@findscribe/shared";
import { PlatformLogo } from "@/components/brand/platform-logos";
import { cn } from "@/lib/cn";

const platforms: { id: Platform; label: string }[] = [
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "facebook", label: "Facebook" },
  { id: "youtube", label: "YouTube" },
];

export function PlatformPicker({
  value,
  onChange,
  capability,
}: {
  value: Platform;
  onChange: (platform: Platform) => void;
  capability: ProviderCapability;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {platforms.map((item, index) => {
        const selected = value === item.id;
        const live = providerSupports(item.id, capability);
        return (
          <button
            key={item.id}
            type="button"
            data-selected={selected ? "true" : "false"}
            style={{ animationDelay: `${index * 70}ms` }}
            onClick={() => onChange(item.id)}
            className={cn("fs-platform-card", selected && "fs-platform-card-selected")}
          >
            {!live ? <span className="fs-platform-soon">Soon</span> : null}
            <span className="fs-platform-mark">
              <PlatformLogo platform={item.id} size={28} />
            </span>
            <span className={cn("text-sm font-medium", selected ? "text-brand" : "text-ink")}>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
