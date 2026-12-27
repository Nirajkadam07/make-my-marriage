// Money is integer paise everywhere. Nothing here may produce a fractional number.

const indianGrouping = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

// Optional minus, digits (plain or with Indian grouping), up to two decimals.
const RUPEES = /^(-?)(\d+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.(\d{1,2}))?$/;

function splitPaise(paise: number) {
  if (!Number.isSafeInteger(paise)) {
    throw new RangeError(`Paise must be a safe integer, got ${paise}`);
  }
  const abs = Math.abs(paise);
  const remainder = abs % 100;
  return {
    sign: paise < 0 ? "-" : "",
    rupees: (abs - remainder) / 100,
    decimals: remainder === 0 ? "" : `.${String(remainder).padStart(2, "0")}`,
  };
}

/** Formats paise for display: 12500000 → "₹1,25,000", 4000050 → "₹40,000.50". */
export function formatINR(paise: number): string {
  const { sign, rupees, decimals } = splitPaise(paise);
  return `${sign}₹${indianGrouping.format(rupees)}${decimals}`;
}

/** Paise as a plain decimal string, e.g. for a form field: 4000050 → "40000.50". */
export function paiseToRupees(paise: number): string {
  const { sign, rupees, decimals } = splitPaise(paise);
  return `${sign}${rupees}${decimals}`;
}

/**
 * Parses a rupee amount into paise: "1,25,000.50" → 12500050.
 * Throws a RangeError on anything that isn't an amount with at most two decimals.
 */
export function rupeesToPaise(rupees: string | number): number {
  const match = RUPEES.exec(String(rupees).trim());
  if (!match) {
    throw new RangeError(`Not a valid rupee amount: ${rupees}`);
  }
  const [, sign, whole = "", decimals = ""] = match;
  const paise = Number(whole.replaceAll(",", "") + decimals.padEnd(2, "0"));
  if (!Number.isSafeInteger(paise)) {
    throw new RangeError(`Rupee amount is too large: ${rupees}`);
  }
  // The zero check avoids returning -0
  return sign && paise !== 0 ? -paise : paise;
}
