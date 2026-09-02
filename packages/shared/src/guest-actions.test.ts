import { describe, expect, it } from "vitest";
import {
  canGuestPerformAction,
  remainingGuestActions,
} from "./guest-actions";

describe("guest actions", () => {
  it("starts with the full allowance", () => {
    expect(remainingGuestActions(0, 2)).toBe(2);
    expect(canGuestPerformAction(0, 2)).toBe(true);
  });

  it("blocks the third action", () => {
    expect(remainingGuestActions(2, 2)).toBe(0);
    expect(canGuestPerformAction(2, 2)).toBe(false);
  });

  it("never returns a negative remaining count", () => {
    expect(remainingGuestActions(9, 2)).toBe(0);
  });
});
