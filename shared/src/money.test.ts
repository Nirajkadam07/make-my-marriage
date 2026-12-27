import { describe, expect, it } from "vitest";
import { formatINR, paiseToRupees, rupeesToPaise } from "./money.js";

const cases = [
  { paise: 0, display: "₹0", rupees: "0" },
  { paise: 5, display: "₹0.05", rupees: "0.05" },
  { paise: 99, display: "₹0.99", rupees: "0.99" },
  { paise: 100000, display: "₹1,000", rupees: "1000" },
  { paise: 4000050, display: "₹40,000.50", rupees: "40000.50" },
  { paise: 12500000, display: "₹1,25,000", rupees: "125000" },
  { paise: 1234567890, display: "₹1,23,45,678.90", rupees: "12345678.90" },
  { paise: -99, display: "-₹0.99", rupees: "-0.99" },
  { paise: -4000050, display: "-₹40,000.50", rupees: "-40000.50" },
  {
    paise: Number.MAX_SAFE_INTEGER,
    display: "₹9,00,71,99,25,47,409.91",
    rupees: "90071992547409.91",
  },
];

describe.each(cases)("$paise paise", ({ paise, display, rupees }) => {
  it(`formats as ${display}`, () => {
    expect(formatINR(paise)).toBe(display);
  });

  it(`converts to and from ${rupees}`, () => {
    expect(paiseToRupees(paise)).toBe(rupees);
    expect(rupeesToPaise(rupees)).toBe(paise);
  });
});

describe("rupeesToPaise", () => {
  it.each([
    ["1,25,000.50", 12500050],
    ["1,000", 100000],
    ["40000.5", 4000050],
    [" 500 ", 50000],
    ["-0", 0],
    [40000.5, 4000050],
    // These give the wrong answer with float maths (x * 100)
    [1.1, 110],
    [19.99, 1999],
    ["4.35", 435],
  ])("parses %j as %i", (input, expected) => {
    expect(rupeesToPaise(input)).toBe(expected);
  });

  it.each([
    "",
    " ",
    "abc",
    "₹500",
    "1.005",
    "1.",
    ".5",
    "1e3",
    "1,2",
    ",100",
    "--5",
    "90071992547409.92",
    0.1 + 0.2,
    NaN,
    Infinity,
  ])("rejects %j", (input) => {
    expect(() => rupeesToPaise(input)).toThrow(RangeError);
  });
});

describe.each([
  ["formatINR", formatINR],
  ["paiseToRupees", paiseToRupees],
])("%s", (_name, convert) => {
  it.each([1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])("rejects %d", (input) => {
    expect(() => convert(input)).toThrow(RangeError);
  });
});
