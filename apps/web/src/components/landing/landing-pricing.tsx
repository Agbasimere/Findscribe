"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/cn";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/mo",
    blurb: "Try the core workflow",
    cta: "Get started",
    ctaStyle: "outline" as const,
    features: [
      { label: "15 starter credits", included: true },
      { label: "Basic export", included: true },
      { label: "Bulk jobs", included: false },
    ],
  },
  {
    name: "Starter",
    price: "$19",
    period: "/mo",
    blurb: "For individual creators",
    cta: "Get Started",
    ctaStyle: "sky" as const,
    features: [
      { label: "Monthly credits", included: true },
      { label: "Viral search", included: true },
      { label: "PDF transcripts", included: true },
    ],
  },
  {
    name: "Professional",
    price: "$49",
    period: "/mo",
    blurb: "For teams shipping weekly",
    cta: "Get Started",
    ctaStyle: "solid" as const,
    badge: "Best Value",
    features: [
      { label: "Higher credit pool", included: true },
      { label: "Bulk transcription", included: true },
      { label: "Priority processing", included: true },
      { label: "Advanced templates", included: true },
      { label: "Team workflows", included: true },
    ],
  },
  {
    name: "Custom",
    price: "Let's Talk",
    period: "",
    blurb: "Volume, seats and SLA",
    cta: "Contact us",
    ctaStyle: "outline" as const,
    features: [
      { label: "Team seats", included: true },
      { label: "Custom SLA", included: true },
      { label: "Dedicated support", included: true },
    ],
  },
];

const DEFAULT_PLAN = "Professional";

export function LandingPricing() {
  const [pointed, setPointed] = useState<string | null>(null);
  const active = pointed ?? DEFAULT_PLAN;

  return (
    <div
      className="grid items-end gap-6 md:grid-cols-2 xl:grid-cols-4"
      onMouseLeave={() => setPointed(null)}
    >
      {plans.map((plan) => {
        const featured = active === plan.name;
        return (
          <article
            key={plan.name}
            tabIndex={0}
            onMouseEnter={() => setPointed(plan.name)}
            onFocus={() => setPointed(plan.name)}
            onBlur={(event) => {
              if (!event.currentTarget.parentElement?.contains(event.relatedTarget as Node)) {
                setPointed(null);
              }
            }}
            className={cn(
              "fs-plan-card relative flex cursor-pointer flex-col items-stretch gap-2 rounded-2xl bg-white p-8 outline-none",
              featured
                ? "z-10 -translate-y-4 rounded-3xl border-2 border-landing-cta shadow-[0_18px_40px_rgba(181,28,0,0.16)] xl:min-h-[492px]"
                : "border border-[rgba(229,190,182,0.3)] shadow-[0_4px_20px_rgba(15,23,42,0.04)]",
            )}
          >
            {plan.badge ? (
              <span
                className={cn(
                  "absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full px-4 py-1 text-center text-[12px] font-bold leading-4 tracking-[0.6px] uppercase transition-colors duration-[950ms]",
                  featured ? "bg-landing-cta text-white" : "bg-landing-blush text-landing-cta",
                )}
              >
                {plan.badge}
              </span>
            ) : null}
            <h3 className="text-center text-2xl font-semibold leading-8">{plan.name}</h3>
            <p
              className={cn(
                "text-center text-[48px] font-bold tracking-[-1.28px] md:text-[64px] md:leading-[72px]",
                plan.price === "Let's Talk" && "text-[40px] leading-[48px] md:text-[48px] md:leading-[56px]",
              )}
            >
              {plan.price}
              {plan.period ? (
                <span className="ml-1 align-bottom text-base font-normal leading-6 tracking-normal text-landing-muted">
                  {plan.period}
                </span>
              ) : null}
            </p>
            <p className="py-4 text-center text-[14px] leading-5 text-landing-muted">{plan.blurb}</p>
            <a
              href="/app"
              className={cn(
                "flex w-full items-center justify-center rounded-lg text-[14px] font-semibold tracking-[0.7px] transition-[background-color,color,box-shadow,height,border-color] duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                featured
                  ? "h-11 bg-landing-cta text-white shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)]"
                  : plan.ctaStyle === "sky"
                    ? "h-9 bg-landing-blue text-landing-ink"
                    : "h-[38px] border border-landing-outline text-landing-ink",
              )}
            >
              {plan.cta}
            </a>
            <ul className="flex flex-col gap-3 pt-6">
              {plan.features.map((feature) => (
                <li
                  key={feature.label}
                  className={cn(
                    "flex items-center gap-2 text-[14px] leading-5 text-landing-muted",
                    featured && "font-medium",
                  )}
                >
                  {feature.included ? (
                    <Check className="h-[7px] w-[10px] shrink-0 stroke-[3] text-landing-cta" />
                  ) : (
                    <X className="h-[8px] w-[8px] shrink-0 stroke-[3] text-landing-rose" />
                  )}
                  {feature.label}
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}
