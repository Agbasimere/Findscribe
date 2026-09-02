"use client";

import { useState } from "react";
import type { PaidActionType } from "@findscribe/shared";
import { useAuth } from "@/components/auth/auth-provider";
import { GuestLimitGate } from "@/components/auth/guest-limit-gate";
import { CreditLimitGate } from "@/components/auth/credit-limit-gate";
import { Spinner } from "@/components/ui/spinner";

export function ActionTrialButton({
  actionType,
  label,
}: {
  actionType: PaidActionType;
  label: string;
}) {
  const { consumeAction, user } = useAuth();
  const [guestGate, setGuestGate] = useState(false);
  const [creditGate, setCreditGate] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const cost = user?.creditCosts[actionType] ?? 1;

  async function onClick() {
    setPending(true);
    const result = await consumeAction(actionType);
    setPending(false);
    if (result === "guest-limit") {
      setGuestGate(true);
      return;
    }
    if (result === "credit-limit") {
      setCreditGate(true);
      return;
    }
    if (result === "ok") {
      setMessage("Queued. The full engine for this action lands in a later phase.");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void onClick()}
        disabled={pending}
        aria-busy={pending}
        className="mt-6 inline-flex h-11 items-center gap-2 rounded-[10px] bg-brand px-5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? <Spinner /> : null}
        {pending ? "Working…" : label}
      </button>
      <p className="mt-2 text-xs text-muted">
        {user?.isAnonymous
          ? "Uses 1 of your free guest actions."
          : `Uses ${cost} credit${cost === 1 ? "" : "s"} from your ledger.`}
      </p>
      {message ? <p className="mt-3 text-sm text-muted">{message}</p> : null}
      <GuestLimitGate open={guestGate} onClose={() => setGuestGate(false)} />
      <CreditLimitGate open={creditGate} onClose={() => setCreditGate(false)} />
    </div>
  );
}
