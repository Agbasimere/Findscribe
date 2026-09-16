"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/mo",
    blurb: "Try the core workflow",
    cta: "Get started",
    featured: false,
    features: ["15 starter credits", "Chat workspace", "Basic export"],
  },
  {
    name: "Starter",
    price: "$19",
    period: "/mo",
    blurb: "For individual creators",
    cta: "Get started",
    featured: false,
    features: ["Monthly credits", "Viral search", "PDF transcripts"],
  },
  {
    name: "Professional",
    price: "$49",
    period: "/mo",
    blurb: "For teams shipping weekly",
    cta: "Get started",
    featured: true,
    features: ["Higher credit pool", "Bulk transcription", "Priority processing", "Team workflows"],
  },
  {
    name: "Custom",
    price: "Talk",
    period: "",
    blurb: "Volume, seats and SLA",
    cta: "Contact us",
    featured: false,
    features: ["Team seats", "Custom SLA", "Dedicated support"],
  },
];

export function LandingPricing() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {plans.map((plan) => (
        <article
          key={plan.name}
          className={cn(
            "fs-landing-card flex flex-col rounded-2xl border bg-white p-6",
            plan.featured ? "border-[#111] shadow-[0_8px_30px_rgb(0_0_0/0.06)]" : "border-black/[0.06]",
          )}
        >
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#8a8a8a]">{plan.name}</p>
          <p className="mt-4 font-display text-[40px] font-medium leading-none tracking-[-0.04em] text-[#111]">
            {plan.price}
            {plan.period ? (
              <span className="ml-1 text-[15px] font-normal tracking-normal text-[#6b6b6b]">{plan.period}</span>
            ) : null}
          </p>
          <p className="mt-3 min-h-10 text-[14px] leading-5 text-[#6b6b6b]">{plan.blurb}</p>
          <a
            href="/app"
            className={cn(
              "mt-6 inline-flex h-10 items-center justify-center rounded-full text-[13px] font-medium",
              plan.featured
                ? "bg-[#111] text-white hover:bg-[#222]"
                : "border border-black/10 bg-white text-[#111] hover:bg-[#f4f4f2]",
            )}
          >
            {plan.cta}
          </a>
          <ul className="mt-6 space-y-2.5">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-[13px] text-[#444]">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#111]" strokeWidth={1.8} />
                {feature}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
