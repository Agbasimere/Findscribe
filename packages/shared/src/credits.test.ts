import { describe, expect, it } from "vitest";
import {
  applyConsumeFromReserve,
  applyGrant,
  applyPurchase,
  applyRefundConsumed,
  applyRefundFromReserve,
  applyReserve,
  emptyCreditAccount,
} from "./credits";

describe("credit ledger math", () => {
  it("grants starter credits onto an empty account", () => {
    const account = applyGrant(emptyCreditAccount("u1"), 5);
    expect(account.availableCredits).toBe(5);
    expect(account.lifetimeGranted).toBe(5);
    expect(account.lifetimeConsumed).toBe(0);
  });

  it("reserves then consumes without going negative", () => {
    let account = applyGrant(emptyCreditAccount("u1"), 5);
    const reserved = applyReserve(account, 1);
    expect(reserved.ok).toBe(true);
    if (!reserved.ok) return;
    account = reserved.account;
    expect(account.availableCredits).toBe(4);
    expect(account.reservedCredits).toBe(1);
    account = applyConsumeFromReserve(account, 1);
    expect(account.availableCredits).toBe(4);
    expect(account.reservedCredits).toBe(0);
    expect(account.lifetimeConsumed).toBe(1);
  });

  it("rejects a reserve that would go negative", () => {
    const account = applyGrant(emptyCreditAccount("u1"), 1);
    const reserved = applyReserve(account, 2);
    expect(reserved.ok).toBe(false);
    expect(account.availableCredits).toBe(1);
  });

  it("refunds a reservation back to available", () => {
    let account = applyGrant(emptyCreditAccount("u1"), 5);
    const reserved = applyReserve(account, 2);
    if (!reserved.ok) throw new Error("expected reserve");
    account = applyRefundFromReserve(reserved.account, 2);
    expect(account.availableCredits).toBe(5);
    expect(account.reservedCredits).toBe(0);
    expect(account.lifetimeConsumed).toBe(0);
  });

  it("refunds consumed credits back to available", () => {
    let account = applyGrant(emptyCreditAccount("u1"), 5);
    const reserved = applyReserve(account, 1);
    if (!reserved.ok) throw new Error("expected reserve");
    account = applyConsumeFromReserve(reserved.account, 1);
    account = applyRefundConsumed(account, 1);
    expect(account.availableCredits).toBe(5);
    expect(account.lifetimeConsumed).toBe(0);
  });

  it("adds purchased pack credits separately from starter grants", () => {
    let account = applyGrant(emptyCreditAccount("u1"), 5);
    account = applyPurchase(account, 100);
    expect(account.availableCredits).toBe(105);
    expect(account.lifetimeGranted).toBe(5);
    expect(account.lifetimePurchased).toBe(100);
  });

  it("does not consume twice from the same reserve", () => {
    let account = applyGrant(emptyCreditAccount("u1"), 5);
    const reserved = applyReserve(account, 1);
    if (!reserved.ok) throw new Error("expected reserve");
    account = applyConsumeFromReserve(reserved.account, 1);
    expect(() => applyConsumeFromReserve(account, 1)).toThrow(/reserved/);
  });
});
