import { describe, expect, it } from "vitest";
import { bigintsToNumbers } from "./json.js";

describe("bigintsToNumbers", () => {
  it("converts BigInts at any depth", () => {
    const booking = { totalPaise: 4000050n, payments: [{ amountPaise: 0n }, { amountPaise: -5n }] };

    expect(bigintsToNumbers(booking)).toEqual({
      totalPaise: 4000050,
      payments: [{ amountPaise: 0 }, { amountPaise: -5 }],
    });
    expect(booking.totalPaise).toBe(4000050n);
  });

  it("leaves everything else alone", () => {
    const value = { at: new Date(0), name: "Haldi", count: 1, none: null, yes: true };

    expect(bigintsToNumbers(value)).toEqual(value);
    expect(bigintsToNumbers(undefined)).toBeUndefined();
  });

  it("converts the largest exact value and refuses anything bigger", () => {
    const max = BigInt(Number.MAX_SAFE_INTEGER);

    expect(bigintsToNumbers(max)).toBe(Number.MAX_SAFE_INTEGER);
    expect(() => bigintsToNumbers({ totalPaise: max + 1n })).toThrow(RangeError);
  });
});
