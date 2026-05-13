import { describe, it, expect } from "vitest";
import { fmt } from "./constants";

describe("fmt", () => {
  it("formats with default 2 decimals", () => {
    expect(fmt(1234.5)).toBe("1,234.50");
  });

  it("rounds correctly", () => {
    expect(fmt(1234.568)).toBe("1,234.57");
    expect(fmt(1234.563)).toBe("1,234.56");
    expect(fmt(0.000123451, 8)).toBe("0.00012345");
  });

  it("respects the dec argument", () => {
    expect(fmt(1234.5, 0)).toBe("1,235");
    expect(fmt(1, 4)).toBe("1.0000");
  });

  it("returns dash for NaN", () => {
    expect(fmt(NaN)).toBe("—");
  });
});
