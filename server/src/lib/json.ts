function toSafeNumber(value: bigint): number {
  const number = Number(value);
  if (!Number.isSafeInteger(number)) {
    throw new RangeError(`${value} is too large to send as a JSON number`);
  }
  return number;
}

/**
 * Copies a value with every BigInt turned into a number. Money is BigInt in Prisma but a number
 * in the API, and JSON can't hold a BigInt. Dates and other class instances are left as they are.
 */
export function bigintsToNumbers(value: unknown): unknown {
  if (typeof value === "bigint") return toSafeNumber(value);
  if (Array.isArray(value)) return value.map(bigintsToNumbers);
  if (value !== null && typeof value === "object" && isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, bigintsToNumbers(item)]),
    );
  }
  return value;
}

function isPlainObject(value: object): boolean {
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
