"use client";

import Link from "next/link";

export function GuestLimitGate({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-surface p-5 shadow-[0_12px_32px_rgba(15,23,42,0.12)] sm:p-8">
        <h2 className="text-xl font-medium text-ink">You’ve used your free actions</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Guests get two searches, transcriptions, or templates. Create a free account to keep
          going — your session stays on this device.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/signup"
            className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-medium text-white"
          >
            Create account
          </Link>
          <Link
            href="/login"
            className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm font-medium text-ink"
          >
            Log in
          </Link>
          <button type="button" onClick={onClose} className="text-sm text-muted">
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
